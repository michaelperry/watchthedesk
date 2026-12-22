-- No address, subscriber ID or stable contact identifier is copied into analytics.
-- NULL preserves the unknown state of historical requests.
ALTER TABLE desk_growth_events ADD COLUMN new_contact INTEGER CHECK(new_contact IN (0, 1));
