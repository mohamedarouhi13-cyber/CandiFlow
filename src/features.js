import { day, offset, events, download } from './data.js'

export function tracked(job, previous) {
  if (previous?.stage === job.stage) return job
  const item = { at: new Date().toISOString(), stage: job.stage }
  if (previous) item.from = previous.stage
  return { ...job, timeline: [item, ...(previous?.timeline || [])] }
}
export function weekCount(jobs) {
  const monday = offset(-((new Date().getDay() + 6) % 7))
  return jobs.filter(
    (j) => j.stage && j.applied >= monday && j.applied <= day(),
  ).length
}
export function parseOffer(text, job) {
  const result = {}
  const patterns = {
    salary: /(\d[\d .,]*(?:MAD|DH|€|EUR|USD))/i,
    contract: /\b(CDI|CDD|Stage|Alternance|Freelance)\b/i,
    mode: /(remote|hybride|présentiel)/i,
    source: /(LinkedIn|Indeed|ReKrute|Welcome to the Jungle|Glassdoor)/i,
    phone: /(?:tel|tél|phone)\s*:?\s*(\+?[\d .()-]{9,22})/i,
    skills: null,
  }
  for (const [k, re] of Object.entries(patterns)) {
    if (!re || job[k]) continue
    const hit = text.match(re)?.[1]
    if (hit) result[k] = hit.trim()
  }
  const skills = text.match(
    /\b(?:React(?: Native)?|Angular|Vue(?:\.js)?|Node\.js|JavaScript|TypeScript|PHP|Laravel|Java|SQL|Python|AWS|Figma|Git|Docker|CSS|HTML|Excel|Power BI)\b/gi,
  )
  if (!job.skills && skills) result.skills = [...new Set(skills)].join(', ')
  return result
}
export function alertTime({ date, type }) {
  return type === 0
    ? new Date(date).getTime() - 30 * 60000
    : new Date(date + 'T09:00').getTime()
}
export function calendarFile(jobs, names) {
  const stamp = (date) =>
    date.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const escape = (s) =>
    s
      .replaceAll('\\', '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/[,;]/g, (c) => '\\' + c)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CandiFlow//FR',
    'CALSCALE:GREGORIAN',
  ]
  for (const event of events(jobs)) {
    const { date, job, type } = event
    const start = new Date(type === 0 ? date : date + 'T09:00')
    if (!Number.isFinite(+start)) continue
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + escape(job.id) + '-' + type + '@candiflow.local',
      'DTSTAMP:' + stamp(new Date()),
      'DTSTART:' + stamp(start),
      'DTEND:' + stamp(new Date(+start + 3600000)),
      'SUMMARY:' + escape(names[type] + ' · ' + job.company),
      'DESCRIPTION:' +
        escape(job.role + ' ' + (!type ? job.meeting || '' : '')),
      'BEGIN:VALARM',
      'TRIGGER:-PT30M',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + escape(names[type]),
      'END:VALARM',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR', '')
  download(
    new Blob([lines.join('\r\n')], { type: 'text/calendar' }),
    'CandiFlow.ics',
  )
}
