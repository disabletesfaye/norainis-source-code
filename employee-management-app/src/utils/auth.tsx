import { jwtDecode } from 'jwt-decode'

interface JwtPayload {
  id: number
  role: string
  email: string
}

export function getRoleFromToken(): string | null {
  const token = localStorage.getItem('token')
  if (!token) return null

  try {
    const decoded = jwtDecode<JwtPayload>(token)
    return decoded.role
  } catch (err) {
    console.error('Failed to decode token', err)
    return null
  }
}

export const isLoggedIn = () => {
  return !!localStorage.getItem('token');
};
