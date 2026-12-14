const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')

// Modules share the same scene and input state. Keep their initialization order.
const modules = [
  'base', 'walls', 'grounds', 'gate', 'side', 'statue', 'park', 'town',
  'icons', 'points', 'motion', 'game', 'hoops', 'weather', 'optics', 'app', 'cinema'
]
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
const source = modules.map(name => read('src/' + name + '.js')).join('\n')
const script = esbuild.buildSync({
  stdin: { contents: source, resolveDir: __dirname },
  bundle: true,
  minify: true,
  write: false,
  target: 'es2020',
  legalComments: 'none',
  charset: 'utf8'
}).outputFiles[0].text
const template = read('src/index.html')
const marker = '/*APP*/'
if (template.split(marker).length !== 2) throw Error('Expected one script insertion point')
const html = template.replace(marker, () =>
  '/*\n' + read('THREE-LICENSE.txt') + '*/\n' + script.replace(/<\/script/gi, '<\\/script')
)
const output = path.resolve(__dirname, '../../source/baiquan/index.html')
if (process.argv.includes('--check')) {
  if (fs.readFileSync(output, 'utf8') !== html) {
    console.error('The campus page differs from the build. Run npm run build.')
    process.exitCode = 1
  } else {
    console.log('Verified ' + output + ' against the source files.')
  }
} else {
  fs.mkdirSync(path.dirname(output), { recursive: true })
  fs.writeFileSync(output, html)
  console.log('Built ' + output)
}
