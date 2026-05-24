import type { User } from "@/types"

export const MOCK_USERS: User[] = [
  { id: "user-victoria", display_name: "Victoria", lark_id: "", role: "admin",      timezone: "Asia/Manila",          created_at: "2024-01-01T00:00:00Z" },
  { id: "user-reinaldo", display_name: "Reinaldo", lark_id: "", role: "lead",       timezone: "America/New_York",     created_at: "2024-01-01T00:00:00Z" },
  { id: "user-jason",    display_name: "Jason",    lark_id: "", role: "leadership", timezone: "America/Los_Angeles",  created_at: "2024-01-01T00:00:00Z" },
  { id: "user-leslie",   display_name: "Leslie",   lark_id: "", role: "creator",    timezone: "America/Chicago",      created_at: "2024-01-01T00:00:00Z" },
  { id: "user-vv",       display_name: "VV",       lark_id: "", role: "creator",    timezone: "Asia/Jakarta",         created_at: "2024-01-01T00:00:00Z" },
  { id: "user-rivan",    display_name: "Rivan",    lark_id: "", role: "creator",    timezone: "Asia/Jakarta",         created_at: "2024-01-01T00:00:00Z" },
  { id: "user-mohammad", display_name: "Mohammad", lark_id: "", role: "creator",    timezone: "Asia/Shanghai",        created_at: "2024-01-01T00:00:00Z" },
]

export const DEFAULT_MOCK_USER = MOCK_USERS[0]
