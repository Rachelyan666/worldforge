import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updatePropertyDefinition, deletePropertyDefinition } from '@/lib/db/property-definitions'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError } from '@/types'

type Params = { params: Promise<{ vaultId: string; id: string; propId: string }> }

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { vaultId, propId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    const body: { name?: string; sort_order?: number } = await request.json()
    const updated = await updatePropertyDefinition(propId, body)
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to update property' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { vaultId, propId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (vault.owner_id !== user.id) return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })

    await deletePropertyDefinition(propId)
    return new NextResponse(null, { status: 204 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to delete property' }, { status: 500 })
  }
}
