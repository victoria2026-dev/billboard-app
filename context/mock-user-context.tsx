"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User } from "@/types"
import { MOCK_USERS, DEFAULT_MOCK_USER } from "@/lib/mock-users"

const ACTIVE_USER_KEY = "billboard:active-user"

interface MockUserContextValue {
  mockUser: User
  setMockUser: (user: User) => void
  allUsers: User[]
}

const MockUserContext = createContext<MockUserContextValue>({
  mockUser: DEFAULT_MOCK_USER,
  setMockUser: () => {},
  allUsers: MOCK_USERS,
})

export function MockUserProvider({ children }: { children: ReactNode }) {
  const [mockUser, setMockUserState] = useState<User>(DEFAULT_MOCK_USER)

  useEffect(() => {
    const stored = localStorage.getItem(ACTIVE_USER_KEY)
    if (stored) {
      const found = MOCK_USERS.find((u) => u.id === stored)
      if (found) setMockUserState(found)
    }
  }, [])

  function setMockUser(user: User) {
    setMockUserState(user)
    localStorage.setItem(ACTIVE_USER_KEY, user.id)
  }

  return (
    <MockUserContext.Provider value={{ mockUser, setMockUser, allUsers: MOCK_USERS }}>
      {children}
    </MockUserContext.Provider>
  )
}

export function useMockUser() {
  return useContext(MockUserContext)
}
