import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getVaultById, updateVault, deleteVault } from '@/lib/db/vaults'
import type { ApiError, UpdateVaultPayload } from '@/types'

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
    return NextResponse.json(vault)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to fetch vault' }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { vaultId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    const body: UpdateVaultPayload = await request.json()
    const updated = await updateVault(vaultId, body)
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to update vault' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { vaultId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    await deleteVault(vaultId)
    return new NextResponse(null, { status: 204 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to delete vault' }, { status: 500 })
  }
}
