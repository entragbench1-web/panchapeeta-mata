import React, { createContext, useContext, useEffect } from 'react'
import { api } from '@/services/api'
import { useAuthStore } from '@/store/authStore'
import type { User, UserRole } from '@/types'
import toast from 'react-hot-toast'
import axios from 'axios'

interface AuthContextType {
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string, role?: UserRole) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading, logout: storeLogout } = useAuthStore()

  // On mount: if access_token in localStorage, GET /api/auth/me/ to restore user session
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      storeLogout()
      setLoading(false)
      return
    }

    api.get('/api/auth/me/')
      .then(res => {
        const data = res.data
        const user: User = {
          uid: String(data.id),
          email: data.email,
          displayName: data.display_name || data.full_name || data.username || data.email,
          photoURL: data.photo_url || data.avatar || undefined,
          role: data.role || 'devotee',
          phone: data.phone || undefined,
          createdAt: new Date(data.created_at || Date.now()),
          emailVerified: data.email_verified ?? true,
        }
        setUser(user)
      })
      .catch(() => {
        storeLogout()
        setLoading(false)
      })
  }, [setUser, setLoading, storeLogout])

  const login = async (email: string, password: string) => {
    const res = await axios.post(`${BASE_URL}/api/auth/login/`, { email, password })
    localStorage.setItem('access_token', res.data.access)
    localStorage.setItem('refresh_token', res.data.refresh)

    // Fetch user profile
    const meRes = await api.get('/api/auth/me/')
    const data = meRes.data
    const user: User = {
      uid: String(data.id),
      email: data.email,
      displayName: data.display_name || data.full_name || data.username || data.email,
      photoURL: data.photo_url || data.avatar || undefined,
      role: data.role || 'devotee',
      phone: data.phone || undefined,
      createdAt: new Date(data.created_at || Date.now()),
      emailVerified: data.email_verified ?? true,
    }
    setUser(user)
  }

  const register = async (email: string, password: string, name: string, role: UserRole = 'devotee') => {
    const res = await axios.post(`${BASE_URL}/api/auth/register/`, {
      email,
      password,
      full_name: name,
      role,
    })

    // Auto-login after register: try to get tokens
    try {
      const loginRes = await axios.post(`${BASE_URL}/api/auth/login/`, { email, password })
      localStorage.setItem('access_token', loginRes.data.access)
      localStorage.setItem('refresh_token', loginRes.data.refresh)

      const data = res.data
      const user: User = {
        uid: String(data.id),
        email: data.email,
        displayName: data.display_name || data.full_name || name,
        role: data.role || role,
        createdAt: new Date(data.created_at || Date.now()),
        emailVerified: false,
      }
      setUser(user)
    } catch {
      // If auto-login fails, redirect to login page
      throw new Error('Registration successful. Please log in.')
    }
  }

  const loginWithGoogle = async () => {
    toast.error('Google login is not available in Django mode. Please use email/password.')
  }

  const logout = async () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    storeLogout()
    toast.success('Logged out successfully')
  }

  const resetPassword = async (email: string) => {
    try {
      await axios.post(`${BASE_URL}/api/auth/password-reset/`, { email })
      toast.success('Password reset email sent')
    } catch {
      toast.success('If that email exists, a reset link has been sent')
    }
  }

  return (
    <AuthContext.Provider value={{ login, register, loginWithGoogle, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
