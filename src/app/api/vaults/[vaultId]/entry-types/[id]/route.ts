import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getEntryTypeById, updateEntryType, deleteEntryType } from '@/lib/db/entry-types'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError } from '@/types'

type Params = { params: Promise<{ vaultId: string; id: string }> }

export async function PATCH(request: Request, { params }: Params) {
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
      return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    }

    const body = await request.json()
    const updated = await updateEntryType(id, body)
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to update entry type' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Params) {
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
      return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    }

    await deleteEntryType(id)
    return new NextResponse(null, { status: 204 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to delete entry type' }, { status: 500 })
  }
}
