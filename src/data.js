export const stages = [
  'Sauvegardée',
  'Envoyée',
  'En attente',
  'Entretien',
  'Test technique',
  'Acceptée',
  'Refusée',
  'Sans réponse',
]
export const english = [
  'Saved',
  'Applied',
  'Pending',
  'Interview',
  'Technical test',
  'Accepted',
  'Rejected',
  'No response',
]
export const contracts = ['CDI', 'CDD', 'Stage', 'Alternance', 'Freelance']
export const modes = ['Présentiel', 'Hybride', 'Remote']
export function day(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}
export function offset(days, date = day()) {
  const value = new Date(date + 'T12:00')
  value.setDate(value.getDate() + days)
  return day(value)
}
export function fresh() {
  return {
    id: crypto.randomUUID(),
    stage: 1,
    applied: day(),
    files: [],
    favorite: false,
  }
}
// Ignore legacy sample entries without deleting stored files or matching company names.
export function personalJobs(jobs) {
  return jobs.filter((job) => job.demo !== true)
}
export function events(jobs) {
  return jobs
    .flatMap((job) => {
      if ([5, 6].includes(job.stage)) return []
      const follow =
        job.follow ||
        ([1, 2].includes(job.stage) && job.applied
          ? offset(7, job.applied)
          : '')
      return [job.interview, job.stage === 0 ? job.deadline : '', follow]
        .map((date, type) => ({ date, job, type }))
        .filter((e) => e.date)
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}
export function download(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// One atomic snapshot per browser profile. Never overwrite on a failed read.
let revision
let database
function openWorkspace() {
  return (database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('candiflow', 1)
    request.onupgradeneeded = () =>
      request.result.createObjectStore('workspace')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }))
}
export async function workspace(data) {
  const db = await openWorkspace()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('workspace', data ? 'readwrite' : 'readonly')
    const store = tx.objectStore('workspace')
    const check = store.get('revision')
    let request,
      conflict = false
    const next = crypto.randomUUID()
    check.onsuccess = () => {
      if (data && revision !== check.result) {
        conflict = true
        tx.abort()
        return
      }
      if (data) store.put(next, 'revision')
      request = data ? store.put(data, 'main') : store.get('main')
    }
    tx.oncomplete = () => {
      revision = data ? next : check.result
      resolve(request.result)
    }
    tx.onabort = () => reject(conflict ? new Error('stale') : tx.error)
  })
}
export function validate(data) {
  if (
    !Array.isArray(data?.jobs) ||
    !data.profile ||
    typeof data.profile.name !== 'string'
  )
    throw Error()
  if (
    data.locked ||
    (data.profile.goal !== undefined &&
      (!Number.isInteger(data.profile.goal) ||
        data.profile.goal < 1 ||
        data.profile.goal > 100))
  )
    throw Error()
  const ids = new Set()
  for (const j of data.jobs) {
    if (
      typeof j.id !== 'string' ||
      ids.has(j.id) ||
      !Number.isInteger(j.stage) ||
      !stages[j.stage] ||
      !j.company ||
      !j.role ||
      !Array.isArray(j.files)
    )
      throw Error()
    ids.add(j.id)
    if (
      j.timeline !== undefined &&
      (!Array.isArray(j.timeline) ||
        j.timeline.some(
          (e) =>
            !Number.isInteger(e.stage) ||
            !stages[e.stage] ||
            typeof e.at !== 'string' ||
            (e.from != null && !Number.isInteger(e.from)),
        ))
    )
      throw Error()
    if (j.demo !== undefined && typeof j.demo !== 'boolean') throw Error()
    for (const [key, value] of Object.entries(j)) {
      if (
        !['files', 'favorite', 'stage', 'timeline', 'demo'].includes(key) &&
        typeof value !== 'string'
      )
        throw Error()
    }
    for (const f of j.files) {
      if (
        typeof f.name !== 'string' ||
        typeof f.kind !== 'string' ||
        !/^data:(image\/(png|jpeg|webp)|application\/pdf);base64,[a-z0-9+/=]+$/i.test(
          f.src,
        )
      )
        throw Error()
    }
  }
  return data
}
