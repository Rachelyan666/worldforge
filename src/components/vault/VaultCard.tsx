import Link from 'next/link'
import Image from 'next/image'
import type { Vault } from '@/types'

interface VaultCardProps {
  vault: Vault
}

export function VaultCard({ vault }: VaultCardProps) {
  return (
    <Link
      href={`/vault/${vault.id}`}
      className="group block rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all overflow-hidden bg-white"
    >
      <div className="relative h-32 bg-gradient-to-br from-indigo-50 to-purple-50">
        {vault.cover_image_url && (
          <Image
            src={vault.cover_image_url}
            alt={vault.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        )}
        {vault.is_public && (
          <span className="absolute top-2 right-2 text-xs bg-white/90 text-gray-600 px-2 py-0.5 rounded-full border border-gray-200">
            Public
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors truncate">
          {vault.name}
        </h3>
        {vault.description && (
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{vault.description}</p>
        )}
      </div>
    </Link>
  )
}
