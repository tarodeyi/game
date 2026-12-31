const fs=require('node:fs')
process.chdir(__dirname)
fs.mkdirSync('dist',{recursive:true})
fs.copyFileSync('index.html','dist/index.html')
