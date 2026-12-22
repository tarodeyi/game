from pathlib import Path
import json,os,base64,gzip,re,io
from fontTools.ttLib import TTFont
from PIL import Image
os.chdir(Path(__file__).resolve().parent)
def enc(x):return base64.b64encode(x).decode()
def packed(x):return '\n'.join(re.findall('.{1,160}',enc(gzip.compress(x,mtime=0))))
def pic(n):
 a=Image.open('assets/'+n+'.webp');a.thumbnail((1120,850));out=io.BytesIO();a.save(out,format='WEBP',quality=68);return enc(out.getvalue())
font=TTFont('assets/brush.ttf');font.recalcTimestamp=False;font['head'].modified=3880750792;font.flavor='woff';o=io.BytesIO();font.save(o)
html=Path('src/template.html').read_text(encoding='utf-8')
html='<!DOCTYPE html>\n<html lang="zh-CN"><head>'+html.split('<html lang="zh-CN">')[1].replace('</style>','</style></head>')
html=html.replace('{{CSS}}',Path('src/styles.css').read_text(encoding='utf-8').replace('font/ttf','font/woff').replace('{{FONT}}',enc(o.getvalue())))
js='\n'.join(f.read_text(encoding='utf-8') for f in sorted(Path('src').glob('*.js')))
js=js.replace('{{MOON}}',pic('moon')).replace('{{PEAKS}}',pic('peaks')).replace('{{BANK}}',Path('assets/bank.json').read_text(encoding='utf-8'))
tracks=[enc(Path(f'assets/music/{i}.mp3').read_bytes()) for i in range(8)]
js=js.replace('{{MUSIC}}', '['+',\n'.join('`'+'\n'.join(re.findall('.{1,240}',x))+'`' for x in tracks)+']')
html=html.replace('笛箫篇 · 问剑','横版 · 笛箫篇').replace('踏歌行 · 笛箫篇','踏歌行 · 横版问剑')
html=html.replace('<script>{{ENGINE}}</script>','''<script>
async function unpack(encoded){
 const data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
 return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
}
async function boot(){
 let engine=document.createElement('script')
 engine.text=await unpack(`'''+packed(Path('vendor/three.min.js').read_bytes())+'''`)
 document.head.appendChild(engine)
''').replace('<script>{{GAME}}</script>',js+'''\n}
boot().catch(e=>document.getElementById('songname').textContent='加载失败 '+e.message)
</script>''')
html=html.replace('{{OFL}}',Path('assets/OFL.txt').read_text(encoding='utf-8')).replace('{{MIT}}',Path('vendor/Three-LICENSE.txt').read_text(encoding='utf-8'))
Path('Tagexing-Side.html').write_bytes(html.encode('utf-8'))
print(len(html.encode()))
