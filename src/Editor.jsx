import { matchingSkills, practiceQuestions, coverLetter } from './practice'
import { useFeedback } from './Feedback'
import { tabFor, validateJob } from './validation'
import React, { useState } from 'react'
import { X, Trash2, Download, ScanText, UploadCloud } from 'lucide-react'
import { contracts, modes, readFile, day } from './data'
import { scan, pdfText } from './tools'

import Coach from './Coach'
import { parseOffer } from './features'
export default function Editor({
  startTab = 0,
  initial,
  save,
  close: exit,
  t,
  status,
  profile,
}) {
  const { report, notify, confirmAction } = useFeedback()
  const [errors, setErrors] = useState({})
  async function close() {
    if (
      (job !== initial || letter !== (initial.letter || '')) &&
      !(await confirmAction(
        t('Abandonner les modifications ?', 'Discard unsaved changes?'),
        profile.en,
      ))
    )
      return
    exit()
  }
  const [job, setJob] = useState(initial)
  const [tab, setTab] = useState(startTab)
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(null)
  const [cv, setCv] = useState('')
  const [letter, setLetter] = useState(initial.letter || '')
  const [kind, setKind] = useState('Offre')
  const patch = (changes) => setJob((old) => ({ ...old, ...changes }))
  const tabs = [
    t('Offre', 'Job'),
    t('Suivi & RH', 'Tracking & HR'),
    t('Documents', 'Documents'),
    t('Préparation', 'Preparation'),
  ]
  function field(name, label, type = 'text', options = null, wide = false) {
    const props = {
      name,
      'aria-invalid': !!errors[name],
      'aria-describedby': errors[name] ? 'error-' + name : undefined,
      value: job[name] ?? '',
      onChange: (e) => {
        patch({ [name]: e.target.value })
        setErrors((prev) => ({ ...prev, [name]: null }))
      },
    }
    return (
      <label className={wide ? 'wide' : ''}>
        {label}
        {options ? (
          <select {...props}>
            <option value="">—</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : type === 'area' ? (
          <textarea rows="5" {...props} />
        ) : (
          <input type={type} {...props} />
        )}
        {errors[name] && (
          <small role="alert" className="fieldError" id={'error-' + name}>
            {errors[name]}
          </small>
        )}
      </label>
    )
  }
  async function perform(fn) {
    setBusy(true)
    try {
      await fn()
    } catch {
      report(
        t('Lecture impossible. Vérifiez le fichier.', 'Cannot read this file.'),
      )
    } finally {
      setBusy(false)
    }
  }
  function attach(files) {
    if (
      files.some(
        (f) =>
          ![
            'image/png',
            'image/jpeg',
            'image/webp',
            'application/pdf',
          ].includes(f.type) ||
          f.size > 10 * 1024 * 1024 ||
          !f.size ||
          (kind === 'Logo' && !f.type.startsWith('image')),
      )
    ) {
      report(
        t(
          'Image PNG, JPG, WebP ou PDF de 10 Mo maximum. Logo en image uniquement.',
          'PNG, JPG, WebP or PDF up to 10 MB. Logos must be images.',
        ),
      )
      return
    }
    perform(async () => {
      const added = await Promise.all(
        files.map(async (f) => ({
          name: f.name,
          kind,
          src: await readFile(f),
        })),
      )
      patch({ files: [...job.files, ...added] })
      notify(t('Fichiers ajoutés au brouillon', 'Files added to draft'))
    })
  }
  function extract(f) {
    perform(async () => {
      const text = f.src.startsWith('data:image')
        ? await scan(f.src)
        : await pdfText(f.src)
      if (!text.trim()) throw Error()
      if (f.kind === 'CV') {
        setCv(text)
        setTab(3)
        return
      }
      const changes = {
        ...parseOffer(text, job),
        description: [job.description, text].filter(Boolean).join('\n'),
      }
      const patterns = {
        company: /(?:entreprise|company|société)\s*[:\-]\s*(.+)/i,
        role: /(?:poste|job title|position)\s*[:\-]\s*(.+)/i,
        city: /(?:ville|location|lieu)\s*[:\-]\s*(.+)/i,
        email: /([\w.+-]+@[\w.-]+\.\w+)/,
        url: /(https?:\/\/\S+)/,
      }
      for (const [key, re] of Object.entries(patterns)) {
        const value = text.match(re)?.[1]
        if (!job[key] && value) changes[key] = value.trim()
      }
      patch(changes)
      setTab(0)
      notify(
        t(
          'Texte ajouté à la description. Vérifiez les champs avant de sauvegarder.',
          'Text added to description. Review fields before saving.',
        ),
      )
    })
  }
  async function submit(e) {
    e.preventDefault()
    const invalid = validateJob(job, t)
    setErrors(invalid)
    const key = Object.keys(invalid)[0]
    if (key) {
      setTab(tabFor(key))
      requestAnimationFrame(() => {
        const el = document.querySelector('.modal [name="' + key + '"]')
        el?.focus()
        el?.scrollIntoView({ block: 'center' })
      })
      return
    }
    setBusy(true)
    try {
      await save({
        ...job,
        letter,
        company: job.company.trim(),
        role: job.role.trim(),
      })
    } finally {
      setBusy(false)
    }
  }
  const skills = [
    ...new Set(
      (job.skills || '')
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ]

  const matched = matchingSkills(skills, cv)
  const missing = skills.filter((s) => !matched.includes(s))
  const questions = practiceQuestions(job, skills, missing, t)
  async function replaceLetter(text) {
    if (
      !letter ||
      (await confirmAction(
        t('Remplacer la lettre actuelle ?', 'Replace the current letter?'),
        profile.en,
      ))
    )
      setLetter(text)
  }
  const kinds = ['Offre', 'CV', 'Lettre', 'Email', 'Test', 'Logo', 'Autre']
  const kindName = (k) =>
    t(
      k,
      ['Offer', 'CV', 'Letter', 'Email', 'Test', 'Logo', 'Other'][
        kinds.indexOf(k)
      ] || k,
    )
  return (
    <div
      className="shade"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !busy) {
          if (preview) setPreview(null)
          else close()
        }
      }}
    >
      <form
        noValidate
        className="modal"
        role="dialog"
        aria-modal="true"
        onSubmit={submit}
      >
        <div className="row">
          <h2>
            {initial.company || t('Nouvelle candidature', 'New application')}
          </h2>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            aria-label="Close"
          >
            <X />
          </button>
        </div>
        <div className="tabs">
          {tabs.map((name, i) => (
            <button
              key={i}
              type="button"
              className={tab === i ? 'active' : ''}
              aria-pressed={tab === i}
              onClick={() => setTab(i)}
            >
              {name}
              {i === 2 ? ' (' + job.files.length + ')' : ''}
            </button>
          ))}
        </div>
        <fieldset disabled={busy} key={tab}>
          {tab === 0 && (
            <>
              {field('company', t('Entreprise *', 'Company *'))}
              {field('role', t('Poste *', 'Job title *'))}
              <label>
                {t('Statut', 'Status')}
                <select
                  value={job.stage}
                  onChange={(e) => {
                    const stage = Number(e.target.value)
                    patch({
                      stage,
                      applied: stage === 0 ? '' : job.applied || day(),
                    })
                  }}
                >
                  {status.map((s, i) => (
                    <option value={i} key={i}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              {field('applied', t('Date de candidature', 'Applied on'), 'date')}
              {field('city', t('Ville / Pays', 'City / Country'))}
              {field('contract', t('Contrat', 'Contract'), 'text', contracts)}
              {field('mode', t('Mode de travail', 'Work mode'), 'text', modes)}
              {field('salary', t('Salaire proposé', 'Salary'))}
              {field('source', 'Source')}
              {field('url', t('Lien de l’offre', 'Job URL'), 'url')}
              {field('published', t('Publication', 'Published'), 'date')}
              {field('deadline', t('Date limite', 'Deadline'), 'date')}
              {field(
                'skills',
                t(
                  'Compétences séparées par des virgules',
                  'Comma-separated skills',
                ),
                'text',
                null,
                true,
              )}
              {field('description', 'Description', 'area', null, true)}
              <button
                type="button"
                className="soft wide"
                onClick={() => setTab(2)}
              >
                <UploadCloud />
                {t('Ajouter une capture ou un CV', 'Attach screenshot or CV')}
              </button>
            </>
          )}
          {tab === 1 && (
            <>
              {field(
                'interview',
                t('Entretien', 'Interview'),
                'datetime-local',
              )}
              {field('meeting', t('Lien de réunion', 'Meeting URL'), 'url')}
              {field(
                'follow',
                t(
                  'Relance (par défaut à J+7 après envoi)',
                  'Follow-up (default 7 days after applying)',
                ),
                'date',
              )}
              {field('contact', t('Recruteur', 'Recruiter'))}
              {field('email', 'Email', 'email')}
              {field('phone', t('Téléphone', 'Phone'), 'tel')}
              {field('linkedin', 'LinkedIn', 'url', null, true)}
              {field(
                'history',
                t('Historique des échanges', 'Communication history'),
                'area',
                null,
                true,
              )}
              {field('notes', 'Notes', 'area', null, true)}
            </>
          )}
          {tab === 2 && (
            <>
              <label className="wide">
                {t('Type de document', 'Document type')}
                <select value={kind} onChange={(e) => setKind(e.target.value)}>
                  {kinds.map((k) => (
                    <option key={k} value={k}>
                      {kindName(k)}
                    </option>
                  ))}
                </select>
              </label>
              <label
                className="drop wide"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  if (!busy) attach([...e.dataTransfer.files])
                }}
              >
                <UploadCloud />
                {t(
                  'Déposez vos fichiers ou cliquez ici',
                  'Drop files or click here',
                )}
                <small>
                  PNG · JPG · WebP · PDF · 10 MB / {t('fichier', 'file')}
                </small>
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  onChange={(e) => {
                    attach([...e.target.files])
                    e.target.value = ''
                  }}
                />
              </label>
              {job.files.map((f, i) => (
                <div key={i} className="file wide">
                  <button type="button" onClick={() => setPreview(f)}>
                    {f.src.startsWith('data:image') ? (
                      <img src={f.src} alt="" />
                    ) : (
                      'PDF'
                    )}{' '}
                    {kindName(f.kind)}
                    {f.kind === 'CV'
                      ? ' v' +
                        job.files.slice(0, i + 1).filter((x) => x.kind === 'CV')
                          .length
                      : ''}{' '}
                    · {f.name}
                  </button>
                  <button type="button" onClick={() => extract(f)}>
                    <ScanText />
                    {t('Lire', 'Read')}
                  </button>
                  <a download={f.name} href={f.src} title="Download">
                    <Download />
                  </a>
                  <button
                    type="button"
                    aria-label="Remove"
                    onClick={() =>
                      patch({ files: job.files.filter((_, n) => n !== i) })
                    }
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
              <small className="wide">
                {t(
                  'Lire extrait le texte de l’offre ou du CV sur cet appareil. Pour un PDF scanné, utilisez une capture.',
                  'Read extracts offer or CV text locally. For scanned PDFs use a screenshot.',
                )}
              </small>
            </>
          )}
          {tab === 3 && (
            <>
              <label className="wide">
                {t(
                  'Texte du CV · analyse temporaire',
                  'CV text · temporary analysis',
                )}
                <textarea
                  rows="4"
                  value={cv}
                  onChange={(e) => setCv(e.target.value)}
                />
              </label>
              <div className="wide">
                {skills.length && cv.trim() ? (
                  <>
                    <b>
                      {Math.round(100 * (1 - missing.length / skills.length))}%
                      · {t('mots-clés retrouvés', 'keywords found')}
                    </b>
                    <p>
                      {t('À vérifier', 'Check')}: {missing.join(', ') || '—'}
                    </p>
                  </>
                ) : (
                  t(
                    'Renseignez les compétences dans Offre et collez le CV ici.',
                    'Enter skills under Job and paste your CV here.',
                  )
                )}
              </div>
              <div className="wide">
                <Coach {...{ job, cv, t, patch }} setLetter={replaceLetter} />
                <h3>{t('Préparer l’entretien', 'Interview practice')}</h3>
                <ol className="practiceList">
                  {questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ol>
              </div>
              <button
                type="button"
                className="wide soft"
                onClick={() =>
                  replaceLetter(coverLetter(job, skills, cv, profile.name, t))
                }
              >
                {t('Créer un modèle de lettre', 'Create letter template')}
              </button>
              {letter && (
                <label className="wide">
                  {t(
                    'Lettre sauvegardée avec la candidature',
                    'Draft saved with application',
                  )}
                  <textarea
                    rows="8"
                    value={letter}
                    onChange={(e) => setLetter(e.target.value)}
                  />
                </label>
              )}
            </>
          )}
        </fieldset>
        <footer>
          <button type="button" disabled={busy} onClick={close}>
            {t('Annuler', 'Cancel')}
          </button>
          <button disabled={busy} className="primary">
            {busy ? '…' : t('Enregistrer', 'Save')}
          </button>
        </footer>
      </form>
      {preview && (
        <div className="shade preview">
          <button onClick={() => setPreview(null)}>
            <X /> {t('Fermer', 'Close')}
          </button>
          {preview.src.startsWith('data:image') ? (
            <img src={preview.src} alt={preview.name} />
          ) : (
            <iframe
              title={preview.name}
              src={URL.createObjectURL(
                new Blob(
                  [
                    Uint8Array.from(atob(preview.src.split(',')[1]), (c) =>
                      c.charCodeAt(0),
                    ),
                  ],
                  { type: 'application/pdf' },
                ),
              )}
            />
          )}
        </div>
      )}
    </div>
  )
}
