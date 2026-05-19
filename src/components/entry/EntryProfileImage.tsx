'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'

interface EntryProfileImageProps {
  entryId: string
  vaultId: string
  imageUrl: string | null
  editable: boolean
  onUpdate: (url: string) => void
}

export function EntryProfileImage({ entryId, vaultId, imageUrl, editable, onUpdate }: EntryProfileImageProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB')
      return
    }
    setUploading(true)
    setError(null)
    try {
      const supabase = createClient()
      const ext = file.name.split('.').pop()
      const path = `${entryId}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('entry-images')
        .upload(path, file, { upsert: true })
      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('entry-images').getPublicUrl(path)
      const publicUrl = data.publicUrl

      const res = await fetch(`/api/vaults/${vaultId}/entries/${entryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile_image_url: publicUrl }),
      })
      if (!res.ok) throw new Error('Failed to save image URL')
      onUpdate(publicUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="relative w-full h-56 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl overflow-hidden group">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt="Profile image"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 600px"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-gray-300 text-5xl">
          🖼
        </div>
      )}

      {editable && (
        <>
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
          >
            <span className="bg-white text-gray-800 text-sm font-medium px-4 py-2 rounded-lg shadow">
              {uploading ? 'Uploading…' : 'Change image'}
            </span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
        </>
      )}

      {error && (
        <div className="absolute bottom-2 left-2 right-2 bg-red-50 border border-red-200 text-red-600 text-xs px-3 py-1.5 rounded-lg">
          {error}
        </div>
      )}
    </div>
  )
}
