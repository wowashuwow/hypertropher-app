-- Coordinate with the restaurant API deployment; production not changed by local setup.
REVOKE INSERT, UPDATE, DELETE ON public.restaurants FROM anon, authenticated;
DROP POLICY IF EXISTS "Allow authenticated users to insert restaurants" ON public.restaurants;
DROP POLICY IF EXISTS "Allow authenticated users to update restaurants" ON public.restaurants;
-- Public SELECT remains; only the authenticated server endpoint writes via service_role.


-- Rollback only alongside a deliberate code rollback (restores the previous broad policies):
-- GRANT INSERT, UPDATE, DELETE ON public.restaurants TO anon, authenticated;
-- CREATE POLICY "Allow authenticated users to insert restaurants" ON public.restaurants
--   FOR INSERT TO public WITH CHECK (auth.role() = 'authenticated');
-- CREATE POLICY "Allow authenticated users to update restaurants" ON public.restaurants
--   FOR UPDATE TO public USING (auth.role() = 'authenticated');
