import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateLinkLabel, deleteLink } from '@/lib/db/entry-links'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError } from '@/types'

type Params = { params: Promise<{ vaultId: string; linkId: string }> }

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { vaultId, linkId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    const { label } = await request.json()
    const updated = await updateLinkLabel(linkId, label ?? null)
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to update link' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { vaultId, linkId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    await deleteLink(linkId)
    return new NextResponse(null, { status: 204 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to delete link' }, { status: 500 })
  }
}
