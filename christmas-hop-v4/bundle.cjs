const fs = require('fs'),
  read = f => fs.readFileSync(__dirname + '/' + f, 'utf8');
let three = read('three.js').replace(/export\s*\{([^}]*)\};?\s*$/, (_, names) => 'return {' + names.split(',').map(n => n.trim().split(/\s+as\s+/).reverse().join(':')).join(',') + '}})();');
let html = read('shell.html').replace('/*THREE*/', () => '/*' + read('LICENSE-three.txt') + '*/\nvar THREE=(()=>{' + three).replace('/*GAME*/', () => read('game.js'));
fs.writeFileSync(process.argv[2] || 'Christmas-Hop.html', html);
