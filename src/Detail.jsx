import React from 'react'
import {
  X,
  PenLine,
  Mail,
  ExternalLink,
  Download,
  Clock3,
  Paperclip,
  History,
} from 'lucide-react'
export default function Detail({ job: j, t, status, close, edit, change, en }) {
  const next = (j.files || []).filter((f) => f.kind === 'CV')
  const info = [
    [t('Ville', 'City'), j.city],
    [t('Contrat', 'Contract'), j.contract],
    [t('Mode', 'Mode'), j.mode],
    [t('Salaire', 'Salary'), j.salary],
    ['Source', j.source],
    [t('Candidature', 'Applied'), j.applied],
    [t('Date limite', 'Deadline'), j.deadline],
    [t('Entretien', 'Interview'), j.interview?.replace('T', ' ')],
    [t('Relance', 'Follow-up'), j.follow],
    ['Contact', j.contact],
    ['Email', j.email],
    [t('Téléphone', 'Phone'), j.phone],
  ]
  const subject = encodeURIComponent(
    t('Suivi de candidature – ', 'Application follow-up – ') + j.role,
  )
  const body = encodeURIComponent(
    t(
      'Bonjour ' +
        (j.contact || '') +
        ',\n\nJe vous contacte au sujet de ma candidature au poste de ' +
        j.role +
        ' chez ' +
        j.company +
        '. Pourriez-vous me préciser les prochaines étapes du recrutement ?\n\nMerci et bonne journée,',
      'Hello ' +
        (j.contact || '') +
        ',\n\nI am following up on my application for ' +
        j.role +
        ' at ' +
        j.company +
        '. Could you share any updates on next steps?\n\nThank you,',
    ),
  )
  return (
    <div className="shade">
      <section
        role="dialog"
        aria-modal="true"
        className="modal detail"
        onKeyDown={(e) => {
          if (e.key === 'Escape') close()
        }}
      >
        <div className="row">
          <small>{j.company}</small>
          <button autoFocus aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <h2>{j.role}</h2>
        <div className="flex">
          <select
            aria-label="Status"
            className={'tone' + j.stage}
            value={j.stage}
            onChange={(e) => change(j, { stage: +e.target.value })}
          >
            {status.map((s, i) => (
              <option key={s} value={i}>
                {s}
              </option>
            ))}
          </select>
          <button className="primary" onClick={() => edit(j)}>
            <PenLine />
            {t('Modifier', 'Edit')}
          </button>
          {j.email && (
            <a
              href={
                'mailto:' +
                encodeURIComponent(j.email).replace('%40', '@') +
                '?subject=' +
                subject +
                '&body=' +
                body
              }
            >
              <Mail />
              {t('Préparer une relance', 'Draft follow-up')}
            </a>
          )}
        </div>
        <dl>
          {info
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
        <div className="flex">
          {[
            [j.url, t('Offre', 'Job')],
            [j.linkedin, 'LinkedIn'],
            [j.meeting, t('Réunion', 'Meeting')],
          ].map(
            ([url, k]) =>
              /^https?:\/\//i.test(url) && (
                <a key={k} rel="noreferrer" target="_blank" href={url}>
                  <ExternalLink />
                  {k}
                </a>
              ),
          )}
        </div>
        {[
          [j.skills, t('Compétences', 'Skills')],
          [j.description, 'Description'],
          [j.history, t('Échanges', 'Messages')],
          [j.notes, 'Notes'],
          [j.letter, t('Lettre', 'Letter')],
          [j.practice, t('Préparation', 'Preparation')],
        ].map(
          ([v, k]) =>
            v && (
              <div key={k}>
                <h3>{k}</h3>
                <p>{v}</p>
              </div>
            ),
        )}
        <h3>
          <History /> {t('Historique des statuts', 'Status history')}
        </h3>
        {(j.timeline?.length ? j.timeline : [{ stage: j.stage }]).map(
          (e, i) => (
            <div className="step" key={i}>
              <Clock3 />
              <b>
                {e.from != null ? status[e.from] + ' → ' : ''}
                {status[e.stage]}
              </b>
              <small>
                {e.at
                  ? new Date(e.at).toLocaleString(en ? 'en-GB' : 'fr-FR')
                  : t('Statut actuel', 'Current status')}
              </small>
            </div>
          ),
        )}
        <h3>
          <Paperclip /> Documents · {j.files.length}
        </h3>
        {j.files.map((f, i) => (
          <div className="file" key={i}>
            {f.src.startsWith('data:image') && <img src={f.src} alt="" />}
            <a download={f.name} href={f.src}>
              <Download />
              {f.kind === 'CV' ? 'CV v' + (next.indexOf(f) + 1) + ' · ' : ''}
              {f.name}
            </a>
            {f.kind === 'CV' && (
              <button
                className="soft"
                disabled={!!f.used}
                onClick={() =>
                  change(j, {
                    files: j.files.map((x) =>
                      x.kind === 'CV' ? { ...x, used: x === f } : x,
                    ),
                  })
                }
              >
                {f.used
                  ? t('CV envoyé', 'Submitted CV')
                  : t('Marquer comme envoyé', 'Mark submitted')}
              </button>
            )}
          </div>
        ))}
        <button className="link" onClick={() => edit(j, 2)}>
          {t('Gérer les documents', 'Manage documents')}
        </button>
      </section>
    </div>
  )
}
