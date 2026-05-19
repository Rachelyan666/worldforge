import { createClient } from '@/lib/supabase/server'
import type { EntryLink, CreateEntryLinkPayload } from '@/types'

export async function getLinksByVault(vaultId: string): Promise<EntryLink[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('entry_links')
    .select('*')
    .eq('vault_id', vaultId)
  if (error) throw error
  return data ?? []
}

export async function createLink(vaultId: string, payload: CreateEntryLinkPayload): Promise<EntryLink> {
  const supabase = await createClient()

  const { source_entry_id, target_entry_id } = payload
  if (source_entry_id === target_entry_id) {
    throw new Error('Cannot link an entry to itself')
  }

  const { data, error } = await supabase
    .from('entry_links')
    .insert({ vault_id: vaultId, ...payload })
    .select()
    .single()
  if (error) {
    if (error.code === '23505') throw new Error('Link already exists')
    throw error
  }
  return data
}

export async function updateLinkLabel(id: string, label: string | null): Promise<EntryLink> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('entry_links')
    .update({ label })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteLink(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from('entry_links').delete().eq('id', id)
  if (error) throw error
}
