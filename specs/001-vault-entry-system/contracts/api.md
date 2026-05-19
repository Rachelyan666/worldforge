# API Contracts: WorldForge Core Platform

**Branch**: `001-vault-entry-system` | **Date**: 2026-04-17

All routes are Next.js Route Handlers under `app/api/`.
Auth: Supabase session cookie. Routes marked `[public]` are accessible without auth when the vault is public.

---

## Vaults

### `GET /api/vaults`
Returns all vaults owned by the authenticated user.

**Auth**: Required

**Response 200**:
```json
[
  {
    "id": "uuid",
    "name": "My Fantasy Novel",
    "description": "Epic fantasy worldbuilding",
    "cover_image_url": "https://...",
    "is_public": false,
    "created_at": "2026-04-17T10:00:00Z",
    "updated_at": "2026-04-17T10:00:00Z"
  }
]
```

---

### `POST /api/vaults`
Create a new vault.

**Auth**: Required

**Request body**:
```json
{
  "name": "My Fantasy Novel",
  "description": "optional",
  "cover_image_url": "optional url"
}
```

**Validation**:
- `name`: required, non-empty, ≤ 100 chars

**Response 201**: Vault object
**Response 400**: `{ "error": "name is required" }`

---

### `GET /api/vaults/[id]` `[public]`
Get a single vault by ID.

**Auth**: Required for private vaults. None required for public vaults.

**Response 200**: Vault object
**Response 403**: `{ "error": "Access denied" }` — private vault, not owner
**Response 404**: `{ "error": "Not found" }`

---

### `PATCH /api/vaults/[id]`
Update vault fields.

**Auth**: Required (owner only)

**Request body** (all fields optional):
```json
{
  "name": "Updated Name",
  "description": "Updated",
  "cover_image_url": "https://...",
  "is_public": true
}
```

**Response 200**: Updated vault object
**Response 403**: Not owner

---

### `DELETE /api/vaults/[id]`
Delete a vault and all its contents (cascade).

**Auth**: Required (owner only)

**Response 204**: No content
**Response 403**: Not owner

---

## Entry Types

### `GET /api/vaults/[vaultId]/entry-types` `[public]`
List all entry types for a vault, including full hierarchy.

**Response 200**:
```json
[
  {
    "id": "uuid",
    "vault_id": "uuid",
    "name": "Character",
    "parent_id": null,
    "color": "#6366f1",
    "icon": "👤",
    "created_at": "2026-04-17T10:00:00Z"
  },
  {
    "id": "uuid2",
    "name": "Police Officer",
    "parent_id": "uuid",
    "color": "#6366f1",
    "icon": null
  }
]
```
Client assembles tree from flat list using `parent_id`.

---

### `POST /api/vaults/[vaultId]/entry-types`
Create a new entry type.

**Auth**: Required (owner only)

**Request body**:
```json
{
  "name": "Character",
  "parent_id": null,
  "color": "#6366f1",
  "icon": "👤"
}
```

**Validation**:
- `name`: required, ≤ 50 chars, unique within vault
- `parent_id`: if set, must exist and belong to same vault

**Response 201**: EntryType object
**Response 400**: Validation error
**Response 409**: `{ "error": "Entry type name already exists in this vault" }`

---

### `PATCH /api/vaults/[vaultId]/entry-types/[typeId]`
Update an entry type.

**Request body** (all optional): `name`, `parent_id`, `color`, `icon`

**Response 200**: Updated EntryType

---

### `DELETE /api/vaults/[vaultId]/entry-types/[typeId]`
Delete an entry type. Child types become top-level (parent_id set to null).

**Response 204**: No content

---

## Property Definitions

### `GET /api/vaults/[vaultId]/entry-types/[typeId]/properties` `[public]`
List all property definitions for an entry type.

**Response 200**:
```json
[
  {
    "id": "uuid",
    "entry_type_id": "uuid",
    "name": "Birthday",
    "field_type": "date",
    "sort_order": 0
  },
  {
    "id": "uuid2",
    "name": "Height",
    "field_type": "number",
    "sort_order": 1
  }
]
```

---

### `POST /api/vaults/[vaultId]/entry-types/[typeId]/properties`
Add a property field to an entry type.

**Request body**:
```json
{
  "name": "Birthday",
  "field_type": "date",
  "sort_order": 0
}
```

**Validation**:
- `field_type`: must be `text | number | date | url`
- `name`: unique within this entry type

**Response 201**: PropertyDefinition object

---

### `PATCH /api/vaults/[vaultId]/entry-types/[typeId]/properties/[propId]`
Update a property definition (name or sort_order only; field_type is immutable after creation).

**Response 200**: Updated PropertyDefinition

---

### `DELETE /api/vaults/[vaultId]/entry-types/[typeId]/properties/[propId]`
Delete a property definition. Associated PropertyValues are cascade-deleted.

**Response 204**: No content

---

## Entries

### `GET /api/vaults/[vaultId]/entries` `[public]`
List entries in a vault. Supports filtering and search.

**Query params**:
- `type_id` (optional): filter by entry type UUID
- `search` (optional): full-text search on title
- `limit` (optional, default 50, max 100)
- `offset` (optional, default 0)

**Response 200**:
```json
{
  "entries": [
    {
      "id": "uuid",
      "vault_id": "uuid",
      "entry_type_id": "uuid",
      "title": "Zhang Wei",
      "profile_image_url": "https://...",
      "created_at": "2026-04-17T10:00:00Z",
      "updated_at": "2026-04-17T10:00:00Z"
    }
  ],
  "total": 42
}
```
Note: `content` is excluded from list responses for performance. Fetch full entry via `GET /entries/[id]`.

---

### `POST /api/vaults/[vaultId]/entries`
Create a new entry.

**Request body**:
```json
{
  "title": "Zhang Wei",
  "entry_type_id": "uuid",
  "profile_image_url": null,
  "content": null
}
```

**Validation**:
- `title`: required, ≤ 200 chars
- `entry_type_id`: if set, must belong to same vault

**Response 201**: Full entry object

---

### `GET /api/vaults/[vaultId]/entries/[entryId]` `[public]`
Get a single entry with full content, property values, and related entries.

**Response 200**:
```json
{
  "id": "uuid",
  "title": "Zhang Wei",
  "entry_type_id": "uuid",
  "profile_image_url": "https://...",
  "content": { "type": "doc", "content": [...] },
  "property_values": [
    { "property_definition_id": "uuid", "name": "Birthday", "field_type": "date", "value": "1990-05-12" }
  ],
  "related_entries": [
    { "id": "uuid", "title": "Li Mei", "entry_type_id": "uuid", "profile_image_url": null, "link_label": "Mentor" }
  ],
  "created_at": "...",
  "updated_at": "..."
}
```

---

### `PATCH /api/vaults/[vaultId]/entries/[entryId]`
Update entry fields. Supports partial update.

**Request body** (all optional):
```json
{
  "title": "Zhang Wei (updated)",
  "entry_type_id": "uuid",
  "profile_image_url": "https://...",
  "content": { "type": "doc", "content": [...] },
  "property_values": [
    { "property_definition_id": "uuid", "value": "1990-05-12" }
  ]
}
```

`property_values` array performs upsert (insert or replace) for each item provided.

**Response 200**: Full updated entry object

---

### `DELETE /api/vaults/[vaultId]/entries/[entryId]`
Delete an entry. Associated property values and entry links are cascade-deleted.

**Response 204**: No content

---

## Entry Links

### `GET /api/vaults/[vaultId]/links` `[public]`
Get all links in a vault (used by the graph view).

**Response 200**:
```json
[
  {
    "id": "uuid",
    "source_entry_id": "uuid",
    "target_entry_id": "uuid",
    "label": "Mentor",
    "created_at": "..."
  }
]
```

---

### `POST /api/vaults/[vaultId]/links`
Create a link between two entries.

**Request body**:
```json
{
  "source_entry_id": "uuid",
  "target_entry_id": "uuid",
  "label": "Mentor"
}
```

**Validation**:
- Both entries must exist and belong to this vault
- `source_entry_id ≠ target_entry_id`
- Duplicate `(source, target)` returns 409

**Response 201**: EntryLink object
**Response 409**: `{ "error": "Link already exists" }`

---

### `PATCH /api/vaults/[vaultId]/links/[linkId]`
Update link label only.

**Request body**: `{ "label": "Rival" }`

**Response 200**: Updated EntryLink

---

### `DELETE /api/vaults/[vaultId]/links/[linkId]`
Remove a link.

**Response 204**: No content

---

## Entry Search (for Mention popup)

### `GET /api/vaults/[vaultId]/entries/search`
Lightweight search used by TipTap EntryMention suggestion popup.

**Query params**:
- `q`: search string (min 1 char)
- `limit` (default 10, max 20)

**Response 200**:
```json
[
  { "id": "uuid", "title": "Zhang Wei", "entry_type_id": "uuid" }
]
```

No auth required for public vaults. Required for private vaults.

---

## Error Response Format

All errors follow this shape:
```json
{
  "error": "Human-readable message",
  "code": "OPTIONAL_ERROR_CODE"
}
```

| HTTP Status | Meaning |
|------------|---------|
| 400 | Validation failure |
| 401 | Not authenticated |
| 403 | Authenticated but not authorised (not vault owner) |
| 404 | Resource not found |
| 409 | Conflict (duplicate unique constraint) |
| 500 | Unexpected server error |
