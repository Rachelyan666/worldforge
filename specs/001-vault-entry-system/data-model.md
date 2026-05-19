# Data Model: WorldForge Core Platform

**Branch**: `001-vault-entry-system` | **Date**: 2026-04-17

---

## Entity Overview

```
User (auth.users)
 └── Vault (1:many)
      ├── EntryType (1:many)
      │    └── PropertyDefinition (1:many)
      └── Entry (1:many)
           ├── PropertyValue (1:many → PropertyDefinition)
           └── EntryLink (source or target)
```

---

## Entities & Fields

### User
Managed by Supabase Auth (`auth.users`). No custom table needed.

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | PK, from Supabase Auth |
| email | TEXT | Unique |
| created_at | TIMESTAMPTZ | Auto |

---

### Vault

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | `gen_random_uuid()` |
| owner_id | UUID | FK → auth.users, NOT NULL | Cascade delete |
| name | TEXT | NOT NULL | Max 100 chars |
| description | TEXT | nullable | |
| cover_image_url | TEXT | nullable | Supabase Storage URL |
| is_public | BOOLEAN | DEFAULT false | Controls RLS read access |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | DEFAULT now() | Trigger-maintained |

**Validation rules**:
- `name` must be non-empty and ≤ 100 characters
- `cover_image_url` must be a valid URL if provided

**RLS policies**:
```sql
-- Read: owner always; public vault readable by anyone
CREATE POLICY "vault_read" ON vaults FOR SELECT
  USING (owner_id = auth.uid() OR is_public = true);

-- Write: owner only
CREATE POLICY "vault_write" ON vaults FOR ALL
  USING (owner_id = auth.uid());
```

---

### EntryType

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| vault_id | UUID | FK → vaults NOT NULL | Cascade delete |
| name | TEXT | NOT NULL | e.g. "Character", "Location" |
| parent_id | UUID | FK → entry_types nullable | Self-reference; null = top-level |
| color | TEXT | nullable | Hex value e.g. `#6366f1` |
| icon | TEXT | nullable | Emoji or icon name |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

**Validation rules**:
- `name` non-empty, ≤ 50 chars, unique within a vault
- `parent_id` must reference an EntryType in the same vault (enforced at app layer)
- No circular parent chains allowed (enforced at app layer before insert)

**RLS**: Inherits from vault via join check. Owner can write; public vault readers can read.

---

### PropertyDefinition

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| vault_id | UUID | FK → vaults NOT NULL | |
| entry_type_id | UUID | FK → entry_types NOT NULL | Per-type fields only (no vault-global) |
| name | TEXT | NOT NULL | e.g. "Birthday", "Height" |
| field_type | TEXT | NOT NULL | `text` \| `number` \| `date` \| `url` |
| options | JSONB | nullable | Reserved for future `select` type |
| sort_order | INT | DEFAULT 0 | Display order within type |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

**Validation rules**:
- `field_type` must be one of: `text`, `number`, `date`, `url`
- `name` non-empty, ≤ 50 chars, unique within an EntryType
- `entry_type_id` must belong to same vault as `vault_id`

---

### Entry

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| vault_id | UUID | FK → vaults NOT NULL | |
| entry_type_id | UUID | FK → entry_types nullable | null = untyped entry |
| title | TEXT | NOT NULL | |
| profile_image_url | TEXT | nullable | Supabase Storage URL |
| content | JSONB | nullable | TipTap JSON document |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | DEFAULT now() | Trigger-maintained |

**Validation rules**:
- `title` non-empty, ≤ 200 chars
- `entry_type_id` if set, must belong to same vault
- `content` must be valid TipTap JSON if provided (validated at app layer)

**TipTap JSON structure example**:
```json
{
  "type": "doc",
  "content": [
    { "type": "heading", "attrs": { "level": 1 }, "content": [{ "type": "text", "text": "Overview" }] },
    { "type": "paragraph", "content": [
      { "type": "text", "text": "Works with " },
      { "type": "entryMention", "attrs": { "entryId": "uuid-here", "title": "Character B" } }
    ]}
  ]
}
```

**RLS**: Reads follow vault's `is_public`. Writes require vault ownership.

---

### PropertyValue

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| entry_id | UUID | FK → entries NOT NULL | Cascade delete |
| property_definition_id | UUID | FK → property_definitions NOT NULL | |
| value | JSONB | NOT NULL | Serialised value per field_type |

**UNIQUE**: `(entry_id, property_definition_id)` — one value per field per entry

**Value serialisation by field_type**:
| field_type | JSONB format |
|------------|-------------|
| text | `"string value"` |
| number | `42` or `3.14` |
| date | `"2024-03-15"` (ISO 8601 date) |
| url | `"https://example.com"` |

---

### EntryLink

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| vault_id | UUID | FK → vaults NOT NULL | Denormalised for RLS and graph queries |
| source_entry_id | UUID | FK → entries NOT NULL | |
| target_entry_id | UUID | FK → entries NOT NULL | |
| label | TEXT | nullable | e.g. "Mentor", "Birthplace" |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

**UNIQUE**: `(source_entry_id, target_entry_id)` — prevents duplicate links

**Validation rules**:
- `source_entry_id ≠ target_entry_id` — no self-links
- Both entries must belong to same vault as `vault_id`
- Reverse direction (A→B when B→A exists) is not blocked — both directions can coexist

**Bidirectional query pattern**:
```sql
SELECT * FROM entry_links
WHERE source_entry_id = $entryId OR target_entry_id = $entryId;
```

---

## State Transitions

### Vault Visibility
```
PRIVATE (default) ←→ PUBLIC
```
Toggle by owner at any time. RLS re-evaluated on next request.

### Entry Mode (UI state only, not persisted)
```
READER MODE ←→ EDITOR MODE
```
Controlled by local React state. No DB field required.

---

## Database Triggers

```sql
-- Auto-update updated_at on vaults and entries
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER vaults_updated_at
  BEFORE UPDATE ON vaults
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER entries_updated_at
  BEFORE UPDATE ON entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## Indexes

```sql
-- Vault lookups by owner
CREATE INDEX idx_vaults_owner_id ON vaults(owner_id);

-- Entry type tree within a vault
CREATE INDEX idx_entry_types_vault_id ON entry_types(vault_id);
CREATE INDEX idx_entry_types_parent_id ON entry_types(parent_id);

-- Entry list/search within a vault
CREATE INDEX idx_entries_vault_id ON entries(vault_id);
CREATE INDEX idx_entries_entry_type_id ON entries(entry_type_id);
CREATE INDEX idx_entries_title_search ON entries USING gin(to_tsvector('simple', title));

-- Property values
CREATE INDEX idx_property_values_entry_id ON property_values(entry_id);
CREATE INDEX idx_property_definitions_entry_type ON property_definitions(entry_type_id);

-- Graph queries
CREATE INDEX idx_entry_links_source ON entry_links(source_entry_id);
CREATE INDEX idx_entry_links_target ON entry_links(target_entry_id);
CREATE INDEX idx_entry_links_vault ON entry_links(vault_id);
```
