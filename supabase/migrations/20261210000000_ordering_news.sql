-- Drag-to-reorder for every listing, and individual pages for Travel News. Safe to run more than once.
ALTER TABLE top_destinations       ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE places_to_visit        ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE hill_station_escapes   ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE travel_guides          ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE upcoming_events        ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE faqs                   ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE travels                ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE latest_updates_offers  ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- Travel News gets its own page: address, full article, SEO text
ALTER TABLE latest_updates_offers  ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE latest_updates_offers  ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE latest_updates_offers  ADD COLUMN IF NOT EXISTS meta_description TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS latest_updates_offers_slug_key ON latest_updates_offers (slug) WHERE slug IS NOT NULL;

NOTIFY pgrst, 'reload schema';
