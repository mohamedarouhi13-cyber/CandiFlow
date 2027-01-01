export function matchingSkills(skills, cv) {
  const text = cv.toLowerCase()
  return skills.filter((skill) => {
    const term = skill.trim().toLowerCase()
    if (!term) return false
    let i = text.indexOf(term)
    while (i !== -1) {
      const before = text[i - 1] || '',
        after = text[i + term.length] || ''
      if (!/[\p{L}\d_]/u.test(before) && !/[\p{L}\d_+#]/u.test(after))
        return true
      i = text.indexOf(term, i + 1)
    }
    return false
  })
}
export function practiceQuestions(job, skills, missing, t) {
  const role = job.role || t('ce poste', 'this position')
  const company = job.company || t('notre équipe', 'our team')
  const found = skills.filter((s) => !missing.includes(s))
  const [first, second] = found.length ? found : skills
  const questions = [
    t(
      'Que souhaitez-vous apporter à ' +
        company +
        ' au poste de ' +
        role +
        ' ?',
      'What would you bring to ' + company + ' as ' + role + '?',
    ),
    first
      ? t(
          'Comment vérifieriez-vous la qualité d’un livrable réalisé avec ' +
            first +
            ' ?',
          'How would you check the quality of work done with ' + first + '?',
        )
      : t(
          'Décrivez une difficulté concrète rencontrée sur un projet.',
          'Describe a concrete challenge you faced on a project.',
        ),
    second
      ? t(
          'Dans quel cas choisiriez-vous une alternative à ' + second + ' ?',
          'When would you choose an alternative to ' + second + '?',
        )
      : t(
          'Comment avez-vous mesuré le résultat de votre travail ?',
          'How did you measure the impact of your work?',
        ),
    missing.length
      ? t(
          'Comment monteriez-vous en compétence sur ' +
            missing[0] +
            ' durant le premier mois ?',
          'How would you learn ' + missing[0] + ' during the first month?',
        )
      : t(
          'Comment arbitrez-vous entre qualité et délai de livraison ?',
          'How do you balance quality with delivery deadlines?',
        ),
    job.mode === 'Remote'
      ? t(
          'Comment signalez-vous un blocage à une équipe à distance ?',
          'How do you raise a blocker with a remote team?',
        )
      : t(
          'Quelles questions poseriez-vous à ' +
            company +
            ' sur les priorités du poste ?',
          'What would you ask ' +
            company +
            ' about the priorities of this role?',
        ),
  ]
  return questions
}
export function coverLetter(job, skills, cv, name, t) {
  const role = job.role || t('[poste]', '[position]'),
    company = job.company || t('[entreprise]', '[company]')
  const matched = matchingSkills(skills, cv).slice(0, 4).join(', ')
  const salutation = job.contact
    ? t('Bonjour ', 'Hello ') + job.contact + ','
    : t('Madame, Monsieur,', 'Dear hiring team,')
  const topic = matched
    ? t(
        'Mon CV présente notamment mes compétences en ' +
          matched +
          '. Je serais heureux de vous expliquer comment je les mettrais au service de votre équipe.',
        'My CV highlights ' +
          matched +
          '. I would welcome a chance to discuss how I could apply these skills in your team.',
      )
    : t(
        'Je souhaite vous présenter les projets qui m’ont préparé à ce poste et échanger sur vos priorités.',
        'I would like to share the projects that prepared me for this position and learn about your priorities.',
      )
  return [
    salutation,
    t(
      'Je vous adresse ma candidature au poste de ' +
        role +
        ' chez ' +
        company +
        (job.source ? ', publié sur ' + job.source : '') +
        '.',
      'I am applying for the ' +
        role +
        ' position at ' +
        company +
        (job.source ? ', advertised on ' + job.source : '') +
        '.',
    ),
    topic,
    t(
      'Je reste disponible pour un entretien et vous remercie pour votre attention.',
      'Thank you for considering my application. I am available for an interview at your convenience.',
    ),
    t('Cordialement,', 'Best regards,') + '\n' + name,
  ].join('\n\n')
}
