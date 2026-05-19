import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getEntryTypesByVault, createEntryType } from '@/lib/db/entry-types'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError, CreateEntryTypePayload } from '@/types'

type Params = { params: Promise<{ vaultId: string }> }

export async function GET(_req: Request, { params }: Params) {
  try {
    const { vaultId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (!vault.is_public && vault.owner_id !== user?.id) {
      return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })
    }

    const types = await getEntryTypesByVault(vaultId)
    return NextResponse.json(types)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to fetch entry types' }, { status: 500 })
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { vaultId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    const body: CreateEntryTypePayload = await request.json()
    if (!body.name?.trim()) {
      return NextResponse.json<ApiError>({ error: 'Name is required' }, { status: 400 })
    }

    const entryType = await createEntryType(vaultId, body)
    return NextResponse.json(entryType, { status: 201 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to create entry type' }, { status: 500 })
  }
}
