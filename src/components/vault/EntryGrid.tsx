import type { EntryListItem, EntryType } from '@/types'
import { EntryCard } from '@/components/entry/EntryCard'
import { EmptyState } from '@/components/ui/EmptyState'

interface EntryGridProps {
  entries: EntryListItem[]
  entryTypes: EntryType[]
  selectedTypeId: string | null
}

export function EntryGrid({ entries, entryTypes, selectedTypeId }: EntryGridProps) {
  const typeColorMap = Object.fromEntries(entryTypes.map(t => [t.id, t.color ?? '#94a3b8']))

  const filtered = selectedTypeId
    ? entries.filter(e => e.entry_type_id === selectedTypeId)
    : entries

  if (filtered.length === 0) {
    return (
      <EmptyState
        icon="📝"
        heading={selectedTypeId ? 'No entries of this type yet' : 'No entries yet'}
        description="Create your first entry to start building your world."
      />
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {filtered.map(entry => (
        <EntryCard
          key={entry.id}
          entry={entry}
          typeColor={typeColorMap[entry.entry_type_id ?? ''] ?? '#94a3b8'}
        />
      ))}
    </div>
  )
}
