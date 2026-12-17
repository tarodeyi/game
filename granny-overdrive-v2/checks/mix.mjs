import { createRequire } from "node:module";
import fs from "node:fs";
import assert from "node:assert/strict";
import sounds from "../src/voice.js";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const b = await chromium.launch();
try {
  const p = await b.newPage();
  let src = fs
    .readFileSync("src/music.js", "utf8")
    .replace(/import samples[^\n]+/, "")
    .replaceAll("export ", "")
    .replace("new AudioContext()", "new OfflineAudioContext(1, 24*24000,24000)")
    .replace("setInterval(tick,28)", "")
    .replace("setInterval(tick, 28)", "")
    .replace(
      /if\s*\(ac.state\s*===\s*["']suspended["']\)\s*ac.resume\(\).catch\([^\n]+/,
      "",
    )
    .replace(/const t\s*=\s*ac.currentTime/, "const t = marker");
  const data = await p.evaluate(
    async ({ src, sounds }) => {
      const run = new Function(
        "samples",
        "return (async()=>{" +
          src +
          `
 let marker=0;unlock(false);for(let j=0;j<300&&Object.keys(bank).length<15;j++)await new Promise(r=>setTimeout(r,10))
 if(Object.keys(bank).length!==15)throw Error('Voice sample decoding')
 g={rush:0,drift:0};mode="launch";let t=.04,k=0
 while(t<23.71){
 marker=t;
 if(k===16){mode="race";cue("launch")}
 if(k===58)cue("horn")
 if(k===80)cue("deal")
 if(k===87){g.rush=6;cue("rush")}
 if(k===160){g.rush=0;cue("settle");g.final=true}
 if(k===200){mode="end";cue("finish")}
 if(k===212)cue("end")
 if([23,27,31,35,40,44].includes(k))cue("egg",Math.floor(k/4)%8+1);
 music(t,k)
 t+=15/(mode==="launch"?113:mode==="end"?99:g.rush?168:g.final?159:146);k++
 }
 bus.gain.setTargetAtTime(0,23.33,.116)
 const buffer=(await ac.startRendering()).getChannelData(0);const pcm=Int16Array.from(buffer,x=>Math.max(-32000,Math.min(32000,Math.round(28200*x))));
 let s="",bytes=new Uint8Array(pcm.buffer);for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(s)
 })()`,
      );
      return await run(sounds);
    },
    { src, sounds },
  );
  const bytes = Buffer.from(data, "base64"),
    header = Buffer.alloc(44);
  header.write("RIFF");
  header.writeUInt32LE(36 + bytes.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24);
  header.writeUInt32LE(48000, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(bytes.length, 40);
  let rms = 0,
    peak = 0;
  for (let i = 0; i < bytes.length; i += 2) {
    let v = bytes.readInt16LE(i) / 32768;
    rms += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  rms = Math.sqrt((rms * 2) / bytes.length);
  assert(rms > 0.012 && peak < 1);
  console.log({ rms, peak });
  fs.writeFileSync(".scratch/granny.wav", Buffer.concat([header, bytes]));
} finally {
  await b.close();
}
