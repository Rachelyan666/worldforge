-- WorldForge initial schema
-- Run this in the Supabase SQL Editor for both your main and test projects
-- Then run 002_rls_policies.sql and 003_indexes.sql

-- ① Vaults
CREATE TABLE vaults (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id        UUID REFERENCES auth.users NOT NULL,
  name            TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  description     TEXT,
  cover_image_url TEXT,
  is_public       BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ② Entry types (hierarchical via parent_id self-reference)
CREATE TABLE entry_types (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id   UUID NOT NULL REFERENCES vaults ON DELETE CASCADE,
  name       TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 50),
  parent_id  UUID REFERENCES entry_types ON DELETE SET NULL,
  color      TEXT,
  icon       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ③ Property definitions per entry type
CREATE TABLE property_definitions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id       UUID NOT NULL REFERENCES vaults ON DELETE CASCADE,
  entry_type_id  UUID NOT NULL REFERENCES entry_types ON DELETE CASCADE,
  name           TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 50),
  field_type     TEXT NOT NULL CHECK (field_type IN ('text', 'number', 'date', 'url')),
  options        JSONB,
  sort_order     INT NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ④ Entries (wiki articles)
CREATE TABLE entries (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id          UUID NOT NULL REFERENCES vaults ON DELETE CASCADE,
  entry_type_id     UUID REFERENCES entry_types ON DELETE SET NULL,
  title             TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  profile_image_url TEXT,
  content           JSONB,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ⑤ Property values per entry
CREATE TABLE property_values (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id               UUID NOT NULL REFERENCES entries ON DELETE CASCADE,
  property_definition_id UUID NOT NULL REFERENCES property_definitions ON DELETE CASCADE,
  value                  JSONB NOT NULL,
  UNIQUE (entry_id, property_definition_id)
);

-- ⑥ Entry links (directional, bidirectional via OR query)
CREATE TABLE entry_links (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id         UUID NOT NULL REFERENCES vaults ON DELETE CASCADE,
  source_entry_id  UUID NOT NULL REFERENCES entries ON DELETE CASCADE,
  target_entry_id  UUID NOT NULL REFERENCES entries ON DELETE CASCADE,
  label            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (source_entry_id, target_entry_id),
  CHECK (source_entry_id <> target_entry_id)
);

-- ⑦ updated_at auto-maintenance
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER vaults_updated_at
  BEFORE UPDATE ON vaults
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER entries_updated_at
  BEFORE UPDATE ON entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
