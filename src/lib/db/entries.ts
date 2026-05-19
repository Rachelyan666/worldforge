import { createClient } from '@/lib/supabase/server'
import type { Entry, EntryListItem, EntryWithDetails, CreateEntryPayload, UpdateEntryPayload } from '@/types'

export async function getEntriesByVault(
  vaultId: string,
  options: { typeId?: string; search?: string; limit?: number; offset?: number } = {}
): Promise<{ entries: EntryListItem[]; total: number }> {
  const supabase = await createClient()
  const { typeId, search, limit = 50, offset = 0 } = options

  let query = supabase
    .from('entries')
    .select('id, vault_id, entry_type_id, title, profile_image_url, created_at, updated_at', { count: 'exact' })
    .eq('vault_id', vaultId)
    .order('updated_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (typeId) query = query.eq('entry_type_id', typeId)
  if (search) query = query.ilike('title', `%${search}%`)

  const { data, error, count } = await query
  if (error) throw error
  return { entries: data ?? [], total: count ?? 0 }
}

export async function getEntryById(id: string): Promise<EntryWithDetails | null> {
  const supabase = await createClient()

  const { data: entry, error } = await supabase
    .from('entries')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !entry) return null

  // Fetch property values with definitions
  const { data: pvData } = await supabase
    .from('property_values')
    .select('property_definition_id, value, property_definitions(name, field_type)')
    .eq('entry_id', id)

  type PvRow = {
    property_definition_id: string
    value: string | number | null
    property_definitions: { name: string; field_type: string }[] | { name: string; field_type: string } | null
  }
  const property_values = (pvData ?? []).map((pv: PvRow) => {
    const def = Array.isArray(pv.property_definitions) ? pv.property_definitions[0] : pv.property_definitions
    return {
      property_definition_id: pv.property_definition_id,
      name: def?.name ?? '',
      field_type: def?.field_type ?? 'text',
      value: pv.value,
    }
  })

  // Fetch related entries (bidirectional)
  const { data: linksData } = await supabase
    .from('entry_links')
    .select('id, label, source_entry_id, target_entry_id')
    .or(`source_entry_id.eq.${id},target_entry_id.eq.${id}`)

  const relatedIds = (linksData ?? []).map((l: {
    id: string
    label: string | null
    source_entry_id: string
    target_entry_id: string
  }) => ({
    otherId: l.source_entry_id === id ? l.target_entry_id : l.source_entry_id,
    link_id: l.id,
    link_label: l.label,
  }))

  let related_entries: EntryWithDetails['related_entries'] = []
  if (relatedIds.length > 0) {
    const { data: relEntries } = await supabase
      .from('entries')
      .select('id, title, entry_type_id, profile_image_url')
      .in('id', relatedIds.map(r => r.otherId))

    related_entries = (relEntries ?? []).map((e: {
      id: string
      title: string
      entry_type_id: string | null
      profile_image_url: string | null
    }) => {
      const link = relatedIds.find(r => r.otherId === e.id)!
      return {
        id: e.id,
        title: e.title,
        entry_type_id: e.entry_type_id,
        profile_image_url: e.profile_image_url,
        link_id: link.link_id,
        link_label: link.link_label,
      }
    })
  }

  return { ...entry, property_values, related_entries }
}

export async function searchEntries(
  vaultId: string,
  query: string
): Promise<Pick<Entry, 'id' | 'title' | 'entry_type_id'>[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('entries')
    .select('id, title, entry_type_id')
    .eq('vault_id', vaultId)
    .ilike('title', `%${query}%`)
    .limit(10)
  if (error) throw error
  return data ?? []
}

export async function createEntry(vaultId: string, payload: CreateEntryPayload): Promise<Entry> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('entries')
    .insert({ vault_id: vaultId, ...payload })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateEntry(id: string, payload: UpdateEntryPayload): Promise<Entry> {
  const supabase = await createClient()
  const { property_values, ...entryPayload } = payload

  const { data, error } = await supabase
    .from('entries')
    .update(entryPayload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error

  if (property_values && property_values.length > 0) {
    for (const pv of property_values) {
      await supabase.from('property_values').upsert({
        entry_id: id,
        property_definition_id: pv.property_definition_id,
        value: pv.value,
      }, { onConflict: 'entry_id,property_definition_id' })
    }
  }

  return data
}

export async function deleteEntry(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from('entries').delete().eq('id', id)
  if (error) throw error
}
