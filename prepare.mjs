import { mkdirSync, copyFileSync } from 'node:fs'
mkdirSync('public/ocr', { recursive: true })
for (const lang of ['fra', 'eng']) {
  copyFileSync(
    'node_modules/@tesseract.js-data/' +
      lang +
      '/4.0.0_best_int/' +
      lang +
      '.traineddata.gz',
    'public/ocr/' + lang + '.traineddata.gz',
  )
}
copyFileSync(
  'node_modules/tesseract.js/dist/worker.min.js',
  'public/ocr/worker.min.js',
)
copyFileSync(
  'node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',
  'public/ocr/core.wasm.js',
)
