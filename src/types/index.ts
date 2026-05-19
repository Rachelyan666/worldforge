// ─── Core domain types ────────────────────────────────────────────────────────

export interface Vault {
  id: string
  owner_id: string
  name: string
  description: string | null
  cover_image_url: string | null
  is_public: boolean
  created_at: string
  updated_at: string
}

export interface EntryType {
  id: string
  vault_id: string
  name: string
  parent_id: string | null
  color: string | null
  icon: string | null
  created_at: string
}

export type FieldType = 'text' | 'number' | 'date' | 'url'

export interface PropertyDefinition {
  id: string
  vault_id: string
  entry_type_id: string
  name: string
  field_type: FieldType
  options: unknown | null
  sort_order: number
  created_at: string
}

export interface Entry {
  id: string
  vault_id: string
  entry_type_id: string | null
  title: string
  profile_image_url: string | null
  content: TipTapDocument | null
  created_at: string
  updated_at: string
}

export interface PropertyValue {
  id: string
  entry_id: string
  property_definition_id: string
  value: string | number | null
}

export interface EntryLink {
  id: string
  vault_id: string
  source_entry_id: string
  target_entry_id: string
  label: string | null
  created_at: string
}

// ─── TipTap content ───────────────────────────────────────────────────────────

export interface TipTapDocument {
  type: 'doc'
  content: TipTapNode[]
}

export interface TipTapNode {
  type: string
  attrs?: Record<string, unknown>
  content?: TipTapNode[]
  marks?: TipTapMark[]
  text?: string
}

export interface TipTapMark {
  type: string
  attrs?: Record<string, unknown>
}

// ─── Extended / joined types ──────────────────────────────────────────────────

export interface EntryWithDetails extends Entry {
  property_values: PropertyValueWithDefinition[]
  related_entries: RelatedEntry[]
}

export interface PropertyValueWithDefinition {
  property_definition_id: string
  name: string
  field_type: FieldType
  value: string | number | null
}

export interface RelatedEntry {
  id: string
  title: string
  entry_type_id: string | null
  profile_image_url: string | null
  link_id: string
  link_label: string | null
}

export interface EntryListItem {
  id: string
  vault_id: string
  entry_type_id: string | null
  title: string
  profile_image_url: string | null
  created_at: string
  updated_at: string
}

// ─── Insert / update payloads ─────────────────────────────────────────────────

export interface CreateVaultPayload {
  name: string
  description?: string
  cover_image_url?: string
}

export interface UpdateVaultPayload {
  name?: string
  description?: string
  cover_image_url?: string
  is_public?: boolean
}

export interface CreateEntryTypePayload {
  name: string
  parent_id?: string | null
  color?: string | null
  icon?: string | null
}

export interface CreatePropertyDefinitionPayload {
  name: string
  field_type: FieldType
  sort_order?: number
}

export interface CreateEntryPayload {
  title: string
  entry_type_id?: string | null
  profile_image_url?: string | null
  content?: TipTapDocument | null
}

export interface UpdateEntryPayload {
  title?: string
  entry_type_id?: string | null
  profile_image_url?: string | null
  content?: TipTapDocument | null
  property_values?: { property_definition_id: string; value: string | number | null }[]
}

export interface CreateEntryLinkPayload {
  source_entry_id: string
  target_entry_id: string
  label?: string | null
}

// ─── Graph types ──────────────────────────────────────────────────────────────

export interface GraphNode {
  id: string
  name: string
  color: string
  entry_type_id: string | null
}

export interface GraphLink {
  source: string
  target: string
  label: string | null
}

export interface GraphData {
  nodes: GraphNode[]
  links: GraphLink[]
}

// ─── API response types ───────────────────────────────────────────────────────

export interface ApiError {
  error: string
  code?: string
}

export interface PaginatedEntries {
  entries: EntryListItem[]
  total: number
}
