-- WorldForge indexes for query performance

CREATE INDEX idx_vaults_owner_id ON vaults(owner_id);

CREATE INDEX idx_entry_types_vault_id ON entry_types(vault_id);
CREATE INDEX idx_entry_types_parent_id ON entry_types(parent_id);

CREATE INDEX idx_property_definitions_entry_type ON property_definitions(entry_type_id);

CREATE INDEX idx_entries_vault_id ON entries(vault_id);
CREATE INDEX idx_entries_entry_type_id ON entries(entry_type_id);
CREATE INDEX idx_entries_title_search ON entries USING gin(to_tsvector('simple', title));

CREATE INDEX idx_property_values_entry_id ON property_values(entry_id);

CREATE INDEX idx_entry_links_source ON entry_links(source_entry_id);
CREATE INDEX idx_entry_links_target ON entry_links(target_entry_id);
CREATE INDEX idx_entry_links_vault ON entry_links(vault_id);
