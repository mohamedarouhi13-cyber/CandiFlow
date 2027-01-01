import React, { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  ExternalLink,
} from 'lucide-react'
import { day, offset, events } from './data'

export function Agenda({ jobs, t, en, edit, mini = false }) {
  const [month, setMonth] = useState(day().slice(0, 7))
  const [selected, select] = useState('')
  const start = new Date(month + '-01T12:00')
  const locale = en ? 'en-GB' : 'fr-FR'
  const change = (n) => {
    start.setMonth(start.getMonth() + n)
    setMonth(day(start).slice(0, 7))
    select('')
  }
  const items = events(jobs)
  const show = mini
    ? items.filter((e) => e.date.slice(0, 10) >= day()).slice(0, 3)
    : items.filter((e) => e.date.startsWith(selected || month))
  const names = [
    t('Entretien', 'Interview'),
    t('Date limite', 'Deadline'),
    t('Relance', 'Follow-up'),
  ]
  return (
    <section className={mini ? 'panel' : 'panel agenda'}>
      <div className="row">
        <h3>
          {mini
            ? t('À suivre', 'Up next')
            : start.toLocaleDateString(locale, {
                month: 'long',
                year: 'numeric',
              })}
        </h3>
        {!mini && (
          <div className="flex">
            <button onClick={() => change(-1)}>
              <ChevronLeft />
            </button>
            <button onClick={() => select('')}>
              {t('Tout le mois', 'Full month')}
            </button>
            <button onClick={() => change(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {!mini && (
        <div className="calendar">
          {(en ? 'Mon Tue Wed Thu Fri Sat Sun' : 'Lun Mar Mer Jeu Ven Sam Dim')
            .split(' ')
            .map((d) => (
              <b key={d}>{d}</b>
            ))}
          {Array.from({ length: 42 }, (_, i) => {
            const date = offset(i - ((start.getDay() + 6) % 7), month + '-01')
            const count = items.filter((e) => e.date.startsWith(date)).length
            return date.startsWith(month) ? (
              <button
                key={i}
                className={
                  date === selected ? 'active' : date === day() ? 'today' : ''
                }
                onClick={() => select(date)}
              >
                {+date.slice(-2)}
                {count > 0 && <em>{count}</em>}
              </button>
            ) : (
              <div key={i} />
            )
          })}
        </div>
      )}
      {!show.length && (
        <p>{t('Aucun rappel prévu.', 'No reminders scheduled.')}</p>
      )}
      {show.map(({ date, job, type }) => (
        <div className="event" key={job.id + type}>
          <button onClick={() => edit(job)}>
            <CalendarDays />
            <div>
              <b>
                {job.company} · {names[type]}
              </b>
              <small className={date.slice(0, 10) < day() ? 'late' : ''}>
                {date.replace('T', ' · ')}
              </small>
            </div>
          </button>
          {!type && /^https?:\/\//i.test(job.meeting) && (
            <a href={job.meeting} target="_blank" rel="noreferrer">
              <ExternalLink />
            </a>
          )}
        </div>
      ))}
    </section>
  )
}

export function Stats({ jobs, t, status }) {
  const [weekly, setWeekly] = useState(true)
  const sent = jobs.filter((j) => j.stage !== 0)
  const rate = (n) =>
    sent.length ? Math.round((n * 100) / sent.length) + '%' : '—'
  const replied = sent.filter((j) => [3, 4, 5, 6].includes(j.stage))
  const sources = [...new Set(sent.map((j) => j.source || '—'))]
    .map((s) => [s, replied.filter((j) => (j.source || '—') === s).length])
    .sort((a, b) => b[1] - a[1])
  const periods = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() + i - 5)
    const start = weekly ? offset((i - 5) * 7 - 6) : day(d).slice(0, 7)
    return [
      weekly ? start.slice(5) : start,
      sent.filter((j) =>
        weekly
          ? j.applied >= start && j.applied <= offset(6, start)
          : j.applied?.startsWith(start),
      ).length,
    ]
  })
  return (
    <div className="split">
      <section className="panel">
        <h3>
          {t('Taux de réponse', 'Response rate')} · {rate(replied.length)}
        </h3>
        <h3>
          {t('Taux d’acceptation', 'Acceptance rate')} ·{' '}
          {rate(sent.filter((j) => j.stage === 5).length)}
        </h3>
        <p>
          {t(
            'Réponses = entretien, test, acceptation ou refus, sur les candidatures envoyées.',
            'Responses count interviews, tests, acceptances and rejections out of submitted applications.',
          )}
        </p>
        {status.map((s, i) => (
          <div key={i} className="bar">
            <span>{s}</span>
            <progress
              max={jobs.length || 1}
              value={jobs.filter((j) => j.stage === i).length}
            />
            <b>{jobs.filter((j) => j.stage === i).length}</b>
          </div>
        ))}
      </section>
      <section className="panel">
        <h3>{t('Envois par période', 'Applications over time')}</h3>
        <button className="soft" onClick={() => setWeekly(!weekly)}>
          {weekly ? t('7 jours', '7 days') : t('Mois', 'Month')} ⇄
        </button>
        {periods.map(([s, n]) => (
          <div className="bar" key={s}>
            <span>{s}</span>
            <progress
              max={Math.max(1, ...periods.map((p) => p[1]))}
              value={n}
            />
            <b>{n}</b>
          </div>
        ))}
        <h3>{t('Réponses par source', 'Responses by source')}</h3>
        {sources.map(([s, n]) => (
          <p key={s}>
            {s} · {n}
          </p>
        ))}
      </section>
    </div>
  )
}
