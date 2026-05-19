'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { PageSkeleton } from '@/components/ui/LoadingSkeleton'
import type { EntryListItem, EntryLink, EntryType, GraphData } from '@/types'

const VaultGraph = dynamic(
  () => import('@/components/graph/VaultGraph').then(m => m.VaultGraph),
  { ssr: false, loading: () => <div className="h-[500px] bg-gray-50 rounded-xl border border-gray-200 animate-pulse" /> }
)

export default function GraphPage() {
  const { vaultId } = useParams<{ vaultId: string }>()
  const [graphData, setGraphData] = useState<GraphData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!vaultId) return
    Promise.all([
      fetch(`/api/vaults/${vaultId}/entries`).then(r => r.json()),
      fetch(`/api/vaults/${vaultId}/links`).then(r => r.json()),
      fetch(`/api/vaults/${vaultId}/entry-types`).then(r => r.json()),
    ])
      .then(([entriesRes, linksData, typesData]) => {
        const entries: EntryListItem[] = entriesRes.entries ?? []
        const links: EntryLink[] = Array.isArray(linksData) ? linksData : []
        const types: EntryType[] = Array.isArray(typesData) ? typesData : []

        const typeColorMap = Object.fromEntries(types.map(t => [t.id, t.color ?? '#94a3b8']))

        const nodes = entries.map(e => ({
          id: e.id,
          name: e.title,
          color: e.entry_type_id ? (typeColorMap[e.entry_type_id] ?? '#94a3b8') : '#94a3b8',
          entry_type_id: e.entry_type_id,
        }))

        const graphLinks = links.map(l => ({
          source: l.source_entry_id,
          target: l.target_entry_id,
          label: l.label,
        }))

        setGraphData({ nodes, links: graphLinks })
      })
      .catch(() => setError('Failed to load graph data'))
      .finally(() => setLoading(false))
  }, [vaultId])

  if (loading) return <PageSkeleton />

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <Link href={`/vault/${vaultId}`} className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
            ← Back to vault
          </Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-lg font-semibold text-gray-900">Relationship Graph</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-6">{error}</p>
        )}
        {graphData && <VaultGraph data={graphData} vaultId={vaultId} />}
      </main>
    </div>
  )
}
