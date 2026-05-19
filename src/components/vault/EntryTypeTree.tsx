import type { EntryType } from '@/types'

interface EntryTypeTreeProps {
  types: EntryType[]
  selectedTypeId: string | null
  onSelect: (typeId: string | null) => void
}

interface TreeNodeProps {
  type: EntryType
  allTypes: EntryType[]
  selectedTypeId: string | null
  onSelect: (typeId: string | null) => void
  depth: number
}

function TreeNode({ type, allTypes, selectedTypeId, onSelect, depth }: TreeNodeProps) {
  const children = allTypes.filter(t => t.parent_id === type.id)
  const isSelected = selectedTypeId === type.id

  return (
    <li>
      <button
        onClick={() => onSelect(isSelected ? null : type.id)}
        className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors ${
          isSelected
            ? 'bg-indigo-50 text-indigo-700 font-medium'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
        style={{ paddingLeft: `${(depth * 12) + 8}px` }}
      >
        <span
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: type.color ?? '#94a3b8' }}
        />
        {type.name}
      </button>
      {children.length > 0 && (
        <ul>
          {children.map(child => (
            <TreeNode
              key={child.id}
              type={child}
              allTypes={allTypes}
              selectedTypeId={selectedTypeId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

export function EntryTypeTree({ types, selectedTypeId, onSelect }: EntryTypeTreeProps) {
  const roots = types.filter(t => t.parent_id === null)

  if (types.length === 0) {
    return (
      <p className="text-xs text-gray-400 px-2 py-2">No categories yet</p>
    )
  }

  return (
    <ul className="space-y-0.5">
      {roots.map(type => (
        <TreeNode
          key={type.id}
          type={type}
          allTypes={types}
          selectedTypeId={selectedTypeId}
          onSelect={onSelect}
          depth={0}
        />
      ))}
    </ul>
  )
}
