/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)
const empty = { customer: null, token: null, role: null }

export function AuthProvider({ children }) {
  // read saved login so a page refresh does not log out
  const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem('auth')) || empty)

  const login = (customer, token) => {
    const next = { customer, token, role: customer.role }
    localStorage.setItem('auth', JSON.stringify(next))
    setAuth(next)
  }

  const logout = () => {
    localStorage.removeItem('auth')
    setAuth(empty)
  }

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
