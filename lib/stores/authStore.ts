import { create } from "zustand"
import { useSession } from "next-auth/react"

interface AuthStore {
  isAuthenticated: boolean
  user: any | null
  setUser: (user: any) => void
  logout: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  isAuthenticated: false,
  user: null,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  logout: () => set({ user: null, isAuthenticated: false }),
}))

// Hook to sync with NextAuth session
export const useAuthSync = () => {
  const { data: session } = useSession()
  const setUser = useAuthStore((state) => state.setUser)

  if (session?.user && !useAuthStore.getState().user) {
    setUser(session.user)
  }

  return useAuthStore()
}
