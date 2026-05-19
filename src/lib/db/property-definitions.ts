import { createClient } from '@/lib/supabase/server'
import type { PropertyDefinition, CreatePropertyDefinitionPayload } from '@/types'

export async function getPropertiesByEntryType(entryTypeId: string): Promise<PropertyDefinition[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('property_definitions')
    .select('*')
    .eq('entry_type_id', entryTypeId)
    .order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function createPropertyDefinition(
  vaultId: string,
  entryTypeId: string,
  payload: CreatePropertyDefinitionPayload
): Promise<PropertyDefinition> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('property_definitions')
    .insert({ vault_id: vaultId, entry_type_id: entryTypeId, ...payload })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updatePropertyDefinition(
  id: string,
  payload: Partial<Pick<PropertyDefinition, 'name' | 'sort_order'>>
): Promise<PropertyDefinition> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('property_definitions')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deletePropertyDefinition(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from('property_definitions').delete().eq('id', id)
  if (error) throw error
}
