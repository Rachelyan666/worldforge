-- WorldForge RLS policies
-- Run after 001_initial_schema.sql

ALTER TABLE vaults ENABLE ROW LEVEL SECURITY;
ALTER TABLE entry_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE entry_links ENABLE ROW LEVEL SECURITY;

-- VAULTS
CREATE POLICY "vaults_select" ON vaults FOR SELECT
  USING (owner_id = auth.uid() OR is_public = true);
CREATE POLICY "vaults_insert" ON vaults FOR INSERT
  WITH CHECK (owner_id = auth.uid());
CREATE POLICY "vaults_update" ON vaults FOR UPDATE
  USING (owner_id = auth.uid());
CREATE POLICY "vaults_delete" ON vaults FOR DELETE
  USING (owner_id = auth.uid());

-- ENTRY TYPES (inherit vault access)
CREATE POLICY "entry_types_select" ON entry_types FOR SELECT
  USING (EXISTS (SELECT 1 FROM vaults v WHERE v.id = vault_id AND (v.owner_id = auth.uid() OR v.is_public = true)));
CREATE POLICY "entry_types_write" ON entry_types FOR ALL
  USING (EXISTS (SELECT 1 FROM vaults v WHERE v.id = vault_id AND v.owner_id = auth.uid()));

-- PROPERTY DEFINITIONS
CREATE POLICY "property_definitions_select" ON property_definitions FOR SELECT
  USING (EXISTS (SELECT 1 FROM vaults v WHERE v.id = vault_id AND (v.owner_id = auth.uid() OR v.is_public = true)));
CREATE POLICY "property_definitions_write" ON property_definitions FOR ALL
  USING (EXISTS (SELECT 1 FROM vaults v WHERE v.id = vault_id AND v.owner_id = auth.uid()));

-- ENTRIES
CREATE POLICY "entries_select" ON entries FOR SELECT
  USING (EXISTS (SELECT 1 FROM vaults v WHERE v.id = vault_id AND (v.owner_id = auth.uid() OR v.is_public = true)));
CREATE POLICY "entries_write" ON entries FOR ALL
  USING (EXISTS (SELECT 1 FROM vaults v WHERE v.id = vault_id AND v.owner_id = auth.uid()));

-- PROPERTY VALUES
CREATE POLICY "property_values_select" ON property_values FOR SELECT
  USING (EXISTS (SELECT 1 FROM entries e JOIN vaults v ON v.id = e.vault_id WHERE e.id = entry_id AND (v.owner_id = auth.uid() OR v.is_public = true)));
CREATE POLICY "property_values_write" ON property_values FOR ALL
  USING (EXISTS (SELECT 1 FROM entries e JOIN vaults v ON v.id = e.vault_id WHERE e.id = entry_id AND v.owner_id = auth.uid()));

-- ENTRY LINKS
CREATE POLICY "entry_links_select" ON entry_links FOR SELECT
  USING (EXISTS (SELECT 1 FROM vaults v WHERE v.id = vault_id AND (v.owner_id = auth.uid() OR v.is_public = true)));
CREATE POLICY "entry_links_write" ON entry_links FOR ALL
  USING (EXISTS (SELECT 1 FROM vaults v WHERE v.id = vault_id AND v.owner_id = auth.uid()));
