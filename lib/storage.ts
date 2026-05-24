"use client"

import type { ContentRecord, Asset, User } from "@/types"
import { SEED_RECORDS, SEED_ASSETS, buildSeedUsers } from "./seed"

// Bump this string whenever seed data changes to auto-reseed stale localStorage.
const SEED_VERSION = "v5-stage-assignees"

const KEYS = {
  CONTENT_RECORDS: "billboard:content_records",
  ASSETS: "billboard:assets",
  USERS: "billboard:users",
  ACTIVE_USER: "billboard:active-user",
  SEED_VERSION: "billboard:seed_version",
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
  // ── Content Records ───────────────────────────────────────────────────────
  getRecords(): ContentRecord[] {
    const map = read<Record<string, ContentRecord>>(KEYS.CONTENT_RECORDS)
    return map ? Object.values(map) : []
  },

  getRecord(id: string): ContentRecord | null {
    const map = read<Record<string, ContentRecord>>(KEYS.CONTENT_RECORDS)
    return map?.[id] ?? null
  },

  saveRecord(record: ContentRecord): void {
    const map = read<Record<string, ContentRecord>>(KEYS.CONTENT_RECORDS) ?? {}
    map[record.id] = record
    write(KEYS.CONTENT_RECORDS, map)
  },

  deleteRecord(id: string): void {
    const map = read<Record<string, ContentRecord>>(KEYS.CONTENT_RECORDS) ?? {}
    if (map[id]) {
      map[id] = { ...map[id], deleted: true, updated_at: new Date().toISOString() }
      write(KEYS.CONTENT_RECORDS, map)
    }
  },

  // ── Assets ────────────────────────────────────────────────────────────────
  getAssets(contentId: string): Asset[] {
    const map = read<Record<string, Asset[]>>(KEYS.ASSETS) ?? {}
    return map[contentId] ?? []
  },

  saveAsset(contentId: string, asset: Asset): void {
    const map = read<Record<string, Asset[]>>(KEYS.ASSETS) ?? {}
    if (!map[contentId]) map[contentId] = []
    const existing = map[contentId].findIndex((a) => a.id === asset.id)
    if (existing >= 0) {
      map[contentId][existing] = asset
    } else {
      map[contentId].push(asset)
    }
    write(KEYS.ASSETS, map)
  },

  deleteAsset(contentId: string, assetId: string): void {
    const map = read<Record<string, Asset[]>>(KEYS.ASSETS) ?? {}
    if (map[contentId]) {
      map[contentId] = map[contentId].filter((a) => a.id !== assetId)
      write(KEYS.ASSETS, map)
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
    const map = read<Record<string, ContentRecord>>(KEYS.CONTENT_RECORDS)
    const storedVersion = localStorage.getItem(KEYS.SEED_VERSION)
    return !map || Object.keys(map).length === 0 || storedVersion !== SEED_VERSION
  },

  seed(force: boolean = false): void {
    if (!force && !this.needsSeed()) return

    // Users
    const usersMap: Record<string, User> = {}
    for (const u of buildSeedUsers()) usersMap[u.id] = u
    write(KEYS.USERS, usersMap)

    // Records
    const recordsMap: Record<string, ContentRecord> = {}
    for (const r of SEED_RECORDS) recordsMap[r.id] = r
    write(KEYS.CONTENT_RECORDS, recordsMap)

    // Assets
    write(KEYS.ASSETS, SEED_ASSETS)

    // Mark version so stale data auto-reseeds on next change
    if (typeof window !== "undefined") localStorage.setItem(KEYS.SEED_VERSION, SEED_VERSION)
  },
}

export default storage
