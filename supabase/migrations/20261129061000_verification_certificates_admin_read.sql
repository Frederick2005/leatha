-- Already applied to production.
CREATE POLICY docs_select_admin_verification ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[2] = 'verification' AND public.is_mod_or_admin((SELECT auth.uid())));
