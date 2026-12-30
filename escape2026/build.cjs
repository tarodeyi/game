const fs = require('node:fs')
const path = require('node:path')
process.chdir(__dirname)
const modules = path.resolve('node_modules')
const esbuild = require('esbuild')
const bundle = esbuild.buildSync({
  entryPoints: ['game.js'], nodePaths: [modules], bundle: true, minify: true, write: false,
  target: 'es2020', legalComments: 'inline'
}).outputFiles[0].text
const template = fs.readFileSync('shell.html','utf8')
const license = fs.readFileSync(modules + '/three/LICENSE','utf8')
const suite=fs.readFileSync('year.mp3').toString('base64')
const music=fs.readFileSync('midnight.mp3').toString('base64')
const skills=fs.readFileSync('skills.mp3').toString('base64')
const impacts=fs.readFileSync('smash.mp3').toString('base64')
fs.writeFileSync('index.html',template.replace('<!--bundle-->', () =>
  '<!--'+license+'-->\n<script>const yearTrack="'+suite+'",skillTrack="'+skills+'",themeTrack="'+music+'",impactTrack="'+impacts+'";'+bundle.replace(/<\/script/gi,'<\\/script')+'</script>'))
