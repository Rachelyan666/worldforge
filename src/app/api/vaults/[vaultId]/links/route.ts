import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getLinksByVault, createLink } from '@/lib/db/entry-links'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError, CreateEntryLinkPayload } from '@/types'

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

    const links = await getLinksByVault(vaultId)
    return NextResponse.json(links)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to fetch links' }, { status: 500 })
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

    const body: CreateEntryLinkPayload = await request.json()
    if (!body.source_entry_id || !body.target_entry_id) {
      return NextResponse.json<ApiError>({ error: 'source_entry_id and target_entry_id are required' }, { status: 400 })
    }

    try {
      const link = await createLink(vaultId, body)
      return NextResponse.json(link, { status: 201 })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create link'
      const status = msg.includes('already exists') ? 409 : msg.includes('itself') ? 400 : 500
      return NextResponse.json<ApiError>({ error: msg }, { status })
    }
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to create link' }, { status: 500 })
  }
}
