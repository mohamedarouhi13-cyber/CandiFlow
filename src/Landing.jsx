import React from 'react'
import {
  CheckCheck,
  ArrowUpRight,
  ArrowRight,
  ScanText,
  CalendarClock,
  ShieldCheck,
} from 'lucide-react'
export default function Landing({ enter, en, setEn }) {
  const t = (a, b) => (en ? b : a)
  const cards = [
    [
      ScanText,
      t('Gardez l’offre originale', 'Keep the original post'),
      t(
        'Importez une capture ou un PDF et vérifiez le texte extrait.',
        'Add a screenshot or PDF and review the extracted text.',
      ),
    ],
    [
      CalendarClock,
      t('Planifiez la suite', 'Plan the next step'),
      t(
        'Retrouvez vos entretiens et vos relances dans un seul calendrier.',
        'Keep interviews and follow-ups in one calendar.',
      ),
    ],
    [
      ShieldCheck,
      t('Maîtrisez vos données', 'Own your data'),
      t(
        'Vos fichiers restent dans ce navigateur. Exportez-les quand vous voulez.',
        'Your files stay in this browser. Export them whenever you want.',
      ),
    ],
  ]
  return (
    <div className="intro" lang={en ? 'en' : 'fr'}>
      <header>
        <i>
          <CheckCheck />
        </i>
        CandiFlow
        <div className="flex">
          <button onClick={() => setEn(!en)}>{en ? 'FR' : 'EN'}</button>
          <button onClick={enter}>
            {t('Mon espace', 'Workspace')} <ArrowUpRight />
          </button>
        </div>
      </header>
      <main>
        <div className="pitch">
          <div className="copy">
            <small>
              <i />
              {t('SUIVI DE CANDIDATURES', 'JOB APPLICATION TRACKER')}
            </small>
            <h1>
              {t('Chaque candidature,', 'Every application,')}{' '}
              <em>
                {t(
                  'du premier clic à l’entretien.',
                  'from first click to interview.',
                )}
              </em>
            </h1>
            <p>
              {t(
                'Retrouvez l’annonce, le CV envoyé et la prochaine étape pour chaque entreprise. Sans créer de compte.',
                'Find the job post, the CV you sent and your next step for every company. No account needed.',
              )}
            </p>
            <div className="flex">
              <button className="primary" onClick={enter}>
                {t('Ouvrir mon espace', 'Open workspace')} <ArrowRight />
              </button>
            </div>
          </div>
          <div className="showcard" aria-hidden="true">
            <div className="sample brandCard">
              <CheckCheck size={80} />
              <strong>CandiFlow</strong>
            </div>
          </div>
        </div>
        <div className="benefits">
          {cards.map(([Icon, title, body]) => (
            <section key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{body}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}
