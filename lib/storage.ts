"use client"

import type { BigIdea, ContentAsset, ContentTask, User } from "@/types"
import { SEED_BIG_IDEAS, SEED_CONTENT_ASSETS, SEED_CONTENT_TASKS, buildSeedUsers } from "./seed"

// Bump this string whenever seed data changes to auto-reseed stale localStorage.
const SEED_VERSION = "v6-parent-child"

const KEYS = {
  BIG_IDEAS:      "billboard:big_ideas",
  CONTENT_ASSETS: "billboard:content_assets",
  CONTENT_TASKS:  "billboard:content_tasks",
  USERS:          "billboard:users",
  ACTIVE_USER:    "billboard:active-user",
  SEED_VERSION:   "billboard:seed_version",
} as const

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(value))
}

const storage = {
  // ── Big Ideas ─────────────────────────────────────────────────────────────
  getBigIdeas(): BigIdea[] {
    const map = read<Record<string, BigIdea>>(KEYS.BIG_IDEAS)
    return map ? Object.values(map) : []
  },
  getBigIdea(id: string): BigIdea | null {
    const map = read<Record<string, BigIdea>>(KEYS.BIG_IDEAS)
    return map?.[id] ?? null
  },
  saveBigIdea(idea: BigIdea): void {
    const map = read<Record<string, BigIdea>>(KEYS.BIG_IDEAS) ?? {}
    map[idea.id] = idea
    write(KEYS.BIG_IDEAS, map)
  },
  deleteBigIdea(id: string): void {
    const map = read<Record<string, BigIdea>>(KEYS.BIG_IDEAS) ?? {}
    if (map[id]) {
      map[id] = { ...map[id], deleted: true, updated_at: new Date().toISOString() }
      write(KEYS.BIG_IDEAS, map)
    }
  },

  // ── Content Assets ────────────────────────────────────────────────────────
  getContentAssets(bigIdeaId?: string): ContentAsset[] {
    const map = read<Record<string, ContentAsset>>(KEYS.CONTENT_ASSETS)
    const all = map ? Object.values(map) : []
    if (bigIdeaId) return all.filter((a) => a.big_idea_id === bigIdeaId && !a.deleted)
    return all
  },
  getContentAsset(id: string): ContentAsset | null {
    const map = read<Record<string, ContentAsset>>(KEYS.CONTENT_ASSETS)
    return map?.[id] ?? null
  },
  saveContentAsset(asset: ContentAsset): void {
    const map = read<Record<string, ContentAsset>>(KEYS.CONTENT_ASSETS) ?? {}
    map[asset.id] = asset
    write(KEYS.CONTENT_ASSETS, map)
  },
  deleteContentAsset(id: string): void {
    const map = read<Record<string, ContentAsset>>(KEYS.CONTENT_ASSETS) ?? {}
    if (map[id]) {
      map[id] = { ...map[id], deleted: true, updated_at: new Date().toISOString() }
      write(KEYS.CONTENT_ASSETS, map)
    }
  },

  // ── Content Tasks ─────────────────────────────────────────────────────────
  getContentTasks(assetId?: string): ContentTask[] {
    const map = read<Record<string, ContentTask>>(KEYS.CONTENT_TASKS)
    const all = map ? Object.values(map) : []
    if (assetId) return all.filter((t) => t.asset_id === assetId)
    return all
  },
  getContentTask(id: string): ContentTask | null {
    const map = read<Record<string, ContentTask>>(KEYS.CONTENT_TASKS)
    return map?.[id] ?? null
  },
  saveContentTask(task: ContentTask): void {
    const map = read<Record<string, ContentTask>>(KEYS.CONTENT_TASKS) ?? {}
    map[task.id] = task
    write(KEYS.CONTENT_TASKS, map)
  },
  deleteContentTask(id: string): void {
    const map = read<Record<string, ContentTask>>(KEYS.CONTENT_TASKS) ?? {}
    if (map[id]) {
      delete map[id]
      write(KEYS.CONTENT_TASKS, map)
    }
  },

  // ── Users ─────────────────────────────────────────────────────────────────
  getUsers(): User[] {
    const map = read<Record<string, User>>(KEYS.USERS)
    return map ? Object.values(map) : []
  },
  getUser(id: string): User | null {
    const map = read<Record<string, User>>(KEYS.USERS)
    return map?.[id] ?? null
  },
  saveUser(user: User): void {
    const map = read<Record<string, User>>(KEYS.USERS) ?? {}
    map[user.id] = user
    write(KEYS.USERS, map)
  },

  // ── Seed ──────────────────────────────────────────────────────────────────
  needsSeed(): boolean {
    if (typeof window === "undefined") return false
    const map = read<Record<string, BigIdea>>(KEYS.BIG_IDEAS)
    const storedVersion = localStorage.getItem(KEYS.SEED_VERSION)
    return !map || Object.keys(map).length === 0 || storedVersion !== SEED_VERSION
  },
  seed(force: boolean = false): void {
    if (!force && !this.needsSeed()) return

    const usersMap: Record<string, User> = {}
    for (const u of buildSeedUsers()) usersMap[u.id] = u
    write(KEYS.USERS, usersMap)

    const ideasMap: Record<string, BigIdea> = {}
    for (const i of SEED_BIG_IDEAS) ideasMap[i.id] = i
    write(KEYS.BIG_IDEAS, ideasMap)

    const assetsMap: Record<string, ContentAsset> = {}
    for (const a of SEED_CONTENT_ASSETS) assetsMap[a.id] = a
    write(KEYS.CONTENT_ASSETS, assetsMap)

    const tasksMap: Record<string, ContentTask> = {}
    for (const t of SEED_CONTENT_TASKS) tasksMap[t.id] = t
    write(KEYS.CONTENT_TASKS, tasksMap)

    if (typeof window !== "undefined") localStorage.setItem(KEYS.SEED_VERSION, SEED_VERSION)
  },
}

export default storage
