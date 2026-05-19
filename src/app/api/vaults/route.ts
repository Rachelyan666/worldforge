import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createVault, getVaultsByOwner } from '@/lib/db/vaults'
import type { ApiError, CreateVaultPayload } from '@/types'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })
    const vaults = await getVaultsByOwner()
    return NextResponse.json(vaults)
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to fetch vaults' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json<ApiError>({ error: 'Not authenticated' }, { status: 401 })

    const body: CreateVaultPayload = await request.json()
    if (!body.name?.trim()) {
      return NextResponse.json<ApiError>({ error: 'name is required' }, { status: 400 })
    }
    if (body.name.length > 100) {
      return NextResponse.json<ApiError>({ error: 'name must be 100 characters or fewer' }, { status: 400 })
    }

    const vault = await createVault(body)
    return NextResponse.json(vault, { status: 201 })
  } catch {
    return NextResponse.json<ApiError>({ error: 'Failed to create vault' }, { status: 500 })
  }
}
