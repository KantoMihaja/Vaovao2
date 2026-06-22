export const AUTH_KEY = 'newapp_backoffice_auth'
export const SECRET_CODE = '123456'
export const RESET_SECRET_CODE = '123456'

export function isAuthenticated() {
  return localStorage.getItem(AUTH_KEY) === 'true'
}

export function login(code) {
  if (code === SECRET_CODE) {
    localStorage.setItem(AUTH_KEY, 'true')
    return true
  }
  return false
}

export function logout() {
  localStorage.removeItem(AUTH_KEY)
}
