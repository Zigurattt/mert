
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Lawyers can read own transcripts' AND tablename = 'meeting_transcripts') THEN
    CREATE POLICY "Lawyers can read own transcripts" ON public.meeting_transcripts
    FOR SELECT TO authenticated
    USING (
      EXISTS (
        SELECT 1 FROM public.appointments a
        JOIN public.lawyers l ON l.id = a.lawyer_id
        WHERE a.id = meeting_transcripts.appointment_id AND l.user_id = auth.uid()
      )
    );
  END IF;
END $$;
