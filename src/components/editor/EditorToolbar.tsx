import type { Editor } from '@tiptap/react'

interface EditorToolbarProps {
  editor: Editor | null
}

interface ToolButton {
  label: string
  action: (e: Editor) => void
  isActive?: (e: Editor) => boolean
}

const tools: ToolButton[] = [
  { label: 'H1', action: e => e.chain().focus().toggleHeading({ level: 1 }).run(), isActive: e => e.isActive('heading', { level: 1 }) },
  { label: 'H2', action: e => e.chain().focus().toggleHeading({ level: 2 }).run(), isActive: e => e.isActive('heading', { level: 2 }) },
  { label: 'B', action: e => e.chain().focus().toggleBold().run(), isActive: e => e.isActive('bold') },
  { label: 'I', action: e => e.chain().focus().toggleItalic().run(), isActive: e => e.isActive('italic') },
  { label: '• List', action: e => e.chain().focus().toggleBulletList().run(), isActive: e => e.isActive('bulletList') },
  { label: '1. List', action: e => e.chain().focus().toggleOrderedList().run(), isActive: e => e.isActive('orderedList') },
  { label: '—', action: e => e.chain().focus().setHorizontalRule().run() },
]

export function EditorToolbar({ editor }: EditorToolbarProps) {
  if (!editor) return null

  return (
    <div className="flex flex-wrap gap-1 p-2 border-b border-gray-200 bg-gray-50 rounded-t-lg">
      {tools.map(tool => (
        <button
          key={tool.label}
          type="button"
          onClick={() => tool.action(editor)}
          className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
            tool.isActive?.(editor)
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          {tool.label}
        </button>
      ))}
    </div>
  )
}
