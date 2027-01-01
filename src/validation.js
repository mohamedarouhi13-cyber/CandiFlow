export function validateJob(job, t) {
  const errors = {}
  if (!job.company?.trim())
    errors.company = t(
      'Indiquez le nom de l’entreprise.',
      'Enter the company name.',
    )
  if (!job.role?.trim())
    errors.role = t('Indiquez l’intitulé du poste.', 'Enter the job title.')
  for (const key of ['url', 'linkedin', 'meeting']) {
    if (!job[key]?.trim()) continue
    try {
      const link = new URL(job[key])
      if (
        !/^https?:$/.test(link.protocol) ||
        !/^https?:\/\/\S+$/i.test(job[key].trim())
      )
        throw Error()
    } catch {
      errors[key] = t(
        'Saisissez une adresse complète avec https:// ou http://.',
        'Use a full URL starting with https:// or http://.',
      )
    }
  }
  if (job.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(job.email.trim()))
    errors.email = t(
      'Exemple : nom@entreprise.com',
      'Example: name@company.com',
    )
  if (job.phone && !/^\+?[0-9 ().-]{6,25}$/.test(job.phone.trim()))
    errors.phone = t(
      'Vérifiez le numéro de téléphone.',
      'Check the phone number.',
    )
  if (job.deadline && job.published && job.deadline < job.published)
    errors.deadline = t(
      'La date limite précède la publication.',
      'Deadline is before publication.',
    )
  if (job.follow && job.applied && job.follow < job.applied)
    errors.follow = t(
      'La relance précède la candidature.',
      'Follow-up is before the application.',
    )
  return errors
}
export function tabFor(name) {
  return ['email', 'phone', 'linkedin', 'meeting', 'follow'].includes(name)
    ? 1
    : 0
}
