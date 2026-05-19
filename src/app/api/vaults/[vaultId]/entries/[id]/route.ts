import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getEntryById, updateEntry, deleteEntry } from '@/lib/db/entries'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError, UpdateEntryPayload } from '@/types'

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

    const entry = await getEntryById(id)
    if (!entry || entry.vault_id !== vaultId) {
      return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json(entry)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to fetch entry' }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { vaultId, id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    const entry = await getEntryById(id)
    if (!entry || entry.vault_id !== vaultId) {
      return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    }

    const body: UpdateEntryPayload = await request.json()
    const updated = await updateEntry(id, body)
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to update entry' }, { status: 500 })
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

    const entry = await getEntryById(id)
    if (!entry || entry.vault_id !== vaultId) {
      return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    }

    await deleteEntry(id)
    return new NextResponse(null, { status: 204 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to delete entry' }, { status: 500 })
  }
}
