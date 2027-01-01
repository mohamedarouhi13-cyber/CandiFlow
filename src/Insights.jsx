import React, { useState, useEffect } from 'react'
import {
  ArrowUpRight,
  CalendarPlus,
  Bell,
  Target,
  Check,
  ChevronRight,
} from 'lucide-react'
import { day, offset, events } from './data'
import { weekCount, calendarFile, alertTime } from './features'

export function Goal({ jobs, t, profile, update }) {
  const [open, set] = useState(false)
  const count = weekCount(jobs),
    goal = profile.goal || 5
  return (
    <section className="goal">
      <div className="row">
        <Target />
        <button onClick={() => set(!open)}>
          {t('Modifier', 'Edit')}
          <ArrowUpRight />
        </button>
      </div>
      <h3>{t('Objectif de la semaine', 'Weekly goal')}</h3>
      {open ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            update({ goal: +e.target.goal.value })
            set(false)
          }}
          className="flex"
        >
          <input
            name="goal"
            min="1"
            max="100"
            type="number"
            required
            defaultValue={goal}
          />
          <button>
            <Check />
          </button>
        </form>
      ) : (
        <>
          <div>
            <b>{count}</b> / {goal} {t('envois', 'applications')}
          </div>
          <progress max={goal} value={count} />
          <small>
            {count >= goal
              ? t('Objectif atteint !', 'Goal reached!')
              : t(
                  'Encore ' + (goal - count) + ' avant dimanche soir.',
                  goal - count + ' more by Sunday night.',
                )}
          </small>
        </>
      )}
    </section>
  )
}
export function Graph({ jobs, t, en, view }) {
  const [range, set] = useState(7)
  const [selected, select] = useState(null)
  const points = Array.from({ length: range === 7 ? 7 : 6 }, (_, i) => {
    const start = range === 7 ? offset(i - 6) : offset((i - 5) * 7 - 6)
    const end = range === 7 ? start : offset(6, start)
    const group = jobs.filter(
      (j) => j.stage && j.applied >= start && j.applied <= end,
    )
    return {
      start,
      end,
      group,
      label: new Date(start + 'T12:00').toLocaleDateString(
        en ? 'en-GB' : 'fr-FR',
        range === 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' },
      ),
    }
  })
  const max = Math.max(1, ...points.map((p) => p.group.length))
  const current = points[selected]
  return (
    <section className="graph">
      <div className="row">
        <h3>{t('Rythme des envois', 'Application activity')}</h3>
        <select
          aria-label="Period"
          value={range}
          onChange={(e) => {
            set(+e.target.value)
            select(null)
          }}
        >
          <option value="7">{t('7 jours', '7 days')}</option>
          <option value="42">{t('6 semaines', '6 weeks')}</option>
        </select>
      </div>
      <div className="bars">
        {points.map(({ label, group, start }, i) => (
          <button
            key={start}
            aria-pressed={i === selected}
            onClick={() => select(i === selected ? null : i)}
          >
            <b>{group.length}</b>
            <i style={{ height: 4 + (group.length / max) * 90 }} />
            <small>{label}</small>
          </button>
        ))}
      </div>
      {current ? (
        <div className="flex">
          <small>
            {current.start} · {current.end} · {current.group.length}
          </small>
          {current.group.map((j) => (
            <button key={j.id} onClick={() => view(j)}>
              {j.company}
              <ChevronRight />
            </button>
          ))}
        </div>
      ) : (
        <small>
          {t(
            'Sélectionnez une barre pour voir les entreprises.',
            'Select a bar to see companies.',
          )}
        </small>
      )}
    </section>
  )
}
export function Reminders({ jobs, profile, update, t, compact = false }) {
  const names = [
    t('Entretien', 'Interview'),
    t('Date limite', 'Deadline'),
    t('Relance', 'Follow-up'),
  ]
  const [msg, set] = useState('')
  useEffect(() => {
    if (
      !compact ||
      !profile.alerts ||
      window.Notification?.permission !== 'granted'
    )
      return
    const check = () =>
      events(jobs).forEach(async (e) => {
        const delta = Date.now() - alertTime(e)
        if (delta < 0 || delta >= (e.type === 0 ? 30 : 900) * 60000) return
        const key = ['cf-reminder', e.job.id, e.type, e.date].join('-')
        try {
          if (!localStorage.getItem(key)) {
            const title = names[e.type] + ' · ' + e.job.company
            const options = {
              body: e.job.role + ' · ' + e.date.replace('T', ' '),
              tag: key,
            }
            const registration =
              await navigator.serviceWorker?.getRegistration()
            if (registration?.active)
              await registration.showNotification(title, options)
            else new Notification(title, options)
            localStorage.setItem(key, '1')
          }
        } catch {}
      })
    check()
    const timer = setInterval(check, 30000)
    return () => clearInterval(timer)
  }, [jobs, profile, compact])
  if (compact) return null
  async function enable() {
    if (profile.alerts) {
      update({ alerts: false })
      set('')
      return
    }
    try {
      if ((await Notification.requestPermission()) === 'granted') {
        update({ alerts: true })
        set('')
        return
      }
    } catch {}
    set(
      t(
        'Notifications indisponibles ou bloquées. Vérifiez les permissions.',
        'Notifications unavailable or blocked. Check permissions.',
      ),
    )
  }
  return (
    <section className="reminders">
      <div className="flex">
        <button className="soft" onClick={enable}>
          <Bell />
          {profile.alerts
            ? t('Désactiver les rappels', 'Disable reminders')
            : t('Activer les rappels', 'Enable reminders')}
        </button>
        <button
          disabled={!events(jobs).length}
          onClick={() => calendarFile(jobs, names)}
        >
          <CalendarPlus />
          {t('Exporter le calendrier', 'Export calendar')} (.ics)
        </button>
      </div>
      <small>
        {t(
          'Onglet ouvert : entretien 30 min avant, échéances et relances à 9 h. Importez le fichier .ics dans votre agenda pour les rappels hors application.',
          'While open: interviews 30 min early, deadlines and follow-ups at 9 am. Import the .ics file into your calendar for external reminders.',
        )}
      </small>
      {msg && <p>{msg}</p>}
    </section>
  )
}
