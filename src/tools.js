import { download, day, stages, english } from './data'
export async function scan(src) {
  const { createWorker } = await import('tesseract.js')
  const base = location.origin + '/ocr/'
  const worker = await createWorker(['fra', 'eng'], 1, {
    workerPath: base + 'worker.min.js',
    langPath: base,
    corePath: base + 'core.wasm.js',
  })
  try {
    return (await worker.recognize(src)).data.text
  } finally {
    await worker.terminate()
  }
}
export async function pdfText(src) {
  const pdf = await import('pdfjs-dist')
  pdf.GlobalWorkerOptions.workerSrc = (
    await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ).default
  const doc = await pdf.getDocument({
    data: Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0)),
    isEvalSupported: false,
  }).promise
  try {
    let text = ''
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n)
      text +=
        (await page.getTextContent()).items.map((i) => i.str).join(' ') + ' '
    }
    return text.trim()
  } finally {
    await doc.destroy()
  }
}
export async function excel(jobs, en) {
  const { default: Excel } = await import('exceljs')
  const book = new Excel.Workbook()
  const sheet = book.addWorksheet('CandiFlow')
  const keys = [
    'company',
    'role',
    'stage',
    'city',
    'contract',
    'mode',
    'salary',
    'source',
    'url',
    'applied',
    'deadline',
    'interview',
    'follow',
    'skills',
    'contact',
    'email',
    'phone',
    'notes',
  ]
  sheet.columns = keys.map((key, i) => ({
    key,
    width: 24,
    header: en
      ? key
      : [
          'Entreprise',
          'Poste',
          'Statut',
          'Ville',
          'Contrat',
          'Mode',
          'Salaire',
          'Source',
          'Lien',
          'Envoi',
          'Limite',
          'Entretien',
          'Relance',
          'Compétences',
          'Contact',
          'Email',
          'Téléphone',
          'Notes',
        ][i],
  }))
  jobs.forEach((j) =>
    sheet.addRow({ ...j, stage: (en ? english : stages)[j.stage] }),
  )
  sheet.getRow(1).font = { bold: true, color: { argb: 'FF5145CD' } }
  sheet.autoFilter = 'A1:R1'
  download(
    new Blob([await book.xlsx.writeBuffer()]),
    'CandiFlow-' + day() + '.xlsx',
  )
}
