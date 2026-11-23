import { useState, type FormEvent } from 'react'
import { loginParent, registerParent, type AuthSession } from '../lib/auth'

interface Props {
  childName: string
  session: AuthSession
  serverError: string
  onAuthenticated: (session: AuthSession) => void
  onBack: () => void
}

export function ParentAuthScreen({ childName, session, serverError, onAuthenticated, onBack }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const cleanUsername = username.trim()
    try {
      const next = session.hasAccount
        ? await loginParent(cleanUsername, password)
        : await registerParent(cleanUsername, password)
      onAuthenticated(next)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Connexion impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="screen gate-screen">
      <div className="panel auth-card">
        <span className="gate-icon" aria-hidden>🔐</span>
        <p className="eyebrow">Espace Parent</p>
        <h1>{session.hasAccount ? 'Connexion parent' : 'Créer le compte parent'}</h1>
        <p className="auth-intro">
          {session.hasAccount
            ? `Identifiez-vous pour ouvrir le suivi de ${childName}.`
            : `Protégez le suivi de ${childName} avec un nom d’utilisateur et un mot de passe.`}
        </p>

        <form className="auth-form" onSubmit={(event) => void submit(event)}>
          <label className="auth-field">
            <span>Nom d’utilisateur</span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              minLength={3}
              maxLength={40}
              required
            />
          </label>
          <label className="auth-field">
            <span>Mot de passe</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={session.hasAccount ? 'current-password' : 'new-password'}
              minLength={session.hasAccount ? undefined : 8}
              required
            />
          </label>
          {!session.hasAccount && <p className="auth-hint">8 caractères minimum.</p>}
          {(serverError || error) && <p className="form-error" role="alert">{error || serverError}</p>}
          <button className="primary-button primary-button--big" type="submit" disabled={busy}>
            {busy ? 'Un instant…' : session.hasAccount ? 'Se connecter' : 'Créer le compte'}
          </button>
        </form>

        <div className="gate-actions">
          <button className="ghost-button" onClick={onBack}>← Retour à l’espace enfant</button>
        </div>
      </div>
    </section>
  )
}
