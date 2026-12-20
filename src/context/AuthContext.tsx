import { useMemo, useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContextValue'
import { authService } from '../services/authService'
import type { AuthResponse, AuthUser, LoginPayload, RegisterPayload } from '../types/auth'

const TOKEN_KEY = 'settleup_token'
const USER_KEY = 'settleup_user'

function readStoredUser(): AuthUser | null {
  const stored = localStorage.getItem(USER_KEY)
  return stored ? JSON.parse(stored) as AuthUser : null
}

function storeAuth(response: AuthResponse) {
  const user: AuthUser = {
    userId: response.userId,
    name: response.name,
    email: response.email,
    role: response.role,
  }
  localStorage.setItem(TOKEN_KEY, response.token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(readStoredUser())

  const login = async (payload: LoginPayload) => {
    const response = await authService.login(payload)
    setUser(storeAuth(response))
  }

  const register = async (payload: RegisterPayload) => {
    const response = await authService.register(payload)
    setUser(storeAuth(response))
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
