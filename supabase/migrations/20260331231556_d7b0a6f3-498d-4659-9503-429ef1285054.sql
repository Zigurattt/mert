-- Lawyer search indexes
CREATE INDEX IF NOT EXISTS idx_lawyers_specialization ON public.lawyers USING btree (specialization);
CREATE INDEX IF NOT EXISTS idx_lawyers_location ON public.lawyers USING btree (location);
CREATE INDEX IF NOT EXISTS idx_lawyers_price ON public.lawyers USING btree (price);
CREATE INDEX IF NOT EXISTS idx_lawyers_address_city ON public.lawyers USING btree (address_city);
CREATE INDEX IF NOT EXISTS idx_lawyers_status ON public.lawyers USING btree (status);
CREATE INDEX IF NOT EXISTS idx_lawyers_is_active ON public.lawyers USING btree (is_active);
CREATE INDEX IF NOT EXISTS idx_lawyers_bar_association ON public.lawyers USING btree (bar_association);
CREATE INDEX IF NOT EXISTS idx_lawyers_consultation_type ON public.lawyers USING btree (consultation_type);

-- Composite partial index for the most common search filter
CREATE INDEX IF NOT EXISTS idx_lawyers_active_approved ON public.lawyers USING btree (specialization, address_city, price)
  WHERE status = 'available' AND approval_status = 'approved' AND is_active = true;

-- Case listings search
CREATE INDEX IF NOT EXISTS idx_case_listings_specialization ON public.case_listings USING btree (specialization);
CREATE INDEX IF NOT EXISTS idx_case_listings_status ON public.case_listings USING btree (status);
CREATE INDEX IF NOT EXISTS idx_case_listings_budget ON public.case_listings USING btree (budget);

-- Notifications unread performance
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications USING btree (user_id, is_read) WHERE is_read = false;