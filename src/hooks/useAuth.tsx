import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api, isDemoMode } from '../lib/api'
import { quickDemoLogin, signInDemo, signOutDemo, signUpDemo } from '../lib/demoApi'
import { useDemoStore } from '../lib/demoStore'
import { validateUsername } from '../lib/profanity'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Profile } from '../lib/types'

export interface AuthUser {
  id: string
  email: string | null
}

export interface AuthResult {
  error: string | null
  needsConfirmation?: boolean
}

interface AuthContextValue {
  user: AuthUser | null
  profile: Profile | null
  loading: boolean
  isDemo: boolean
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (email: string, password: string, username: string) => Promise<AuthResult>
  signInAsDemo: () => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  saveProfile: (
    username: string,
    avatarUrl: string,
    bannerUrl?: string | null,
    badgeIds?: string[],
  ) => Promise<AuthResult>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function translateAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) return 'Неверный email или пароль.'
  if (lower.includes('email not confirmed')) {
    return 'Email ещё не подтверждён. Проверь почту и перейди по ссылке из письма.'
  }
  if (lower.includes('user already registered')) {
    return 'Аккаунт с таким email уже существует. Попробуй войти.'
  }
  if (lower.includes('password should be at least')) {
    return 'Пароль должен быть не короче 6 символов.'
  }
  if (lower.includes('email address') && lower.includes('invalid')) {
    return 'Проверь адрес электронной почты: Supabase считает его некорректным.'
  }
  if (lower.includes('rate limit')) {
    return 'Слишком много попыток. Подожди немного и попробуй снова.'
  }
  return message
}

async function loadProfileWithRetry(userId: string): Promise<Profile | null> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const profile = await api.getProfile(userId)
      if (profile) return profile
    } catch {
      // The signup trigger may need a moment; retry before giving up.
    }
    await new Promise((resolve) => window.setTimeout(resolve, 300))
  }
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const demoSessionId = useDemoStore((state) => state.sessionUserId)
  const demoProfiles = useDemoStore((state) => state.profiles)
  const demoAccounts = useDemoStore((state) => state.accounts)

  const [liveUser, setLiveUser] = useState<AuthUser | null>(null)
  const [liveProfile, setLiveProfile] = useState<Profile | null>(null)
  const [liveLoading, setLiveLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let cancelled = false
    const client = supabase

    const applyUser = (user: AuthUser | null) => {
      setLiveUser(user)
      if (!user) {
        setLiveProfile(null)
        setLiveLoading(false)
      }
    }

    client.auth
      .getSession()
      .then(({ data }) => {
        if (cancelled) return
        const user = data.session?.user
        applyUser(user ? { id: user.id, email: user.email ?? null } : null)
        if (user) {
          void loadProfileWithRetry(user.id).then((profile) => {
            if (!cancelled) {
              setLiveProfile(profile)
              setLiveLoading(false)
            }
          })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLiveUser(null)
          setLiveProfile(null)
          setLiveLoading(false)
        }
      })

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      const user = session?.user
      applyUser(user ? { id: user.id, email: user.email ?? null } : null)
      if (!user) return
      // Avoid awaiting Supabase inside the auth callback: it can deadlock.
      window.setTimeout(() => {
        void loadProfileWithRetry(user.id).then((profile) => {
          if (!cancelled) setLiveProfile(profile)
        })
      }, 0)
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  const demoUser = useMemo<AuthUser | null>(() => {
    if (!demoSessionId) return null
    const account = demoAccounts.find((item) => item.userId === demoSessionId)
    return { id: demoSessionId, email: account?.email ?? null }
  }, [demoSessionId, demoAccounts])

  const demoProfile = useMemo(() => {
    if (!demoSessionId) return null
    return demoProfiles.find((profile) => profile.id === demoSessionId) ?? null
  }, [demoSessionId, demoProfiles])

  const user = isDemoMode ? demoUser : liveUser
  const profile = isDemoMode ? demoProfile : liveProfile
  const loading = isDemoMode ? false : liveLoading

  const refreshProfile = useCallback(async () => {
    const currentId = isDemoMode ? demoSessionId : liveUser?.id
    if (!currentId) return
    if (isDemoMode) return
    const fresh = await api.getProfile(currentId)
    setLiveProfile(fresh)
  }, [demoSessionId, liveUser?.id])

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!email.trim() || !password) return { error: 'Заполни email и пароль.' }
    if (isDemoMode) return signInDemo(email)
    if (!supabase) return { error: 'Supabase не настроен.' }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) return { error: translateAuthError(error.message) }
    return { error: null }
  }, [])

  const signUp = useCallback(
    async (email: string, password: string, username: string): Promise<AuthResult> => {
      if (!email.trim() || !password || !username.trim()) {
        return { error: 'Заполни никнейм, email и пароль.' }
      }
      if (password.length < 6) return { error: 'Пароль должен быть не короче 6 символов.' }
      const usernameError = validateUsername(username)
      if (usernameError) return { error: usernameError }
      if (isDemoMode) return signUpDemo({ email, username })
      if (!supabase) return { error: 'Supabase не настроен.' }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { username: username.trim() },
          emailRedirectTo: window.location.origin,
        },
      })
      if (error) return { error: translateAuthError(error.message) }
      if (!data.session) {
        return { error: null, needsConfirmation: true }
      }
      return { error: null }
    },
    [],
  )

  const signInAsDemo = useCallback(async () => {
    if (!isDemoMode) return
    await quickDemoLogin()
  }, [])

  const signOut = useCallback(async () => {
    if (isDemoMode) {
      await signOutDemo()
      return
    }
    if (!supabase) return
    await supabase.auth.signOut()
  }, [])

  const saveProfile = useCallback(
    async (
      username: string,
      avatarUrl: string,
      bannerUrl?: string | null,
      badgeIds?: string[],
    ): Promise<AuthResult> => {
      if (!user) return { error: 'Сначала войди в аккаунт.' }
      try {
        const updated = await api.updateProfile(user.id, {
          username,
          avatar_url: avatarUrl,
          ...(bannerUrl !== undefined ? { banner_url: bannerUrl } : {}),
          ...(badgeIds !== undefined ? { badge_ids: badgeIds } : {}),
        })
        if (!isDemoMode) setLiveProfile(updated)
        return { error: null }
      } catch (error) {
        return { error: error instanceof Error ? error.message : 'Не удалось сохранить профиль.' }
      }
    },
    [user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isDemo: isDemoMode,
      signIn,
      signUp,
      signInAsDemo,
      signOut,
      refreshProfile,
      saveProfile,
    }),
    [
      user,
      profile,
      loading,
      signIn,
      signUp,
      signInAsDemo,
      signOut,
      refreshProfile,
      saveProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
