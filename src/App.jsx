import { Loading, useFeedback } from './Feedback'
import Landing from './Landing'
import Offline from './Offline'
import React, { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Columns3,
  CalendarDays,
  ChartNoAxesColumn,
  Settings,
  Plus,
  Star,
  Paperclip,
  Trash2,
  ExternalLink,
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  CheckCheck,
  HardDrive,
  MessagesSquare,
  Send,
  Trophy,
  FileDown,
  Printer,
} from 'lucide-react'
import {
  workspace,
  validate,
  download,
  day,
  stages,
  english,
  fresh,
  personalJobs,
} from './data'
import { excel } from './tools'
import Editor from './Editor'
import { Agenda, Stats } from './Views'

import Detail from './Detail'
import { Goal, Graph, Reminders } from './Insights'
import { tracked } from './features'
import Lock from './Lock'
import { pack } from './vault'

import { Menu, X } from 'lucide-react'
const empty = { jobs: [], profile: { name: '', dark: false, en: false } }
export default function App() {
  const { notify, report, confirmAction } = useFeedback()
  const [intro, setIntro] = useState(false)
  const [language, setLanguage] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const drawer = React.useRef(null)
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 620px)')
    const reset = () => {
      if (!mobile.matches) drawer.current?.close()
    }
    mobile.addEventListener('change', reset)
    return () => mobile.removeEventListener('change', reset)
  }, [])
  const [page, go] = useState(0)
  const [editing, edit] = useState(null)
  const [filters, setFilters] = useState({})
  const [detail, inspect] = useState(null)
  const [editorTab, setTab] = useState(0)
  const [record, lock] = useState(null)
  const [session, login] = useState(null)
  const view = (j) => inspect(j.id)
  const activate = (current, value) => {
    login(current)
    setData(value)
    lock(null)
  }
  const [more, toggle] = useState(false)
  useEffect(() => {
    workspace()
      .then((value) => {
        if (value?.locked) {
          lock(value)
          return
        }
        setLanguage(!!value?.profile?.en)
        setIntro(!value && !sessionStorage.getItem('cf-entered'))
        setData(value || empty)
      })
      .catch(() => setError('IndexedDB indisponible'))
  }, [])
  if (record) return <Lock record={record} activate={activate} />
  if (!data) return <Loading error={error} />
  const { profile } = data
  const jobs = personalJobs(data.jobs)
  const en = profile.en
  const t = (fr, eng) => (en ? eng : fr)
  const ask = (text) => confirmAction(text, en)
  async function enter() {
    const next = { ...data, profile: { ...profile, en: language } }
    if (language !== !!en && !(await commit(next))) return
    sessionStorage.setItem('cf-entered', '1')
    setIntro(false)
    go(0)
    window.scrollTo(0, 0)
  }
  if (intro) return <Landing en={language} setEn={setLanguage} enter={enter} />
  const status = en ? english : stages
  const pages = [
    t('Vue d’ensemble', 'Overview'),
    t('Candidatures', 'Applications'),
    'Kanban',
    t('Calendrier', 'Calendar'),
    t('Statistiques', 'Statistics'),
    t('Paramètres', 'Settings'),
  ]
  const icons = [
    LayoutDashboard,
    BriefcaseBusiness,
    Columns3,
    CalendarDays,
    ChartNoAxesColumn,
    Settings,
  ]
  async function commit(next) {
    try {
      await workspace(await pack(session, next))
      setData(next)
      setError('')
      return true
    } catch (error) {
      if (error?.message === 'stale') {
        report(
          t(
            'Modifications dans un autre onglet. Rechargez la page.',
            'Another tab changed your data. Reload the page.',
          ),
        )
        return false
      }
      report(
        t(
          'Échec de sauvegarde. Vérifiez l’espace de stockage.',
          'Save failed. Check storage space.',
        ),
      )
      return false
    }
  }
  const update = (patch) =>
    commit({ ...data, profile: { ...profile, ...patch } })
  async function save(job) {
    const exists = jobs.find((j) => j.id === job.id)
    job = tracked(job, exists)
    if (
      await commit({
        ...data,
        jobs: exists
          ? data.jobs.map((j) => (j.id === job.id ? job : j))
          : [job, ...data.jobs],
      })
    ) {
      notify(
        exists
          ? t('Modifications enregistrées', 'Changes saved')
          : t('Candidature ajoutée', 'Application added'),
      )
      edit(null)
      setTab(0)
      setFilters({})
      if (!exists) go(1)
    }
  }
  function change(job, patch) {
    if (!job) return
    if (patch.stage === 0) patch.applied = ''
    else if (patch.stage && !job.applied) patch.applied = day()
    commit({
      ...data,
      jobs: data.jobs.map((j) =>
        job.id === j.id ? tracked({ ...j, ...patch }, j) : j,
      ),
    })
  }
  async function remove(job) {
    if (
      await ask(
        t(
          'Supprimer cette candidature et ses fichiers ?',
          'Delete this application and its files?',
        ),
      )
    )
      if (
        await commit({
          ...data,
          jobs: data.jobs.filter((j) => j.id !== job.id),
        })
      )
        notify(t('Candidature supprimée', 'Application deleted'))
  }
  const filter = (key, value) => setFilters({ ...filters, [key]: value })
  const visible = jobs.filter((job) => {
    const text = [job.company, job.role, job.skills, job.city, job.source]
      .join(' ')
      .toLowerCase()
    return (
      (!filters.star || job.favorite) &&
      text.includes((filters.query || '').toLowerCase()) &&
      ['stage', 'city', 'contract', 'mode', 'skills'].every(
        (k) =>
          !filters[k] ||
          (k === 'skills'
            ? job.skills
                ?.split(/[,;\n]/)
                .map((s) => s.trim())
                .includes(filters[k])
            : String(job[k]) === filters[k]),
      )
    )
  })
  if (filters.sort === 'date')
    visible.sort((a, b) => (b.applied || '').localeCompare(a.applied || ''))
  if (filters.sort === 'salary')
    visible.sort(
      (a, b) =>
        parseFloat(b.salary?.replace(/\s/g, '') || 0) -
        parseFloat(a.salary?.replace(/\s/g, '') || 0),
    )
  function card(j, board = false) {
    const logo = j.files.find((f) => f.kind === 'Logo')
    return (
      <article
        key={j.id}
        draggable={board}
        onDragStart={(e) => e.dataTransfer.setData('text/plain', j.id)}
      >
        <button className="identity" onClick={() => view(j)}>
          {logo ? (
            <img src={logo.src} alt="" />
          ) : (
            <strong className={'tone' + j.stage}>
              {j.company.slice(0, 2).toUpperCase()}
            </strong>
          )}
          <div>
            <b>{j.role}</b>
            <small>
              {[j.company, j.city, j.contract].filter(Boolean).join(' · ')}
            </small>
          </div>
        </button>
        <div className="actions">
          {j.files.length > 0 && (
            <button
              onClick={() => {
                setTab(2)
                edit(j)
              }}
            >
              <Paperclip />
              {j.files.length}
            </button>
          )}
          {/^https?:\/\//i.test(j.url) && (
            <a href={j.url} target="_blank" rel="noreferrer">
              <ExternalLink />
            </a>
          )}
          <select
            aria-label={t('Statut', 'Status') + ' ' + j.company}
            className={'tone' + j.stage}
            value={j.stage}
            onChange={(e) => change(j, { stage: +e.target.value })}
          >
            {status.map((s, i) => (
              <option key={i} value={i}>
                {s}
              </option>
            ))}
          </select>
          <button
            aria-label="Favorite"
            onClick={() => change(j, { favorite: !j.favorite })}
          >
            <Star
              fill={j.favorite ? '#f8ba38' : 'none'}
              color={j.favorite ? '#eaa82a' : 'currentColor'}
            />
          </button>
          <button aria-label="Delete" onClick={() => remove(j)}>
            <Trash2 />
          </button>
        </div>
      </article>
    )
  }
  const metrics = [
    [t('Total', 'Total'), jobs.length, BriefcaseBusiness],
    [t('Envoyées', 'Submitted'), jobs.filter((j) => j.stage).length, Send],
    [status[3], jobs.filter((j) => j.stage === 3).length, MessagesSquare],
    [status[5], jobs.filter((j) => j.stage === 5).length, Trophy],
  ]
  const navigation = (
    <nav>
      <small>{t('ESPACE DE TRAVAIL', 'WORKSPACE')}</small>
      {pages.map((s, i) => {
        const Icon = icons[i]
        return (
          <button
            key={i}
            aria-current={page === i ? 'page' : undefined}
            className={page === i ? 'active' : ''}
            onClick={() => {
              if (drawer.current?.open) drawer.current.close()
              toggle(false)
              go(i)
              setFilters({})
            }}
          >
            <Icon />
            {s}
          </button>
        )
      })}
    </nav>
  )
  const add = (
    <button
      className="primary addJob"
      aria-label={t('Nouvelle candidature', 'New application')}
      onClick={() => edit(fresh())}
    >
      <Plus />
      <span>{t('Nouvelle candidature', 'New application')}</span>
    </button>
  )
  return (
    <div
      className={profile.dark ? 'shell dark' : 'shell'}
      lang={en ? 'en' : 'fr'}
    >
      <aside>
        <header>
          <i>
            <CheckCheck />
          </i>
          <button
            className="brandHome"
            title={t('Page de présentation', 'Welcome page')}
            onClick={() => {
              setLanguage(!!en)
              setIntro(true)
            }}
          >
            CandiFlow
          </button>
          <button
            className="menuButton"
            aria-haspopup="dialog"
            aria-label={t('Ouvrir le menu', 'Open menu')}
            onClick={() => drawer.current.showModal()}
          >
            <Menu />
          </button>
        </header>
        {navigation}
        <dialog
          ref={drawer}
          className="mobileDrawer"
          aria-label={t('Navigation principale', 'Main navigation')}
          onClick={(e) => {
            if (e.target === drawer.current) drawer.current.close()
          }}
        >
          <div className="drawerBody">
            <div className="row">
              <b>Menu</b>
              <button
                className="menuButton"
                aria-label={t('Fermer le menu', 'Close menu')}
                onClick={() => drawer.current.close()}
              >
                <X />
              </button>
            </div>
            {navigation}
          </div>
        </dialog>
        <div className="rail">
          <Goal {...{ jobs, t, profile, update }} />
        </div>
        <div className="local">
          <HardDrive />
          {profile.name || t('Espace local', 'Local workspace')}
          <small>{t('Sur ce navigateur', 'In this browser')}</small>
        </div>
      </aside>
      <main>
        <div className="viewMotion" key={page} />
        <Reminders {...{ jobs, t, profile, update }} compact />
        <div className="row heading">
          <div>
            <small>
              {new Date().toLocaleDateString(en ? 'en-GB' : 'fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </small>
            <h1>{pages[page]}</h1>
          </div>
          <div className="flex">
            {session && <Lock session={session} t={t} />}
            {add}
          </div>
        </div>
        {page === 0 && (
          <div className="metrics">
            {metrics.map(([s, n, Icon], i) => (
              <section key={i}>
                <Icon />
                <small>{s}</small>
                <b>{n}</b>
              </section>
            ))}
          </div>
        )}
        {page === 0 && (
          <div className="smallGoal">
            <Goal {...{ jobs, t, profile, update }} />
          </div>
        )}
        {page === 0 && !!jobs.length && (
          <div className="overview">
            <Graph {...{ jobs, t, en, view }} />
            <Agenda {...{ jobs, t, en }} edit={view} mini />
          </div>
        )}
        {page === 0 && !!jobs.length && (
          <div className="split home">
            <section className="panel">
              <div className="row">
                <h3>{t('Ajouts récents', 'Recently added')}</h3>
                <button className="link" onClick={() => go(1)}>
                  {t('Tout voir', 'View all')}
                  <ArrowUpRight />
                </button>
              </div>
              {jobs.slice(0, 5).map((j) => card(j))}
            </section>
          </div>
        )}
        {page <= 2 && !jobs.length && (
          <section className="welcome">
            <div>
              <small>
                {t('BIENVENUE SUR CANDIFLOW', 'WELCOME TO CANDIFLOW')}
              </small>
              <h2>
                {t(
                  'Votre prochaine opportunité commence ici.',
                  'Your next opportunity starts here.',
                )}
              </h2>
              <p>
                {t(
                  'Gardez l’offre, vos captures et les échanges avec chaque entreprise au même endroit.',
                  'Keep each job post, screenshots and conversation together.',
                )}
              </p>
              <button className="soft" onClick={() => edit(fresh())}>
                <Plus />
                {t('Ajouter une candidature', 'Add an application')}
              </button>
            </div>
            <div className="art" aria-hidden="true">
              <div>
                <CheckCheck />
                <b>CandiFlow</b>
              </div>
            </div>
          </section>
        )}
        {(page === 1 || page === 2) && !!jobs.length && (
          <>
            <div className="toolbar tools">
              <label className="search">
                <Search />
                <input
                  placeholder={t(
                    'Entreprise, poste, compétence…',
                    'Company, role, skill…',
                  )}
                  value={filters.query || ''}
                  onChange={(e) => filter('query', e.target.value)}
                />
              </label>
              <button
                className={filters.star ? 'active' : ''}
                onClick={() => filter('star', !filters.star)}
              >
                <Star />
                {t('Favoris', 'Favorites')}
              </button>
              <button
                aria-expanded={more}
                className={more ? 'active' : ''}
                onClick={() => toggle(!more)}
              >
                <SlidersHorizontal />
                {t('Filtres', 'Filters')}
              </button>
              <button
                onClick={async () => {
                  try {
                    await excel(visible, en)
                    notify(t('Export Excel prêt', 'Excel export ready'))
                  } catch {
                    report(
                      t(
                        'Export impossible. Réessayez.',
                        'Export failed. Please retry.',
                      ),
                    )
                  }
                }}
              >
                <FileDown />
                Excel
              </button>
              <button onClick={() => window.print()}>
                <Printer />
                PDF
              </button>
            </div>
            {more && (
              <div className="toolbar filters">
                {['stage', 'city', 'contract', 'mode', 'skills', 'sort'].map(
                  (key, i) => {
                    const options =
                      key === 'stage'
                        ? status
                        : key === 'sort'
                          ? ['date', 'salary']
                          : [
                              ...new Set(
                                jobs
                                  .flatMap((j) =>
                                    key === 'skills'
                                      ? j.skills
                                          ?.split(/[,;\n]/)
                                          .map((s) => s.trim())
                                      : j[key],
                                  )
                                  .filter(Boolean),
                              ),
                            ]
                    return (
                      <select
                        key={key}
                        value={filters[key] || ''}
                        onChange={(e) => filter(key, e.target.value)}
                      >
                        <option value="">
                          {t(
                            [
                              'Statut',
                              'Ville',
                              'Contrat',
                              'Mode',
                              'Compétence',
                              'Tri',
                            ][i],
                            [
                              'Status',
                              'City',
                              'Contract',
                              'Mode',
                              'Skill',
                              'Sort',
                            ][i],
                          )}
                        </option>
                        {options.map((s, n) => (
                          <option key={s} value={key === 'stage' ? n : s}>
                            {key === 'sort'
                              ? t(
                                  ['Date ↓', 'Salaire ↓'][n],
                                  ['Date ↓', 'Salary ↓'][n],
                                )
                              : s}
                          </option>
                        ))}
                      </select>
                    )
                  },
                )}
                <button className="link" onClick={() => setFilters({})}>
                  {t('Réinitialiser', 'Clear')}
                </button>
              </div>
            )}
            {page === 1 ? (
              <section className="panel">
                <h3>
                  {visible.length} {pages[1].toLowerCase()}
                </h3>
                {!visible.length && (
                  <p>
                    {t(
                      'Aucun résultat. Modifiez vos filtres.',
                      'No matches. Try changing your filters.',
                    )}
                  </p>
                )}
                {visible.map((j) => card(j))}
              </section>
            ) : (
              <div className="board">
                {status.map((s, i) => (
                  <div
                    key={i}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      change(
                        jobs.find(
                          (j) => j.id === e.dataTransfer.getData('text/plain'),
                        ),
                        { stage: i },
                      )
                    }}
                  >
                    <h3>
                      <span>{s}</span>
                      <small className={'tone' + i}>
                        {visible.filter((j) => j.stage === i).length}
                      </small>
                    </h3>
                    {visible
                      .filter((j) => j.stage === i)
                      .map((j) => card(j, true))}
                  </div>
                ))}
              </div>
            )}
            <div className="printOnly">
              {visible.map((j) => (
                <p key={j.id}>
                  {[
                    j.company,
                    j.role,
                    status[j.stage],
                    j.applied,
                    j.city,
                    j.salary,
                    j.url,
                  ]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
              ))}
            </div>
          </>
        )}
        {page === 3 && (
          <>
            <Reminders {...{ jobs, t, profile, update }} />
            <Agenda {...{ jobs, t, en }} edit={view} />
          </>
        )}
        {page === 4 && (
          <>
            <Graph {...{ jobs, t, en, view }} />
            <Stats {...{ jobs, t, status }} />
          </>
        )}
        {page === 5 && (
          <section className="panel settings">
            <h3>{t('Profil local', 'Local profile')}</h3>
            <label>
              {t('Nom', 'Name')}
              <input
                defaultValue={profile.name}
                onBlur={(e) => update({ name: e.target.value })}
              />
            </label>
            <div className="flex">
              <button
                className="soft"
                onClick={() => update({ dark: !profile.dark })}
              >
                {profile.dark
                  ? t('Mode clair', 'Light mode')
                  : t('Mode sombre', 'Dark mode')}
              </button>
              <button className="soft" onClick={() => update({ en: !en })}>
                {en ? 'Français' : 'English'}
              </button>
            </div>
            <Offline t={t} />
            <Lock {...{ data, session, activate, t }} />
            <h3>{t('Données et fichiers', 'Data and files')}</h3>
            <p>
              {t(
                'Stockage local dans ce navigateur. La sauvegarde contient vos documents en clair. Gardez-la en lieu sûr.',
                'Stored in this browser. Backups include unencrypted documents. Store securely.',
              )}
            </p>
            <button
              className="primary"
              onClick={() =>
                download(
                  new Blob([JSON.stringify({ ...data, jobs })], {
                    type: 'application/json',
                  }),
                  'CandiFlow-' + day() + '.json',
                )
              }
            >
              {t('Sauvegarder tout', 'Back up everything')}
            </button>
            <label>
              {t('Restaurer une sauvegarde', 'Restore a backup')}
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files[0]
                  e.target.value = ''
                  if (!file) return
                  try {
                    const next = validate(JSON.parse(await file.text()))
                    if (
                      await ask(
                        t(
                          'Remplacer toutes les données ?',
                          'Replace all data?',
                        ),
                      )
                    )
                      if (await commit(next))
                        notify(t('Sauvegarde restaurée', 'Backup restored'))
                  } catch {
                    report(t('Sauvegarde invalide', 'Invalid backup'))
                  }
                }}
              />
            </label>
            <button
              className="late"
              onClick={async () => {
                if (
                  await ask(
                    t(
                      'Effacer toutes les candidatures et pièces jointes ?',
                      'Clear all applications and attachments?',
                    ),
                  )
                )
                  commit({ ...data, jobs: [] })
              }}
            >
              <Trash2 />
              {t('Effacer les candidatures', 'Clear applications')}
            </button>
          </section>
        )}
      </main>
      {jobs.some((j) => j.id === detail) && (
        <Detail
          job={jobs.find((j) => j.id === detail)}
          {...{ status, t, en, change }}
          close={() => inspect(null)}
          edit={(j, tab = 0) => {
            inspect(null)
            setTab(tab)
            edit(j)
          }}
        />
      )}
      {editing && (
        <Editor
          {...{ t, status, profile, save }}
          initial={editing}
          startTab={editorTab}
          close={() => {
            edit(null)
            setTab(0)
          }}
        />
      )}
    </div>
  )
}
