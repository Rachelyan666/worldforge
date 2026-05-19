'use client'

import { useState } from 'react'
import type { PropertyValueWithDefinition } from '@/types'

interface PropertyFormProps {
  properties: PropertyValueWithDefinition[]
  editable: boolean
  onSave: (values: { property_definition_id: string; value: string | number | null }[]) => Promise<void>
}

export function PropertyForm({ properties, editable, onSave }: PropertyFormProps) {
  const [values, setValues] = useState<Record<string, string | number | null>>(
    Object.fromEntries(properties.map(p => [p.property_definition_id, p.value]))
  )
  const [saving, setSaving] = useState(false)

  if (properties.length === 0) return null

  function handleChange(id: string, raw: string, fieldType: string) {
    if (fieldType === 'number') {
      setValues(prev => ({ ...prev, [id]: raw === '' ? null : Number(raw) }))
    } else {
      setValues(prev => ({ ...prev, [id]: raw || null }))
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      await onSave(
        properties.map(p => ({ property_definition_id: p.property_definition_id, value: values[p.property_definition_id] ?? null }))
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3">
      {properties.map(prop => (
        <div key={prop.property_definition_id} className="flex items-center gap-3">
          <span className="w-28 text-xs font-medium text-gray-500 flex-shrink-0">{prop.name}</span>
          {editable ? (
            <input
              type={prop.field_type === 'number' ? 'number' : prop.field_type === 'date' ? 'date' : prop.field_type === 'url' ? 'url' : 'text'}
              value={values[prop.property_definition_id] ?? ''}
              onChange={e => handleChange(prop.property_definition_id, e.target.value, prop.field_type)}
              className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          ) : (
            <span className="flex-1 text-sm text-gray-700">
              {prop.value ?? <span className="text-gray-400">—</span>}
            </span>
          )}
        </div>
      ))}
      {editable && (
        <button
          onClick={handleSave}
          disabled={saving}
          className="mt-1 text-xs text-indigo-600 hover:underline disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save properties'}
        </button>
      )}
    </div>
  )
}
