'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import type { EntryType } from '@/types'

export default function NewEntryPage() {
  const { vaultId } = useParams<{ vaultId: string }>()
  const router = useRouter()
  const [entryTypes, setEntryTypes] = useState<EntryType[]>([])
  const [title, setTitle] = useState('')
  const [typeId, setTypeId] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/vaults/${vaultId}/entry-types`)
      .then(r => r.json())
      .then(data => setEntryTypes(Array.isArray(data) ? data : []))
      .catch(() => {})
  }, [vaultId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/vaults/${vaultId}/entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), entry_type_id: typeId || null }),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      const entry = await res.json()
      router.push(`/vault/${vaultId}/entries/${entry.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create entry')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2">
          <Link href={`/vault/${vaultId}`} className="text-sm text-gray-500 hover:text-gray-700">
            ← Back
          </Link>
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">New entry</h1>
        <p className="text-sm text-gray-500 mb-6">Add a new card to this world.</p>

        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Zhang Wei"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type <span className="text-gray-400">(optional)</span></label>
            <select
              value={typeId}
              onChange={e => setTypeId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">No type</option>
              {entryTypes.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {loading ? 'Creating…' : 'Create entry'}
          </button>
        </form>
      </div>
    </div>
  )
}
