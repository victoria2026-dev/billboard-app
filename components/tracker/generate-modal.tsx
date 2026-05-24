"use client"

import { useState } from "react"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import storage from "@/lib/storage"
import { generateId } from "@/lib/utils"
import { toast } from "sonner"
import { useMockUser } from "@/context/mock-user-context"
import type { ContentAsset, ContentType, Channel } from "@/types"
import { CONTENT_TYPE_LABELS, CHANNEL_LABELS } from "./labels"

interface Suggestion {
  key: string
  content_type: ContentType
  channel: Channel
  label: string
}

const SUGGESTIONS: Suggestion[] = [
  { key: "lfv-yt",    content_type: "long_form_video",   channel: "youtube",       label: "Long Form Video — YouTube" },
  { key: "blog",      content_type: "website_blog_post",  channel: "website_blog",  label: "Website Blog Post" },
  { key: "li-post",   content_type: "linkedin_post",      channel: "linkedin",      label: "LinkedIn Post" },
  { key: "sfv-tt",    content_type: "short_form_video",   channel: "tiktok",        label: "Short Form Video — TikTok" },
  { key: "sfv-ig",    content_type: "short_form_video",   channel: "instagram",     label: "Short Form Video — Instagram" },
  { key: "sfv-yts",   content_type: "short_form_video",   channel: "youtube_shorts",label: "Short Form Video — YouTube Shorts" },
  { key: "twitter",   content_type: "linkedin_post",      channel: "twitter",       label: "Twitter / X Post or Thread" },
]

interface GenerateModalProps {
  open: boolean
  onClose: () => void
  bigIdeaId: string
  bigIdeaTitle: string
  onSaved: () => void
}

export function GenerateModal({ open, onClose, bigIdeaId, bigIdeaTitle, onSaved }: GenerateModalProps) {
  const { mockUser } = useMockUser()
  const [selected, setSelected] = useState<Set<string>>(new Set(["lfv-yt", "blog", "li-post", "sfv-tt", "sfv-ig", "sfv-yts"]))

  function toggle(key: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function handleCreate() {
    const now = new Date().toISOString()
    const suggestions = SUGGESTIONS.filter((s) => selected.has(s.key))

    // Check which combos already exist
    const existingAssets = storage.getContentAssets(bigIdeaId)

    let created = 0
    for (const s of suggestions) {
      const alreadyExists = existingAssets.some(
        (a) => a.content_type === s.content_type && a.channel === s.channel
      )
      if (alreadyExists) continue

      const asset: ContentAsset = {
        id:            generateId("asset"),
        big_idea_id:   bigIdeaId,
        content_title: `${bigIdeaTitle} — ${CONTENT_TYPE_LABELS[s.content_type]}`,
        content_type:  s.content_type,
        channel:       s.channel,
        derived_from:  null,
        status:        "backlog",
        priority:      "medium",
        current_stage: null,
        current_owner: null,
        due_date:      null,
        publish_date:  null,
        cta:           null,
        published_url: null,
        notes:         `Auto-generated repurposed asset from "${bigIdeaTitle}"`,
        created_by:    mockUser.id,
        created_at:    now,
        updated_at:    now,
        deleted:       false,
      }
      storage.saveContentAsset(asset)
      created++
    }

    if (created === 0) {
      toast.info("All selected asset types already exist for this Big Idea")
    } else {
      toast.success(`Created ${created} content asset${created > 1 ? "s" : ""}`)
    }
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Generate Repurposed Assets</DialogTitle>
          <DialogDescription>
            Select which content formats to create as child assets under this Big Idea. Assets will be created with &quot;Backlog&quot; status — no AI integration yet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          {SUGGESTIONS.map((s) => (
            <label
              key={s.key}
              className={cn(
                "flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors",
                selected.has(s.key)
                  ? "border-primary/50 bg-primary/5"
                  : "border-border hover:bg-muted/50"
              )}
            >
              <Checkbox
                checked={selected.has(s.key)}
                onCheckedChange={() => toggle(s.key)}
              />
              <div>
                <p className="text-sm font-medium text-foreground">{s.label}</p>
                <p className="text-xs text-muted-foreground">{CHANNEL_LABELS[s.channel]}</p>
              </div>
            </label>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleCreate} disabled={selected.size === 0}>
            Create {selected.size} Asset{selected.size !== 1 ? "s" : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
