-- Signed-in admins can add, edit, delete and change the status of every booking. Safe to run more than once.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['package_bookings','resort_bookings','cab_bookings','custom_enquiries'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS "Admin manage bookings" ON %I', t);
    EXECUTE format('CREATE POLICY "Admin manage bookings" ON %I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t);
    -- the public forms keep working
    EXECUTE format('DROP POLICY IF EXISTS "Public insert bookings" ON %I', t);
    EXECUTE format('CREATE POLICY "Public insert bookings" ON %I FOR INSERT TO public WITH CHECK (true)', t);
    -- remove an old status limit that would reject "completed"
    EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', t, t || '_status_check');
  END LOOP;
END $$;
