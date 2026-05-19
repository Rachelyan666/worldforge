'use client'

import { useEffect, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { EditorToolbar } from './EditorToolbar'
import { createEntryMentionExtension } from './EntryMentionExtension'
import type { TipTapDocument } from '@/types'

interface TipTapEditorProps {
  content: TipTapDocument | null
  editable: boolean
  vaultId?: string
  onSave?: (content: TipTapDocument) => Promise<void>
}

export function TipTapEditor({ content, editable, vaultId, onSave }: TipTapEditorProps) {
  const [saved, setSaved] = useState(false)
  const extensions = [
    StarterKit,
    ...(vaultId ? [createEntryMentionExtension(vaultId)] : []),
  ]

  const editor = useEditor({
    extensions,
    content: content ?? undefined,
    editable,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none p-4 min-h-[200px] focus:outline-none',
      },
    },
  })

  useEffect(() => {
    if (editor && editor.isEditable !== editable) {
      editor.setEditable(editable)
    }
  }, [editor, editable])

  async function handleSave() {
    if (!editor || !onSave) return
    await onSave(editor.getJSON() as TipTapDocument)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {editable && <EditorToolbar editor={editor} />}
      <EditorContent editor={editor} />
      {editable && onSave && (
        <div className="p-2 border-t border-gray-100 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              saved
                ? 'bg-green-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {saved ? 'Saved!' : 'Save content'}
          </button>
        </div>
      )}
    </div>
  )
}
