const AUTH_KEY = 'erp_auth_user'

export const fixedUsers = [
  { email: 'admin@erp.com', password: 'Admin@123', name: 'Employeee' },
  { email: 'manager@erp.com', password: 'Manager@123', name: 'Project Manager' },
]

export function signInWithFixedCredentials(email, password) {
  const user = fixedUsers.find(u => u.email === email && u.password === password)
  if (!user) return null
  localStorage.setItem(AUTH_KEY, JSON.stringify({ email: user.email, name: user.name }))
  return { email: user.email, name: user.name }
}

export function fakeSignup({ name, email, password }) {
  const exists = fixedUsers.some(u => u.email === email)
  if (exists) return null
  const newUser = { name, email, password }
  fixedUsers.push(newUser)
  localStorage.setItem(AUTH_KEY, JSON.stringify({ email, name }))
  return { email, name }
}

export function getCurrentUser() {
  const raw = localStorage.getItem(AUTH_KEY)
  return raw ? JSON.parse(raw) : null
}

export function signOut() {
  localStorage.removeItem(AUTH_KEY)
}

export function isAuthenticated() {
  return !!getCurrentUser()
}


