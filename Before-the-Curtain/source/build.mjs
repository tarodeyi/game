import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('./',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
const css=await read('style.css');
let html=await read('index.html');
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+css+'\n</style>') ;
for(const file of ['score.js','stage.js','music.js','game.js']){
  const js=await read(file);html=html.replace('<script src="'+file+'"></script>',()=>'<script>\n'+js+'\n</script>');
}
await writeFile(new URL('Play.html',root),html);

