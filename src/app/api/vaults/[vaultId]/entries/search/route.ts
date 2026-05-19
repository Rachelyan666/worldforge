import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { searchEntries } from '@/lib/db/entries'
import { getVaultById } from '@/lib/db/vaults'
import type { ApiError } from '@/types'

type Params = { params: Promise<{ vaultId: string }> }

export async function GET(request: Request, { params }: Params) {
  try {
    const { vaultId } = await params
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q') ?? ''

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const vault = await getVaultById(vaultId)
    if (!vault) return NextResponse.json<ApiError>({ error: 'Not found' }, { status: 404 })
    if (!vault.is_public && vault.owner_id !== user?.id) {
      return NextResponse.json<ApiError>({ error: 'Access denied' }, { status: 403 })
    }

    if (!q.trim()) return NextResponse.json([])
    const results = await searchEntries(vaultId, q)
    return NextResponse.json(results)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Search failed' }, { status: 500 })
  }
}
