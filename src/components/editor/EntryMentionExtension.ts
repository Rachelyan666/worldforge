import { Mention } from '@tiptap/extension-mention'

interface EntrySearchResult {
  id: string
  title: string
}

let activePopup: HTMLDivElement | null = null

function removePopup() {
  activePopup?.remove()
  activePopup = null
}

export function createEntryMentionExtension(vaultId: string) {
  return Mention.configure({
    HTMLAttributes: {
      class: 'entry-mention text-indigo-600 underline cursor-pointer',
    },
    renderHTML({ node }) {
      return [
        'a',
        {
          href: `/vault/${vaultId}/entries/${node.attrs.id}`,
          class: 'entry-mention text-indigo-600 underline cursor-pointer',
          'data-entry-id': node.attrs.id,
        },
        `[[${node.attrs.label ?? 'Deleted Entry'}]]`,
      ]
    },
    suggestion: {
      char: '[[',
      allowSpaces: true,
      items: async ({ query }: { query: string }) => {
        if (!query.trim()) return []
        try {
          const res = await fetch(`/api/vaults/${vaultId}/entries/search?q=${encodeURIComponent(query)}`)
          if (!res.ok) return []
          return res.json()
        } catch {
          return []
        }
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      render: () => ({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onStart(props: any) {
          removePopup()
          const popup = document.createElement('div')
          popup.className = 'fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg min-w-48 max-h-48 overflow-y-auto text-sm'
          const rect: DOMRect | null = props.clientRect?.()
          if (rect) {
            popup.style.top = `${rect.bottom + 4}px`
            popup.style.left = `${rect.left}px`
          }
          updatePopupContent(popup, props.items, props.command)
          document.body.appendChild(popup)
          activePopup = popup
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onUpdate(props: any) {
          if (!activePopup) return
          const rect: DOMRect | null = props.clientRect?.()
          if (rect) {
            activePopup.style.top = `${rect.bottom + 4}px`
            activePopup.style.left = `${rect.left}px`
          }
          updatePopupContent(activePopup, props.items, props.command)
        },
        onExit() {
          removePopup()
        },
        onKeyDown({ event }: { event: KeyboardEvent }) {
          if (event.key === 'Escape') { removePopup(); return true }
          return false
        },
      }),
    },
  })
}

function updatePopupContent(
  popup: HTMLDivElement,
  items: EntrySearchResult[],
  command: (attrs: { id: string; label: string }) => void
) {
  popup.innerHTML = ''
  if (items.length === 0) {
    popup.innerHTML = '<div class="px-3 py-2 text-gray-400">No entries found</div>'
    return
  }
  items.forEach(item => {
    const btn = document.createElement('button')
    btn.className = 'w-full text-left px-3 py-2 hover:bg-indigo-50 text-gray-800 transition-colors'
    btn.textContent = item.title
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault()
      command({ id: item.id, label: item.title })
      removePopup()
    })
    popup.appendChild(btn)
  })
}
