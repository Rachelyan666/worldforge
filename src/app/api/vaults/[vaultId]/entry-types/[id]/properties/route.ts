import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getPropertiesByEntryType, createPropertyDefinition } from '@/lib/db/property-definitions'
import { getEntryTypeById } from '@/lib/db/entry-types'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError, CreatePropertyDefinitionPayload } from '@/types'

type Params = { params: Promise<{ vaultId: string; id: string }> }

export async function GET(_req: Request, { params }: Params) {
  try {
    const { vaultId, id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (!vault.is_public && vault.owner_id !== user?.id) {
      return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })
    }

    const properties = await getPropertiesByEntryType(id)
    return NextResponse.json(properties)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to fetch properties' }, { status: 500 })
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { vaultId, id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    const entryType = await getEntryTypeById(id)
    if (!entryType || entryType.vault_id !== vaultId) {
      return NextResponse.json<ApiError>({ error: 'Entry type not found' }, { status: 404 })
    }

    const body: CreatePropertyDefinitionPayload = await request.json()
    if (!body.name?.trim() || !body.field_type) {
      return NextResponse.json<ApiError>({ error: 'Name and field_type are required' }, { status: 400 })
    }

    const prop = await createPropertyDefinition(vaultId, id, body)
    return NextResponse.json(prop, { status: 201 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to create property' }, { status: 500 })
  }
}
