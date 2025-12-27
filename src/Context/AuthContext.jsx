import { createContext, useContext, useState, useEffect } from "react"
import { userService } from "../services/userService"
import { initializeDemoUsers } from "../data/demoUsers"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check for existing session on app load
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Initialize demo users for testing
        initializeDemoUsers()
        
        const savedUser = userService.getCurrentUser()
        if (savedUser && savedUser.id !== 'guest') {
          setUser(savedUser)
        }
      } catch (error) {
        console.error('Auth initialization error:', error)
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [])

  const login = async (credentials) => {
    try {
      setLoading(true)
      const user = await userService.login(credentials)
      setUser(user)
      return { success: true, user }
    } catch (error) {
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const signup = async (userData) => {
    try {
      setLoading(true)
      const user = await userService.register(userData)
      setUser(user)
      return { success: true, user }
    } catch (error) {
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    userService.logout()
    setUser(null)
  }

  const updateProfile = async (updates) => {
    try {
      const updatedUser = await userService.updateProfile(updates)
      setUser(updatedUser)
      return { success: true, user: updatedUser }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const isAuthenticated = () => {
    return user && user.id !== 'guest'
  }

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    updateProfile,
    isAuthenticated
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}