'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { EntryProfileImage } from '@/components/entry/EntryProfileImage'
import { PropertyForm } from '@/components/entry/PropertyForm'
import { RelatedEntries } from '@/components/entry/RelatedEntries'
import { PageSkeleton } from '@/components/ui/LoadingSkeleton'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import type { EntryWithDetails, RelatedEntry, TipTapDocument } from '@/types'

const TipTapEditor = dynamic(
  () => import('@/components/editor/TipTapEditor').then(m => m.TipTapEditor),
  { ssr: false, loading: () => <div className="h-48 bg-gray-50 rounded-lg animate-pulse" /> }
)

export default function EntryPage() {
  const { vaultId, entryId } = useParams<{ vaultId: string; entryId: string }>()
  const router = useRouter()
  const [entry, setEntry] = useState<EntryWithDetails | null>(null)
  const [isOwner, setIsOwner] = useState(false)
  const [editorMode, setEditorMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDelete, setShowDelete] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const [entryRes, { data: { user } }] = await Promise.all([
        fetch(`/api/vaults/${vaultId}/entries/${entryId}`),
        supabase.auth.getUser(),
      ])
      if (!entryRes.ok) {
        setError('Entry not found')
        setLoading(false)
        return
      }
      const data: EntryWithDetails = await entryRes.json()
      setEntry(data)

      // check ownership by loading vault
      const vaultRes = await fetch(`/api/vaults/${vaultId}`)
      if (vaultRes.ok) {
        const vault = await vaultRes.json()
        setIsOwner(user?.id === vault.owner_id)
      }
      setLoading(false)
    }
    load()
  }, [vaultId, entryId])

  async function handleSaveProperties(values: { property_definition_id: string; value: string | number | null }[]) {
    const res = await fetch(`/api/vaults/${vaultId}/entries/${entryId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ property_values: values }),
    })
    if (!res.ok) throw new Error('Failed to save properties')
  }

  async function handleSaveContent(content: TipTapDocument) {
    const res = await fetch(`/api/vaults/${vaultId}/entries/${entryId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })
    if (!res.ok) throw new Error('Failed to save content')
  }

  async function handleDelete() {
    try {
      const res = await fetch(`/api/vaults/${vaultId}/entries/${entryId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      router.push(`/vault/${vaultId}`)
    } catch {
      setError('Failed to delete entry')
      setShowDelete(false)
    }
  }

  async function handleAddRelationship(targetEntryId: string, label: string | null) {
    const res = await fetch(`/api/vaults/${vaultId}/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_entry_id: entryId, target_entry_id: targetEntryId, label }),
    })
    if (!res.ok) throw new Error((await res.json()).error ?? 'Failed to add relationship')
    const link = await res.json()
    // Reload entry to get updated related_entries
    const entryRes = await fetch(`/api/vaults/${vaultId}/entries/${entryId}`)
    if (entryRes.ok) {
      const updated: EntryWithDetails = await entryRes.json()
      setEntry(updated)
    } else {
      // Optimistically add minimal related entry
      const targetRes = await fetch(`/api/vaults/${vaultId}/entries/${targetEntryId}`)
      if (targetRes.ok) {
        const target = await targetRes.json()
        const newRelated: RelatedEntry = {
          id: targetEntryId,
          title: target.title,
          entry_type_id: target.entry_type_id,
          profile_image_url: target.profile_image_url,
          link_id: link.id,
          link_label: label,
        }
        setEntry(prev => prev ? { ...prev, related_entries: [...prev.related_entries, newRelated] } : prev)
      }
    }
  }

  async function handleRemoveRelationship(linkId: string) {
    const res = await fetch(`/api/vaults/${vaultId}/links/${linkId}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Failed to remove relationship')
    setEntry(prev => prev ? {
      ...prev,
      related_entries: prev.related_entries.filter(r => r.link_id !== linkId),
    } : prev)
  }

  if (loading) return <PageSkeleton />

  if (error || !entry) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error ?? 'Not found'}</p>
          <Link href={`/vault/${vaultId}`} className="text-indigo-600 hover:underline text-sm">
            Back to vault
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={`/vault/${vaultId}`} className="text-sm text-gray-500 hover:text-gray-700">
              ← Back
            </Link>
            <span className="text-gray-300">/</span>
            <h1 className="text-lg font-semibold text-gray-900 truncate max-w-xs">{entry.title}</h1>
          </div>
          {isOwner && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setEditorMode(prev => !prev)}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  editorMode
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {editorMode ? 'Reader mode' : 'Edit'}
              </button>
              <button
                onClick={() => setShowDelete(true)}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <EntryProfileImage
          entryId={entryId}
          vaultId={vaultId}
          imageUrl={entry.profile_image_url}
          editable={editorMode && isOwner}
          onUpdate={url => setEntry(prev => prev ? { ...prev, profile_image_url: url } : prev)}
        />

        {entry.property_values.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Properties</h2>
            <PropertyForm
              properties={entry.property_values}
              editable={editorMode && isOwner}
              onSave={handleSaveProperties}
            />
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700">Content</h2>
          </div>
          <TipTapEditor
            content={entry.content}
            editable={editorMode && isOwner}
            vaultId={vaultId}
            onSave={handleSaveContent}
          />
        </div>

        <RelatedEntries
          vaultId={vaultId}
          entryId={entryId}
          related={entry.related_entries}
          editable={editorMode && isOwner}
          onAddRelationship={handleAddRelationship}
          onRemoveRelationship={handleRemoveRelationship}
        />
      </main>

      <ConfirmDialog
        open={showDelete}
        title="Delete entry"
        message={`Are you sure you want to delete "${entry.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  )
}
