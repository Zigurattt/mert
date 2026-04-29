
DROP POLICY IF EXISTS "Hub hearings: parties can insert" ON public.hub_hearings;
CREATE POLICY "Hub hearings: parties can insert"
  ON public.hub_hearings FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = COALESCE(created_by, auth.uid())
    AND (
      appointment_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.appointments a
        LEFT JOIN public.lawyers l ON l.id = a.lawyer_id
        LEFT JOIN public.clients c ON c.id = a.client_id
        WHERE a.id = appointment_id AND auth.uid() IN (l.user_id, c.user_id)
      )
    )
  );

DROP POLICY IF EXISTS "Hub tasks: parties can insert" ON public.hub_tasks;
CREATE POLICY "Hub tasks: parties can insert"
  ON public.hub_tasks FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = COALESCE(created_by, auth.uid())
    AND (
      appointment_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.appointments a
        LEFT JOIN public.lawyers l ON l.id = a.lawyer_id
        LEFT JOIN public.clients c ON c.id = a.client_id
        WHERE a.id = appointment_id AND auth.uid() IN (l.user_id, c.user_id)
      )
    )
  );

DROP POLICY IF EXISTS "Hub notes: parties can insert" ON public.hub_notes;
CREATE POLICY "Hub notes: parties can insert"
  ON public.hub_notes FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = COALESCE(created_by, auth.uid())
    AND (
      appointment_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.appointments a
        LEFT JOIN public.lawyers l ON l.id = a.lawyer_id
        LEFT JOIN public.clients c ON c.id = a.client_id
        WHERE a.id = appointment_id AND auth.uid() IN (l.user_id, c.user_id)
      )
    )
  );

DROP POLICY IF EXISTS "Hub timeline: parties can insert" ON public.hub_timeline;
CREATE POLICY "Hub timeline: parties can insert"
  ON public.hub_timeline FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = COALESCE(created_by, auth.uid())
    AND (
      appointment_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.appointments a
        LEFT JOIN public.lawyers l ON l.id = a.lawyer_id
        LEFT JOIN public.clients c ON c.id = a.client_id
        WHERE a.id = appointment_id AND auth.uid() IN (l.user_id, c.user_id)
      )
    )
  );
