const AUTH_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:5200/api/auth'
const TIMEOUT = 5000

export interface AuthSession {
  authenticated: boolean
  username: string | null
  hasAccount: boolean
}

interface AuthResponse extends AuthSession {
  error?: string
}

const UNREACHABLE = 'Serveur d’authentification inaccessible. Démarrez l’API .NET et MySQL/XAMPP puis réessayez.'

async function request(
  action: string,
  body?: { username: string; password: string },
  method: 'GET' | 'POST' = body ? 'POST' : 'GET',
): Promise<AuthSession> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT)
  let response: Response
  try {
    response = await fetch(`${AUTH_URL}/${action}`, {
      method,
      credentials: 'include',
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
  } catch {
    throw new Error(UNREACHABLE)
  } finally {
    clearTimeout(timer)
  }

  let data: AuthResponse
  try {
    data = (await response.json()) as AuthResponse
  } catch {
    throw new Error('Réponse inattendue du serveur d’authentification.')
  }
  if (!response.ok) {
    throw new Error(data.error || 'La demande n’a pas pu être traitée.')
  }
  return {
    authenticated: !!data.authenticated,
    username: data.username ?? null,
    hasAccount: !!data.hasAccount,
  }
}

export function getAuthSession(): Promise<AuthSession> {
  return request('status')
}

export function registerParent(username: string, password: string): Promise<AuthSession> {
  return request('register', { username, password })
}

export function loginParent(username: string, password: string): Promise<AuthSession> {
  return request('login', { username, password })
}

export function logoutParent(): Promise<AuthSession> {
  return request('logout', undefined, 'POST')
}
