'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { EmptyState } from '@/components/ui/EmptyState'
import type { RelatedEntry } from '@/types'

interface RelatedEntriesProps {
  vaultId: string
  entryId: string
  related: RelatedEntry[]
  editable: boolean
  onAddRelationship: (targetEntryId: string, label: string | null) => Promise<void>
  onRemoveRelationship: (linkId: string) => Promise<void>
}

interface SearchResult {
  id: string
  title: string
  entry_type_id: string | null
}

export function RelatedEntries({
  vaultId,
  entryId,
  related,
  editable,
  onAddRelationship,
  onRemoveRelationship,
}: RelatedEntriesProps) {
  const [showAdd, setShowAdd] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [selectedEntry, setSelectedEntry] = useState<SearchResult | null>(null)
  const [label, setLabel] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSearch(q: string) {
    setSearchQuery(q)
    setSelectedEntry(null)
    if (!q.trim()) { setResults([]); return }
    const res = await fetch(`/api/vaults/${vaultId}/entries/search?q=${encodeURIComponent(q)}`)
    if (res.ok) {
      const data: SearchResult[] = await res.json()
      setResults(data.filter(r => r.id !== entryId))
    }
  }

  async function handleAdd() {
    if (!selectedEntry) return
    setSaving(true)
    try {
      await onAddRelationship(selectedEntry.id, label.trim() || null)
      setShowAdd(false)
      setSearchQuery('')
      setResults([])
      setSelectedEntry(null)
      setLabel('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-700">Related Entries</h2>
        {editable && (
          <button
            onClick={() => setShowAdd(prev => !prev)}
            className="text-xs text-indigo-600 hover:underline"
          >
            {showAdd ? 'Cancel' : '+ Add Relationship'}
          </button>
        )}
      </div>

      {showAdd && (
        <div className="mb-5 space-y-2 p-3 bg-gray-50 rounded-lg">
          <div className="relative">
            <input
              type="text"
              placeholder="Search entries…"
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {results.length > 0 && !selectedEntry && (
              <ul className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                {results.map(r => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => { setSelectedEntry(r); setSearchQuery(r.title); setResults([]) }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 transition-colors"
                    >
                      {r.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {selectedEntry && (
            <input
              type="text"
              placeholder="Relationship label (optional)"
              value={label}
              onChange={e => setLabel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          )}
          <button
            onClick={handleAdd}
            disabled={!selectedEntry || saving}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs rounded-lg"
          >
            {saving ? 'Saving…' : 'Add'}
          </button>
        </div>
      )}

      {related.length === 0 ? (
        <EmptyState
          heading="No related entries"
          description={editable ? 'Click "Add Relationship" to link this entry to others.' : undefined}
        />
      ) : (
        <ul className="space-y-2">
          {related.map(r => (
            <li key={r.link_id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 group">
              <div className="relative w-8 h-8 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                {r.profile_image_url ? (
                  <Image src={r.profile_image_url} alt={r.title} fill className="object-cover" sizes="32px" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs">📄</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/vault/${vaultId}/entries/${r.id}`}
                  className="text-sm font-medium text-gray-800 hover:text-indigo-700 truncate block"
                >
                  {r.title}
                </Link>
                {r.link_label && (
                  <span className="text-xs text-gray-400">{r.link_label}</span>
                )}
              </div>
              {editable && (
                <button
                  onClick={() => onRemoveRelationship(r.link_id)}
                  className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-600 transition-opacity"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
