"use client"

import { useState } from "react"
import { Plus, Copy, Trash2, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { generateId } from "@/lib/utils"
import { toast } from "sonner"
import type { Asset } from "@/types"

const ASSET_SECTIONS: { type: Asset["asset_type"]; label: string }[] = [
  { type: "research",      label: "Research" },
  { type: "script",        label: "Script" },
  { type: "voiceover",     label: "Voiceover" },
  { type: "edited_video",  label: "Edited Video" },
  { type: "product_photo", label: "Product Photo" },
  { type: "product_video", label: "Product Video" },
  { type: "other",         label: "Other" },
]

interface AssetPanelProps {
  contentId: string
  assets: Asset[]
  onUpdate: () => void
}

interface AddFormState {
  type: Asset["asset_type"] | null
  url: string
  label: string
}

export function AssetPanel({ contentId, assets, onUpdate }: AssetPanelProps) {
  const { mockUser } = useMockUser()
  const [addForm, setAddForm] = useState<AddFormState>({ type: null, url: "", label: "" })

  const canDelete = (asset: Asset) => {
    if (mockUser.role === "lead" || mockUser.role === "admin") return true
    return asset.uploaded_by === mockUser.id
  }

  function handleAdd() {
    if (!addForm.type || !addForm.url.trim()) return
    const asset: Asset = {
      id: generateId("asset"),
      content_record_id: contentId,
      asset_type: addForm.type,
      url: addForm.url.trim(),
      label: addForm.label.trim() || null,
      uploaded_by: mockUser.id,
      created_at: new Date().toISOString(),
    }
    storage.saveAsset(contentId, asset)
    setAddForm({ type: null, url: "", label: "" })
    onUpdate()
    toast.success("Asset link added")
  }

  function handleDelete(assetId: string) {
    storage.deleteAsset(contentId, assetId)
    onUpdate()
    toast.success("Asset removed")
  }

  return (
    <div className="space-y-6">
      <h2 className="text-sm font-semibold text-foreground">Asset Links</h2>
      {ASSET_SECTIONS.map(({ type, label }) => {
        const sectionAssets = assets.filter((a) => a.asset_type === type)
        return (
          <div key={type} className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</h3>
              {mockUser.role !== "leadership" && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-xs text-muted-foreground px-2"
                  onClick={() => setAddForm({ type, url: "", label: "" })}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add link
                </Button>
              )}
            </div>

            {/* Inline add form */}
            {addForm.type === type && (
              <div className="flex gap-2 p-3 rounded-lg border border-border bg-muted/30">
                <div className="flex-1 space-y-2">
                  <Input
                    placeholder="URL"
                    value={addForm.url}
                    onChange={(e) => setAddForm((f) => ({ ...f, url: e.target.value }))}
                    className="h-8 text-xs"
                    data-testid="input-asset-url"
                  />
                  <Input
                    placeholder="Label (optional)"
                    value={addForm.label}
                    onChange={(e) => setAddForm((f) => ({ ...f, label: e.target.value }))}
                    className="h-8 text-xs"
                    data-testid="input-asset-label"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Button size="sm" className="h-8 text-xs" onClick={handleAdd} data-testid="button-add-asset">Add</Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs"
                    onClick={() => setAddForm({ type: null, url: "", label: "" })}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Asset list */}
            {sectionAssets.length === 0 && addForm.type !== type && (
              <p className="text-xs text-muted-foreground italic">No links yet.</p>
            )}
            {sectionAssets.map((asset) => (
              <div key={asset.id} className="flex items-center gap-2 group/asset p-2 rounded-lg hover:bg-muted/40">
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <a
                  href={asset.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-xs text-primary hover:underline truncate"
                >
                  {asset.label ?? asset.url}
                </a>
                <div className="flex gap-1 opacity-0 group-hover/asset:opacity-100 transition-opacity">
                  <button
                    onClick={() => { navigator.clipboard.writeText(asset.url); toast.success("Copied!") }}
                    className="p-1 rounded hover:bg-muted"
                  >
                    <Copy className="h-3 w-3 text-muted-foreground" />
                  </button>
                  {canDelete(asset) && (
                    <button
                      onClick={() => handleDelete(asset.id)}
                      className="p-1 rounded hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}
