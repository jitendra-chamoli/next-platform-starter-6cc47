"use client"

import { useCallback, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { X, GripVertical } from "lucide-react"

type PhotoItem = { file: File; url: string; id: string }

export function PhotoUploader({
  onChange,
  max = 8,
}: {
  onChange?: (files: File[]) => void
  max?: number
}) {
  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const dragSrcIndex = useRef<number | null>(null)

  const emit = (list: PhotoItem[]) => {
    onChange?.(list.map((p) => p.file))
  }

  const onFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return
      const okTypes = ["image/jpeg", "image/png", "image/webp"]
      const next: PhotoItem[] = []
      for (let i = 0; i < files.length; i++) {
        const f = files[i]
        if (!okTypes.includes(f.type)) continue
        next.push({ file: f, url: URL.createObjectURL(f), id: `${f.name}-${i}-${Date.now()}` })
      }
      setPhotos((prev) => {
        const merged = [...prev, ...next].slice(0, max)
        emit(merged)
        return merged
      })
    },
    [max],
  )

  const removeAt = (index: number) => {
    setPhotos((prev) => {
      const copy = [...prev]
      copy.splice(index, 1)
      emit(copy)
      return copy
    })
  }

  const onDragStart = (index: number) => {
    dragSrcIndex.current = index
  }

  const onDrop = (index: number) => {
    const from = dragSrcIndex.current
    dragSrcIndex.current = null
    if (from === null || from === index) return
    setPhotos((prev) => {
      const copy = [...prev]
      const [moved] = copy.splice(from, 1)
      copy.splice(index, 0, moved)
      emit(copy)
      return copy
    })
  }

  return (
    <div className="space-y-2">
      <Label>Property Photos</Label>
      <div className="text-xs text-muted-foreground">
        Accepts JPG, PNG, WEBP. Up to {max} images. Minimum 3 required.
      </div>
      <label className="inline-flex">
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => onFiles(e.target.files)}
        />
        <Button type="button" variant="outline" className="bg-transparent">
          Upload Photos
        </Button>
      </label>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {photos.map((p, idx) => (
          <div
            key={p.id}
            draggable
            onDragStart={() => onDragStart(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => onDrop(idx)}
            className="relative border border-border rounded-lg overflow-hidden group bg-card"
          >
            <img src={p.url || "/placeholder.svg"} alt={`Photo ${idx + 1}`} className="w-full h-28 object-cover" />
            <div className="absolute top-1 left-1 flex items-center gap-1">
              <GripVertical className="w-4 h-4 text-muted-foreground" />
              <Badge variant="outline" className="bg-background/70">
                #{idx + 1}
              </Badge>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute top-1 right-1 h-7 w-7 bg-background/80 hover:bg-background"
              onClick={() => removeAt(idx)}
              aria-label={`Remove photo ${idx + 1}`}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
