import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getEntriesByVault, createEntry } from '@/lib/db/entries'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError, CreateEntryPayload } from '@/types'

type Params = { params: Promise<{ vaultId: string }> }

export async function GET(request: Request, { params }: Params) {
  try {
    const { vaultId } = await params
    const { searchParams } = new URL(request.url)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (!vault.is_public && vault.owner_id !== user?.id) {
      return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })
    }

    const result = await getEntriesByVault(vaultId, {
      typeId: searchParams.get('type_id') ?? undefined,
      search: searchParams.get('search') ?? undefined,
      limit: searchParams.get('limit') ? Number(searchParams.get('limit')) : undefined,
      offset: searchParams.get('offset') ? Number(searchParams.get('offset')) : undefined,
    })
    return NextResponse.json(result)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to fetch entries' }, { status: 500 })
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

    const body: CreateEntryPayload = await request.json()
    if (!body.title?.trim()) {
      return NextResponse.json<ApiError>({ error: 'Title is required' }, { status: 400 })
    }

    const entry = await createEntry(vaultId, body)
    return NextResponse.json(entry, { status: 201 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to create entry' }, { status: 500 })
  }
}
