import Link from 'next/link'
import Image from 'next/image'
import type { EntryListItem } from '@/types'

interface EntryCardProps {
  entry: EntryListItem
  typeColor: string
}

export function EntryCard({ entry, typeColor }: EntryCardProps) {
  return (
    <Link
      href={`/vault/${entry.vault_id}/entries/${entry.id}`}
      className="group block rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all overflow-hidden bg-white"
    >
      <div className="relative h-28 bg-gradient-to-br from-gray-50 to-gray-100">
        {entry.profile_image_url ? (
          <Image
            src={entry.profile_image_url}
            alt={entry.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl text-gray-300">📄</span>
          </div>
        )}
      </div>
      <div className="p-3">
        <div className="flex items-center gap-1.5 mb-1">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ backgroundColor: typeColor }}
          />
        </div>
        <h3 className="font-medium text-sm text-gray-900 group-hover:text-indigo-700 transition-colors truncate">
          {entry.title}
        </h3>
      </div>
    </Link>
  )
}
