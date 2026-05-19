'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { EntryGrid } from '@/components/vault/EntryGrid'
import { EntryTypeTree } from '@/components/vault/EntryTypeTree'
import { PageSkeleton } from '@/components/ui/LoadingSkeleton'
import type { Vault, EntryListItem, EntryType } from '@/types'

export default function VaultPage() {
  const { vaultId } = useParams<{ vaultId: string }>()
  const [vault, setVault] = useState<Vault | null>(null)
  const [entries, setEntries] = useState<EntryListItem[]>([])
  const [entryTypes, setEntryTypes] = useState<EntryType[]>([])
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!vaultId) return
    Promise.all([
      fetch(`/api/vaults/${vaultId}`).then(r => r.json()),
      fetch(`/api/vaults/${vaultId}/entries`).then(r => r.json()),
      fetch(`/api/vaults/${vaultId}/entry-types`).then(r => r.json()),
    ])
      .then(([v, e, t]) => {
        if (v.error) { setError(v.error); return }
        setVault(v)
        setEntries(Array.isArray(e?.entries) ? e.entries : [])
        setEntryTypes(Array.isArray(t) ? t : [])
      })
      .catch(() => setError('Failed to load vault'))
      .finally(() => setLoading(false))
  }, [vaultId])

  if (loading) return <PageSkeleton />

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Link href="/dashboard" className="text-indigo-600 hover:underline text-sm">
            Back to dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
              ← Worlds
            </Link>
            <span className="text-gray-300">/</span>
            <h1 className="text-lg font-semibold text-gray-900">{vault?.name}</h1>
          </div>
          <nav className="flex items-center gap-4 text-sm">
            <Link href={`/vault/${vaultId}/graph`} className="text-gray-500 hover:text-gray-700 transition-colors">
              Graph
            </Link>
            <Link href={`/vault/${vaultId}/settings`} className="text-gray-500 hover:text-gray-700 transition-colors">
              Settings
            </Link>
            <Link
              href={`/vault/${vaultId}/entries/new`}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
              + Entry
            </Link>
          </nav>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8 flex gap-8">
        {/* Sidebar: entry type tree */}
        <aside className="w-48 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 p-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Types</h2>
              {selectedTypeId && (
                <button
                  onClick={() => setSelectedTypeId(null)}
                  className="text-xs text-gray-400 hover:text-gray-600"
                >
                  Clear
                </button>
              )}
            </div>
            <EntryTypeTree
              types={entryTypes}
              selectedTypeId={selectedTypeId}
              onSelect={setSelectedTypeId}
            />
          </div>
        </aside>

        {/* Main: entry grid */}
        <main className="flex-1 min-w-0">
          {vault?.description && (
            <p className="text-sm text-gray-500 mb-6">{vault.description}</p>
          )}
          <div className="mb-5">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search entries…"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <EntryGrid
            entries={entries.filter(e =>
              (!search || e.title.toLowerCase().includes(search.toLowerCase()))
            )}
            entryTypes={entryTypes}
            selectedTypeId={selectedTypeId}
          />
        </main>
      </div>
    </div>
  )
}
