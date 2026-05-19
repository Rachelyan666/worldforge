'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { EntryTypeTree } from '@/components/vault/EntryTypeTree'
import { PageSkeleton } from '@/components/ui/LoadingSkeleton'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import type { EntryType, PropertyDefinition, FieldType } from '@/types'

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'url', label: 'URL' },
]

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#6366f1', '#a855f7', '#ec4899', '#94a3b8']

export default function SettingsPage() {
  const { vaultId } = useParams<{ vaultId: string }>()
  const [types, setTypes] = useState<EntryType[]>([])
  const [selectedType, setSelectedType] = useState<EntryType | null>(null)
  const [properties, setProperties] = useState<PropertyDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null)

  // Create type form
  const [showCreateType, setShowCreateType] = useState(false)
  const [newTypeName, setNewTypeName] = useState('')
  const [newTypeParent, setNewTypeParent] = useState<string>('')
  const [newTypeColor, setNewTypeColor] = useState('#94a3b8')
  const [creatingType, setCreatingType] = useState(false)

  // Create property form
  const [showCreateProp, setShowCreateProp] = useState(false)
  const [newPropName, setNewPropName] = useState('')
  const [newPropType, setNewPropType] = useState<FieldType>('text')
  const [creatingProp, setCreatingProp] = useState(false)

  // Confirm delete
  const [deleteTypeId, setDeleteTypeId] = useState<string | null>(null)

  const [error, setError] = useState<string | null>(null)

  // Vault is_public toggle
  const [isPublic, setIsPublic] = useState(false)

  useEffect(() => {
    fetchTypes()
  }, [vaultId])

  useEffect(() => {
    if (selectedType) fetchProperties(selectedType.id)
    else setProperties([])
  }, [selectedType])

  async function fetchTypes() {
    try {
      const [typesRes, vaultRes] = await Promise.all([
        fetch(`/api/vaults/${vaultId}/entry-types`),
        fetch(`/api/vaults/${vaultId}`),
      ])
      const t = await typesRes.json()
      const v = await vaultRes.json()
      setTypes(Array.isArray(t) ? t : [])
      setIsPublic(v.is_public ?? false)
    } catch {
      setError('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  async function fetchProperties(typeId: string) {
    try {
      const res = await fetch(`/api/vaults/${vaultId}/entry-types/${typeId}/properties`)
      const data = await res.json()
      setProperties(Array.isArray(data) ? data : [])
    } catch {
      setProperties([])
    }
  }

  function handleTypeSelect(typeId: string | null) {
    setSelectedTypeId(typeId)
    const t = typeId ? types.find(x => x.id === typeId) ?? null : null
    setSelectedType(t)
  }

  async function handleCreateType(e: React.FormEvent) {
    e.preventDefault()
    if (!newTypeName.trim()) return
    setCreatingType(true)
    setError(null)
    try {
      const res = await fetch(`/api/vaults/${vaultId}/entry-types`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTypeName.trim(),
          parent_id: newTypeParent || null,
          color: newTypeColor,
        }),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      const created: EntryType = await res.json()
      setTypes(prev => [...prev, created])
      setNewTypeName('')
      setNewTypeParent('')
      setNewTypeColor('#94a3b8')
      setShowCreateType(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create type')
    } finally {
      setCreatingType(false)
    }
  }

  async function handleDeleteType(id: string) {
    try {
      const res = await fetch(`/api/vaults/${vaultId}/entry-types/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error((await res.json()).error)
      setTypes(prev => prev.filter(t => t.id !== id))
      if (selectedType?.id === id) {
        setSelectedType(null)
        setSelectedTypeId(null)
        setProperties([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete type')
    } finally {
      setDeleteTypeId(null)
    }
  }

  async function handleCreateProp(e: React.FormEvent) {
    e.preventDefault()
    if (!newPropName.trim() || !selectedType) return
    setCreatingProp(true)
    setError(null)
    try {
      const res = await fetch(`/api/vaults/${vaultId}/entry-types/${selectedType.id}/properties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPropName.trim(),
          field_type: newPropType,
          sort_order: properties.length,
        }),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      const created: PropertyDefinition = await res.json()
      setProperties(prev => [...prev, created])
      setNewPropName('')
      setNewPropType('text')
      setShowCreateProp(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create property')
    } finally {
      setCreatingProp(false)
    }
  }

  async function handleDeleteProp(propId: string) {
    if (!selectedType) return
    try {
      const res = await fetch(
        `/api/vaults/${vaultId}/entry-types/${selectedType.id}/properties/${propId}`,
        { method: 'DELETE' }
      )
      if (!res.ok) throw new Error((await res.json()).error)
      setProperties(prev => prev.filter(p => p.id !== propId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete property')
    }
  }

  async function handleTogglePublic() {
    try {
      const res = await fetch(`/api/vaults/${vaultId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_public: !isPublic }),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      setIsPublic(prev => !prev)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update visibility')
    }
  }

  if (loading) return <PageSkeleton />

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <Link href={`/vault/${vaultId}`} className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
            ← Back to vault
          </Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-lg font-semibold text-gray-900">Settings</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: Type tree + create */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-700">Entry Types</h2>
              <button
                onClick={() => setShowCreateType(true)}
                className="text-xs text-indigo-600 hover:underline"
              >
                + Add
              </button>
            </div>

            <EntryTypeTree
              types={types}
              selectedTypeId={selectedTypeId}
              onSelect={handleTypeSelect}
            />

            {showCreateType && (
              <form onSubmit={handleCreateType} className="mt-4 space-y-3 border-t border-gray-100 pt-4">
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Type name"
                  value={newTypeName}
                  onChange={e => setNewTypeName(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <select
                  value={newTypeParent}
                  onChange={e => setNewTypeParent(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">No parent</option>
                  {types.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <div className="flex gap-1.5 flex-wrap">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewTypeColor(c)}
                      className={`w-5 h-5 rounded-full border-2 transition-transform ${newTypeColor === c ? 'border-gray-800 scale-125' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateType(false)}
                    className="flex-1 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingType}
                    className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs rounded-lg"
                  >
                    {creatingType ? 'Saving…' : 'Save'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right: Properties + vault settings */}
        <div className="md:col-span-2 space-y-6">
          {selectedType ? (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedType.color ?? '#94a3b8' }} />
                  {selectedType.name}
                </h2>
                <button
                  onClick={() => setDeleteTypeId(selectedType.id)}
                  className="text-xs text-red-500 hover:text-red-700 transition-colors"
                >
                  Delete type
                </button>
              </div>

              <h3 className="text-sm font-medium text-gray-700 mb-3">Custom Fields</h3>

              {properties.length === 0 && (
                <p className="text-sm text-gray-400 mb-3">No fields yet.</p>
              )}

              <ul className="space-y-2 mb-4">
                {properties.map(prop => (
                  <li key={prop.id} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                    <span className="text-sm text-gray-800">{prop.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">{prop.field_type}</span>
                      <button
                        onClick={() => handleDeleteProp(prop.id)}
                        className="text-xs text-red-400 hover:text-red-600"
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {showCreateProp ? (
                <form onSubmit={handleCreateProp} className="flex gap-2 items-end">
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Field name"
                    value={newPropName}
                    onChange={e => setNewPropName(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <select
                    value={newPropType}
                    onChange={e => setNewPropType(e.target.value as FieldType)}
                    className="px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {FIELD_TYPES.map(ft => (
                      <option key={ft.value} value={ft.value}>{ft.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowCreateProp(false)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingProp}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm rounded-lg"
                  >
                    {creatingProp ? '…' : 'Add'}
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setShowCreateProp(true)}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  + Add field
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-center h-40">
              <p className="text-sm text-gray-400">Select a type from the left to manage its fields</p>
            </div>
          )}

          {/* Vault visibility */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Visibility</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-700">Public vault</p>
                <p className="text-xs text-gray-400 mt-0.5">Anyone can view this vault without logging in</p>
              </div>
              <button
                onClick={handleTogglePublic}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isPublic ? 'bg-indigo-600' : 'bg-gray-200'}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isPublic ? 'translate-x-6' : 'translate-x-1'}`}
                />
              </button>
            </div>
            {isPublic && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  readOnly
                  value={typeof window !== 'undefined' ? `${window.location.origin}/vault/${vaultId}` : ''}
                  className="flex-1 px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600"
                />
                <button
                  onClick={() => navigator.clipboard.writeText(`${window.location.origin}/vault/${vaultId}`)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-600 hover:bg-gray-50"
                >
                  Copy
                </button>
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}
        </div>
      </main>

      <ConfirmDialog
        open={deleteTypeId !== null}
        title="Delete entry type"
        message="This will also remove any child types from this parent. Entries using this type will keep their data. This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => deleteTypeId && handleDeleteType(deleteTypeId)}
        onCancel={() => setDeleteTypeId(null)}
      />
    </div>
  )
}
