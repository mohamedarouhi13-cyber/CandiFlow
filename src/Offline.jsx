import React, { useState, useEffect } from 'react'
import { Download, WifiOff } from 'lucide-react'
let install = null
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  install = e
  window.dispatchEvent(new Event('installable'))
})
let status = 'dev'
const changed = (s) => {
  status = s
  window.dispatchEvent(new Event('cf-cache'))
}
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  status = 'loading'
  navigator.serviceWorker
    .register('/sw.js')
    .then(async (reg) => {
      const worker = reg.installing
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !reg.active) changed('error')
      })
      await navigator.serviceWorker.ready
      changed('ready')
    })
    .catch(() => changed('error'))
}
export default function Offline({ t }) {
  const [state, set] = useState(status)
  const [canInstall, enable] = useState(!!install)
  useEffect(() => {
    const sync = () => {
      set(status)
      enable(!!install)
    }
    window.addEventListener('installable', sync)
    window.addEventListener('cf-cache', sync)
    return () => {
      window.removeEventListener('installable', sync)
      window.removeEventListener('cf-cache', sync)
    }
  }, [])
  return (
    <div className="lock">
      <h3>
        <WifiOff />
        {t('Accès hors ligne', 'Offline access')}
      </h3>
      <small>
        {state === 'dev'
          ? t(
              'Disponible avec la version locale de production.',
              'Available in the local production build.',
            )
          : state === 'ready'
            ? t('Application disponible hors ligne.', 'Ready to use offline.')
            : state === 'error'
              ? t(
                  'Cache indisponible. Rechargez la page.',
                  'Cache unavailable. Reload the page.',
                )
              : t('Préparation…', 'Preparing…')}
      </small>
      {canInstall && (
        <button
          className="soft"
          onClick={async () => {
            const prompt = install
            install = null
            enable(false)
            await prompt?.prompt()
          }}
        >
          <Download />
          {t('Installer CandiFlow', 'Install CandiFlow')}
        </button>
      )}
      {state === 'ready' && !canInstall && (
        <small>
          {t(
            'Si disponible, utilisez « Ajouter à l’écran d’accueil » dans le menu du navigateur.',
            'If available, choose Add to Home Screen in the browser menu.',
          )}
        </small>
      )}
    </div>
  )
}
