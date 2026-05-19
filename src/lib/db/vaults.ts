import { createClient } from '@/lib/supabase/server'
import type { CreateVaultPayload, UpdateVaultPayload, Vault } from '@/types'

export async function getVaultsByOwner(): Promise<Vault[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('vaults')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getVaultById(id: string): Promise<Vault | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('vaults')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function createVault(payload: CreateVaultPayload): Promise<Vault> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await supabase
    .from('vaults')
    .insert({ ...payload, owner_id: user.id })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateVault(id: string, payload: UpdateVaultPayload): Promise<Vault> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('vaults')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteVault(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from('vaults').delete().eq('id', id)
  if (error) throw error
}
