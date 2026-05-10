
-- ============= mcp_rate_state =============
CREATE TABLE IF NOT EXISTS public.mcp_rate_state (
  user_id uuid PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  count integer NOT NULL DEFAULT 0,
  tier text NOT NULL DEFAULT 'free',
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.mcp_rate_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read mcp_rate_state"
  ON public.mcp_rate_state FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ============= mcp_global_token_bucket =============
CREATE TABLE IF NOT EXISTS public.mcp_global_token_bucket (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  tokens numeric NOT NULL DEFAULT 20,
  capacity numeric NOT NULL DEFAULT 20,
  refill_rate_per_sec numeric NOT NULL DEFAULT 20,
  last_refill timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.mcp_global_token_bucket ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read mcp_global_token_bucket"
  ON public.mcp_global_token_bucket FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.mcp_global_token_bucket (id, tokens, capacity, refill_rate_per_sec, last_refill)
  VALUES (1, 20, 20, 20, now())
  ON CONFLICT (id) DO NOTHING;

-- ============= mcp_circuit_state =============
CREATE TABLE IF NOT EXISTS public.mcp_circuit_state (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  state text NOT NULL DEFAULT 'closed' CHECK (state IN ('closed','open','half_open')),
  failure_count integer NOT NULL DEFAULT 0,
  failure_window_start timestamptz NOT NULL DEFAULT now(),
  opened_at timestamptz,
  next_probe_at timestamptz,
  last_changed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.mcp_circuit_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read mcp_circuit_state"
  ON public.mcp_circuit_state FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.mcp_circuit_state (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ============= precedent_inflight =============
CREATE TABLE IF NOT EXISTS public.precedent_inflight (
  query_hash text PRIMARY KEY,
  started_at timestamptz NOT NULL DEFAULT now(),
  ttl_seconds integer NOT NULL DEFAULT 30
);
ALTER TABLE public.precedent_inflight ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read precedent_inflight"
  ON public.precedent_inflight FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ============= Indexes =============
CREATE INDEX IF NOT EXISTS idx_precedent_search_cache_fetched_at
  ON public.precedent_search_cache (fetched_at);
CREATE INDEX IF NOT EXISTS idx_mcp_query_log_created_at
  ON public.mcp_query_log (created_at DESC);

-- ============= Helper: get user tier =============
CREATE OR REPLACE FUNCTION public.mcp_get_user_tier(_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (
      SELECT plan_type FROM public.lawyer_subscriptions
      WHERE lawyer_id = _user_id AND status IN ('active','trialing')
      ORDER BY current_period_end DESC NULLS LAST
      LIMIT 1
    ),
    'free'
  );
$$;

-- ============= Per-user rate limit (sliding-ish per minute) =============
-- Returns: (allowed boolean, count int, limit int, reset_in_seconds int, tier text)
CREATE OR REPLACE FUNCTION public.mcp_check_and_increment(_user_id uuid)
RETURNS TABLE(allowed boolean, used integer, max_count integer, reset_in_seconds integer, tier text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _tier text;
  _max int;
  _row public.mcp_rate_state%ROWTYPE;
  _now timestamptz := now();
BEGIN
  _tier := public.mcp_get_user_tier(_user_id);
  _max := CASE
    WHEN _tier IN ('pro','pro_plus','enterprise','premium') THEN 120
    WHEN _tier IN ('basic','starter','standart','standard') THEN 30
    ELSE 10
  END;

  INSERT INTO public.mcp_rate_state (user_id, window_start, count, tier, updated_at)
    VALUES (_user_id, _now, 1, _tier, _now)
  ON CONFLICT (user_id) DO UPDATE
    SET window_start = CASE WHEN public.mcp_rate_state.window_start < _now - interval '60 seconds'
                             THEN _now ELSE public.mcp_rate_state.window_start END,
        count = CASE WHEN public.mcp_rate_state.window_start < _now - interval '60 seconds'
                     THEN 1 ELSE public.mcp_rate_state.count + 1 END,
        tier = EXCLUDED.tier,
        updated_at = _now
  RETURNING * INTO _row;

  RETURN QUERY SELECT
    (_row.count <= _max) AS allowed,
    _row.count AS used,
    _max AS max_count,
    GREATEST(0, 60 - EXTRACT(EPOCH FROM (_now - _row.window_start))::int) AS reset_in_seconds,
    _tier AS tier;
END;
$$;

-- ============= Global token bucket =============
-- Returns true if a token was taken
CREATE OR REPLACE FUNCTION public.mcp_take_global_token()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _row public.mcp_global_token_bucket%ROWTYPE;
  _now timestamptz := now();
  _elapsed numeric;
  _new_tokens numeric;
BEGIN
  SELECT * INTO _row FROM public.mcp_global_token_bucket WHERE id = 1 FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO public.mcp_global_token_bucket (id) VALUES (1) RETURNING * INTO _row;
  END IF;
  _elapsed := EXTRACT(EPOCH FROM (_now - _row.last_refill));
  _new_tokens := LEAST(_row.capacity, _row.tokens + _elapsed * _row.refill_rate_per_sec);
  IF _new_tokens >= 1 THEN
    UPDATE public.mcp_global_token_bucket
      SET tokens = _new_tokens - 1, last_refill = _now
      WHERE id = 1;
    RETURN true;
  ELSE
    UPDATE public.mcp_global_token_bucket
      SET tokens = _new_tokens, last_refill = _now
      WHERE id = 1;
    RETURN false;
  END IF;
END;
$$;

-- ============= Circuit breaker =============
CREATE OR REPLACE FUNCTION public.mcp_circuit_can_request()
RETURNS TABLE(allowed boolean, state text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _row public.mcp_circuit_state%ROWTYPE;
  _now timestamptz := now();
BEGIN
  SELECT * INTO _row FROM public.mcp_circuit_state WHERE id = 1 FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO public.mcp_circuit_state (id) VALUES (1) RETURNING * INTO _row;
  END IF;

  IF _row.state = 'open' THEN
    IF _row.next_probe_at IS NOT NULL AND _row.next_probe_at <= _now THEN
      UPDATE public.mcp_circuit_state
        SET state = 'half_open', last_changed_at = _now WHERE id = 1;
      RETURN QUERY SELECT true, 'half_open'::text;
    ELSE
      RETURN QUERY SELECT false, 'open'::text;
    END IF;
  ELSE
    RETURN QUERY SELECT true, _row.state;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.mcp_circuit_record_failure()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _row public.mcp_circuit_state%ROWTYPE;
  _now timestamptz := now();
  _new_count int;
  _window_start timestamptz;
BEGIN
  SELECT * INTO _row FROM public.mcp_circuit_state WHERE id = 1 FOR UPDATE;
  IF _row.failure_window_start < _now - interval '60 seconds' THEN
    _new_count := 1;
    _window_start := _now;
  ELSE
    _new_count := _row.failure_count + 1;
    _window_start := _row.failure_window_start;
  END IF;

  IF _new_count >= 10 OR _row.state = 'half_open' THEN
    UPDATE public.mcp_circuit_state
      SET state = 'open',
          failure_count = _new_count,
          failure_window_start = _window_start,
          opened_at = _now,
          next_probe_at = _now + interval '60 seconds',
          last_changed_at = _now
      WHERE id = 1;
  ELSE
    UPDATE public.mcp_circuit_state
      SET failure_count = _new_count,
          failure_window_start = _window_start
      WHERE id = 1;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.mcp_circuit_record_success()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.mcp_circuit_state
    SET state = 'closed',
        failure_count = 0,
        failure_window_start = now(),
        opened_at = NULL,
        next_probe_at = NULL,
        last_changed_at = now()
    WHERE id = 1 AND state <> 'closed';
END;
$$;

-- ============= Single-flight helpers =============
CREATE OR REPLACE FUNCTION public.precedent_inflight_acquire(_query_hash text, _ttl_seconds int DEFAULT 30)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _now timestamptz := now();
BEGIN
  -- Lazy cleanup
  DELETE FROM public.precedent_inflight
    WHERE started_at + (ttl_seconds || ' seconds')::interval < _now;
  INSERT INTO public.precedent_inflight (query_hash, started_at, ttl_seconds)
    VALUES (_query_hash, _now, _ttl_seconds)
    ON CONFLICT (query_hash) DO NOTHING;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.precedent_inflight_release(_query_hash text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.precedent_inflight WHERE query_hash = _query_hash;
$$;

-- ============= Admin metrics view =============
CREATE OR REPLACE VIEW public.admin_mcp_metrics AS
SELECT
  COUNT(*) FILTER (WHERE created_at > now() - interval '24 hours') AS req_24h,
  COUNT(*) FILTER (WHERE created_at > now() - interval '1 hour')  AS req_1h,
  COUNT(*) FILTER (WHERE status <> 'ok' AND created_at > now() - interval '24 hours')::numeric
    / NULLIF(COUNT(*) FILTER (WHERE created_at > now() - interval '24 hours'), 0) AS error_rate_24h,
  PERCENTILE_DISC(0.5)  WITHIN GROUP (ORDER BY latency_ms) FILTER (WHERE created_at > now() - interval '24 hours') AS latency_p50_ms,
  PERCENTILE_DISC(0.95) WITHIN GROUP (ORDER BY latency_ms) FILTER (WHERE created_at > now() - interval '24 hours') AS latency_p95_ms,
  COUNT(DISTINCT user_id) FILTER (WHERE created_at > now() - interval '24 hours') AS unique_users_24h
FROM public.mcp_query_log;

REVOKE ALL ON public.admin_mcp_metrics FROM PUBLIC;
GRANT SELECT ON public.admin_mcp_metrics TO authenticated;
