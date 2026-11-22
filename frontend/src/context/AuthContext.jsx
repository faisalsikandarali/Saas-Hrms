import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (token && userData) {
      try {
        const parsed = JSON.parse(userData);
        setUser(parsed);
        // Refresh from backend to ensure employeeId and latest profile are always up-to-date
        authService.getCurrentUser().then(res => {
          if (res.data?.success && res.data.data?.user) {
            setUser(res.data.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.data.user));
          }
        }).catch(() => {});
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password)
      // Handle Node.js backend response
      const { data } = response.data
      const { token, user: userData } = data
      
      if (token) {
        localStorage.setItem('token', token);
      }
      
      if (userData) {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      }
      
      return { success: true, user: userData }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.details || 'Login failed'
      return { success: false, error: errorMessage }
    }
  }

  const register = async (userData) => {
    try {
      const response = await authService.register(userData)
      const { data } = response.data
      const { token, user: newUserData } = data
      
      if (token) {
        localStorage.setItem('token', token);
      }
      
      if (newUserData) {
        localStorage.setItem('user', JSON.stringify(newUserData));
        setUser(newUserData);
      }
      
      return { success: true, user: newUserData }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.details || 'Registration failed'
      return { success: false, error: errorMessage }
    }
  }

  const updateUser = (updatedUserData) => {
    const merged = { ...user, ...updatedUserData };
    localStorage.setItem('user', JSON.stringify(merged));
    setUser(merged);
  };

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const hasRole = (roles) => {
    if (!user || !user.role) return false
    if (Array.isArray(roles)) {
      return roles.includes(user.role)
    }
    return user.role === roles
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, hasRole, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
