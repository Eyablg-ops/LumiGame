import { afterEach, describe, expect, it, vi } from 'vitest'
import { getAuthSession, loginParent, logoutParent, registerParent } from './auth'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('client d’authentification Parent', () => {
  it('lit la session depuis l’API .NET', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ authenticated: false, username: null, hasAccount: true }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const session = await getAuthSession()

    expect(session).toEqual({ authenticated: false, username: null, hasAccount: true })
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5200/api/auth/status',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    )
  })

  it('envoie les identifiants lors de la création de compte', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ authenticated: true, username: 'parent', hasAccount: true }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const session = await registerParent('Parent', 'motdepasse12')

    expect(session.authenticated).toBe(true)
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5200/api/auth/register',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ username: 'Parent', password: 'motdepasse12' }),
      }),
    )
  })

  it('remonte le message d’erreur du serveur', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Nom d’utilisateur ou mot de passe incorrect.' }),
    }))

    await expect(loginParent('parent', 'mauvais')).rejects.toThrow('Nom d’utilisateur ou mot de passe incorrect.')
  })

  it('envoie une requête POST pour la déconnexion', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ authenticated: false, username: null, hasAccount: true }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await logoutParent()

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5200/api/auth/logout',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
  })

  it('remplace une panne réseau par un message compréhensible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Failed to fetch')))

    await expect(getAuthSession()).rejects.toThrow(
      'Serveur d’authentification inaccessible. Démarrez l’API .NET et MySQL/XAMPP puis réessayez.',
    )
  })
})
