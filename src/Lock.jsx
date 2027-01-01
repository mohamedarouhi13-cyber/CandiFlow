import React, { useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { createVault, unlock, pack } from './vault'
import { workspace } from './data'
export default function Lock({
  record,
  data,
  session,
  activate,
  t = (fr) => fr,
}) {
  const [reset, set] = useState(false)
  const [busy, wait] = useState(false)
  const [pending, hold] = useState(null)
  const [error, warn] = useState('')
  async function submit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    wait(true)
    warn('')
    try {
      if (record) {
        const result = await unlock(
          record,
          form.get('secret'),
          reset ? form.get('password') : null,
        )
        if (reset) await workspace(await pack(result.session, result.data))
        activate(result.session, result.data)
      } else if (!pending) hold(await createVault(form.get('password')))
      else {
        await workspace(await pack(pending.session, data))
        activate(pending.session, data)
        hold(null)
      }
    } catch {
      warn(
        t(
          'Code incorrect ou stockage indisponible.',
          'Invalid secret or storage unavailable.',
        ),
      )
    } finally {
      wait(false)
    }
  }
  if (session)
    return (
      <button className="soft" onClick={() => location.reload()}>
        <LockKeyhole />
        {t('Verrouiller', 'Lock')}
      </button>
    )
  return (
    <div className={record ? 'gate' : ''}>
      <form className="lock" onSubmit={submit}>
        <h3>
          <LockKeyhole />{' '}
          {record
            ? 'CandiFlow · ' +
              (reset ? 'Récupération / Recovery' : 'Connexion / Sign in')
            : t('Protéger cet espace local', 'Protect this workspace')}
        </h3>
        {!record && (
          <small>
            {t(
              'Optionnel. Chiffre cet espace sur ce navigateur. Aucun compte en ligne. Conservez une sauvegarde et votre code séparément.',
              'Optional. Encrypt this browser workspace. No online account. Keep a backup and recovery code separately.',
            )}
          </small>
        )}
        {pending ? (
          <>
            <p>
              {t(
                'Conservez ce code hors du navigateur avant de confirmer. Sans code ni mot de passe, les données ne seront plus accessibles.',
                'Save this code outside the browser before confirming. Without it and your password the data cannot be recovered.',
              )}
            </p>
            <code>{pending.code}</code>
            <label>
              <input type="checkbox" required />
              {t('Code conservé', 'Code saved')}
            </label>
          </>
        ) : (
          <>
            {record && (
              <label>
                {reset
                  ? 'Code de récupération / Recovery code'
                  : 'Mot de passe / Password'}
                <input
                  type="password"
                  required
                  name="secret"
                  autoComplete="current-password"
                />
              </label>
            )}
            {(!record || reset) && (
              <label>
                {t(
                  'Nouveau mot de passe · 12 caractères minimum',
                  'New password · 12 characters minimum',
                )}
                <input
                  type="password"
                  minLength="12"
                  required
                  name="password"
                  autoComplete="new-password"
                />
              </label>
            )}
          </>
        )}
        <small role="status">{error}</small>
        <button disabled={busy} className="soft">
          {busy
            ? '…'
            : record
              ? 'Ouvrir / Open'
              : pending
                ? t('Confirmer', 'Confirm')
                : t('Créer un accès local', 'Create local access')}
        </button>
        {record && (
          <button type="button" onClick={() => set(!reset)}>
            {reset ? 'Retour / Back' : 'Mot de passe oublié / Forgot password'}
          </button>
        )}
      </form>
    </div>
  )
}
