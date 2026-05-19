import { createClient } from '@/lib/supabase/server'
import type { EntryType, CreateEntryTypePayload } from '@/types'

export async function getEntryTypesByVault(vaultId: string): Promise<EntryType[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('entry_types')
    .select('*')
    .eq('vault_id', vaultId)
    .order('created_at')
  if (error) throw error
  return data ?? []
}

export async function getEntryTypeById(id: string): Promise<EntryType | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('entry_types')
    .select('*')
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function createEntryType(
  vaultId: string,
  payload: CreateEntryTypePayload
): Promise<EntryType> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('entry_types')
    .insert({ vault_id: vaultId, ...payload })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateEntryType(
  id: string,
  payload: Partial<Pick<EntryType, 'name' | 'parent_id' | 'color' | 'icon'>>
): Promise<EntryType> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('entry_types')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteEntryType(id: string): Promise<void> {
  const supabase = await createClient()
  // orphan children before deleting parent
  await supabase.from('entry_types').update({ parent_id: null }).eq('parent_id', id)
  const { error } = await supabase.from('entry_types').delete().eq('id', id)
  if (error) throw error
}
