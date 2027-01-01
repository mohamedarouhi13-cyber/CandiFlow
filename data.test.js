import test from 'node:test'
import assert from 'node:assert/strict'
import { events, validate, personalJobs, offset } from './src/data.js'
test('Relance à J+7 et passage à la nouvelle année', () => {
  assert.equal(
    events([{ stage: 1, applied: '2026-12-29' }])[0].date,
    '2027-01-05',
  )
  assert.equal(offset(1, '2028-02-28'), '2028-02-29')
})
test('Relance personnalisée et dossiers clôturés', () => {
  const job = { stage: 2, applied: '2027-01-01', follow: '2027-01-16' }
  assert.equal(events([job])[0].date, job.follow)
  assert.deepEqual(
    events([
      { ...job, stage: 5 },
      { ...job, stage: 6 },
    ]),
    [],
  )
})
test('Restauration et contrôle des doublons', () => {
  const jobs = fixtures()
  const profile = { name: 'Test' }
  assert.equal(validate({ jobs, profile }).jobs.length, 6)
  assert.throws(() => validate({ jobs: [jobs[0], jobs[0]], profile }))
  assert.throws(() =>
    validate({ jobs: [{ ...jobs[0], files: [{ src: 'bad' }] }], profile }),
  )
})
import { parseOffer, tracked, weekCount, alertTime } from './src/features.js'
import { createVault, pack, unlock } from './src/vault.js'
import { day } from './src/data.js'
test('Status transitions and legacy backups', () => {
  const job = fixtures()[0]
  const newer = tracked({ ...job, stage: 5 }, job)
  assert.equal(newer.timeline[0].from, 3)
  assert.equal(tracked(newer, newer).timeline.length, 1)
  validate({ jobs: [newer], profile: { name: 'Demo' } })
  assert.throws(() =>
    validate({
      jobs: [{ ...newer, timeline: [{}] }],
      profile: { name: 'Demo' },
    }),
  )
})
test('Offer extraction preserves manually entered fields', () => {
  const parsed = parseOffer('CDI · React · CSS · 9000 MAD · LinkedIn', {
    contract: 'CDD',
  })
  assert.equal(parsed.salary, '9000 MAD')
  assert.equal(parsed.contract, undefined)
  assert.equal(parsed.skills, 'React, CSS')
})
test('Weekly goal counts submitted jobs only', () => {
  assert.equal(
    weekCount([
      { stage: 0, applied: day() },
      { stage: 3, applied: day() },
      { stage: 1, applied: offset(-8) },
    ]),
    1,
  )
})
test('Interview reminder 30 minutes before the meeting', () => {
  const date = '2027-03-02T10:00'
  assert.equal(alertTime({ date, type: 0 }), +new Date('2027-03-02T09:30'))
})
test('Local workspace unlock and recovery', async () => {
  const { session, code } = await createVault('example-long-password')
  const data = { jobs: fixtures(), profile: { name: 'test' } }
  const record = await pack(session, data)
  await assert.rejects(unlock(record, 'wrong password'))
  const result = await unlock(record, code, 'example-next-password')
  const updated = await pack(result.session, result.data)
  assert.deepEqual((await unlock(updated, 'example-next-password')).data, data)
  await assert.rejects(unlock(updated, 'example-long-password'))
})

import { validateJob, tabFor } from './src/validation.js'
import {
  coverLetter,
  matchingSkills,
  practiceQuestions,
} from './src/practice.js'
const fr = (fr, en) => fr
test('Validation across tabs and non-HTTP links', () => {
  const errors = validateJob(
    {
      company: ' ',
      role: 'Dev',
      email: 'wrong',
      url: 'javascript:void(0)',
      published: '2027-01-02',
      deadline: '2027-01-01',
    },
    fr,
  )
  assert.deepEqual(Object.keys(errors), ['company', 'url', 'email', 'deadline'])
  assert.equal(tabFor('email'), 1)
  assert.equal(tabFor('url'), 0)
  assert.deepEqual(
    validateJob(
      {
        company: 'Studio',
        role: 'Dev',
        url: 'https://example.org',
        email: 'demo@example.org',
      },
      fr,
    ),
    {},
  )
})
test('Skill matching avoids Java in JavaScript and C in C++', () => {
  assert.deepEqual(
    matchingSkills(
      ['Java', 'JavaScript', 'C', 'C++', 'React'],
      'JavaScript, C++, React.js',
    ),
    ['JavaScript', 'C++', 'React'],
  )
})
test('Local preparation uses submitted facts without adding missing skills to letter', () => {
  const job = {
    role: 'Web Developer',
    company: 'Atlas',
    contact: 'Sara',
    mode: 'Remote',
  }
  const letter = coverLetter(job, ['React', 'Vue'], 'React', 'Amine', fr)
  assert.match(letter, /Sara/)
  assert.match(letter, /React/)
  assert.doesNotMatch(letter, /Vue/)
  const questions = practiceQuestions(job, ['React', 'Vue'], ['Vue'], fr)
  assert.equal(questions.length, 5)
  assert.match(questions[3], /Vue/)
})

function fixtures() {
  return Array.from({ length: 6 }, (_, i) => ({
    id: String(i),
    role: 'Test',
    company: 'Test',
    stage: 3,
    files: [],
  }))
}
test('Legacy samples are excluded without modifying personal records', () => {
  const [a, b] = fixtures()
  a.demo = true
  assert.deepEqual(personalJobs([a, b]), [b])
  assert.equal(a.demo, true)
})
