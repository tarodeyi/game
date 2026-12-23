'use strict';
// 画面、界面与触摸操作。规则全在 rules.js。
(function () {
  const K = window.Keep, A = window.Art, S = window.Sound, T = THREE, SFX = S.SFX;
  const $ = id => document.getElementById(id), app = $('app'), fx = $('fx'), c2 = fx.getContext('2d');
  const { sin, cos, PI, abs, min, max, random, round, floor, ceil, hypot } = Math;
  const { renderer, scene, cam, G, M, MB, mesh, buildBlockyChar, shade, sleighGrp, towerPivot, blocksGrp, enemiesGrp, projGrp, vfxGrp } = A;
  const CS = K.CS, FOV_T = Math.tan(cam.fov * PI / 360);
  const ICON = { bandit: '🦹', penguin: '🐧', bomber: '⛄', flyer: '🎈', yeti: '👹' };
  const COL = { crossbow: '#248ef5', mint: '#f89918', mortar: '#ec4124', frost: '#00b4b8', bell: '#a253ee' };
  const SHOT = { crossbow: 0x29f2ff, mortar: 0xff6b35, bell: 0xffd43b, frost: 0x80f8ff };
  const GLYPH = { crossbow: '➶', mint: '$', mortar: '●', frost: '❄', bell: '♟' };

  /* ---------- 存档 ---------- */
  const KEY = 'xbk4.save';
  const save = Object.assign({ coins: 0, meta: {}, stars: [], open: 0, mute: 0, tut: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

  /* ---------- 画布与镜头：正对舞台，格子和屏幕一一对应 ---------- */
  let W = 400, H = 600, dpr = 1, ppu = 50, camY = 2, camD = 13, deck = 180, zoomRows = 5;
  // 塔盖得越高，镜头拉得越远
  function fitCamera() {
    ppu = max(8,min(W / 7.55, (H - deck - (H<610?130:144)) / (zoomRows * CS + 1.1)));
    camD = H / (2 * ppu * FOV_T);
    camY = (H / 2 - deck - 2) / ppu - .96;
    cam.aspect = W / H; cam.updateProjectionMatrix();
    cam.position.set(0, camY, camD); cam.lookAt(0, camY, 0);
  }
  function resize() {
    W = app.clientWidth || 400; H = app.clientHeight || 600; dpr = min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    fx.width = round(W * dpr); fx.height = round(H * dpr); c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky.width=fx.width; sky.height=fx.height; skyCtx.setTransform(dpr,0,0,dpr,0,0);
    deck = $('console').offsetHeight + 9;
    app.style.setProperty('--deck', deck + 'px');
    fitCamera();
  }
  const toScreen = (x, y, z = 0) => { const k = camD / (camD - z); return { x: W / 2 + x * ppu * k, y: H / 2 - (y - camY) * ppu * k }; };
  const toWorld = e => { const r = app.getBoundingClientRect(), k=ppu*camD/(camD-.3); return { x: (e.clientX - r.left - W / 2) / k, y: camY - (e.clientY - r.top - H / 2) / k, sy: e.clientY - r.top, sx: e.clientX - r.left }; };
  // 塔的倾斜：画面上用一个会晃的弹簧角度，正数=往右歪
  let lean = 0, leanV = 0;
  const onTower = (x, y) => { const a = lean * PI / 180; return { x: x * cos(a) + y * sin(a), y: -x * sin(a) + y * cos(a) }; };
  const offTower = (x, y) => { const a = lean * PI / 180; return { x: x * cos(a) - y * sin(a), y: x * sin(a) + y * cos(a) }; };
  function tilted(draw) {
    const o = toScreen(0, 0, .3);
    c2.save(); c2.translate(o.x, o.y); c2.rotate(lean * PI / 180); c2.translate(-o.x, -o.y); draw(); c2.restore();
  }
  addEventListener('blur',()=>{drag=null});
  const colAt = x => x / CS + (K.COLS - 1) / 2;

  /* ---------- 局内状态 ---------- */
  let g = null, sel = -1, drag = null, paused = true, level = 0, clock = 0, shake = 0, toastT = 0, upId = 0;
  let floats = [], parts = [], shown = {};
  const roomView = new Map(), enemyView = new Map(), shotView = new Map();
  let falling = [];

  const toast = (msg, t = 1.8) => { $('toast').textContent = msg; $('toast').classList.add('on'); toastT = t; };
  const banner = msg => { const b = $('banner'); b.textContent = msg; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); };
  const float = (x, y, txt, col = '#fff', size = 14, life = .8) => floats.push({ x, y, txt, col, size, life });
  function burst(x, y, color, n = 8) {
    for (let i = 0; i < n && parts.length < 90; i++) {
      const m = new T.Mesh(G.oct, MB(color)); m.position.set(x, y, .55); vfxGrp.add(m);
      parts.push({ m, vx: (random() - .5) * 4.5, vy: random() * 4 + .5, life: .5, sc: .09 + random() * .1 });
    }
  }

  /* ---------- 开局 ---------- */
  function start(i) {
    stopFinale(); litPulse=null;
    level = i;
    for (const m of [roomView, enemyView, shotView]) m.clear();
    for (const grp of [blocksGrp, enemiesGrp, projGrp, vfxGrp]) grp.clear();
    for (const f of falling) scene.remove(f.m);
    falling = []; floats = []; parts = []; shown = {}; drag = null; upId = 0; $('upbox').hidden = true;
    g = K.create(i, save.meta);
    A.rebuildSleighBase(K.HALF + .06);
    lean = leanV = 0; zoomRows = 5;
    sel = i === 0 && !save.tut ? 0 : -1;
    for (const id of ['map', 'shop', 'menu', 'result', 'meet']) $(id).hidden = true;
    $('toast').classList.remove('on');
    paused = false;shake=0;toastT=0;clock=0;
    $('banner').classList.remove('on');
    towerPivot.rotation.z=sleighGrp.rotation.z=0;
    meet(); renderUI(); resize();
  }
  // 新房间、新小偷各用一张小卡认识一下
  function meet() {
    const L = g.L, list = [];
    if (level > 0) for (const t of L.unlock || []) list.push({ type: t, name: '新房间 · ' + K.ROOMS[t].name, tip: K.ROOMS[t].tip });
    if (L.wind && !K.LEVELS.slice(0, level).some(l => l.wind)) list.push({ icon: '🌬', name: '起风了', tip: '风会把塔往一边吹，看平衡条，在另一边多盖点' });
    if (L.meet) list.push({ icon: ICON[L.meet], name: '小心 · ' + K.ENEMIES[L.meet].name, tip: K.ENEMIES[L.meet].tip });
    if (!list.length) return;
    $('meet-title').textContent = `第${level + 1}关 ${L.name}`;
    $('meet-list').innerHTML = list.map(o => `<div class="meet">${o.type ? '<canvas width="104" height="88"></canvas>' : `<span>${o.icon}</span>`}<div><b>${o.name}</b><p>${o.tip}</p></div></div>`).join('');
    const cv = $('meet-list').querySelector('canvas');
    if (cv) drawShape(cv, list[0].type, [[0, 0], [1, 0], [0, 1], [1, 1]]);
    $('meet').hidden = false; paused = true;
  }

  /* ---------- 手牌与界面 ---------- */
  function drawShape(cv, type, cells) {
    const c = cv.getContext('2d'), [w, h] = K.size(cells);
    c.clearRect(0, 0, cv.width, cv.height);
    const s = min(46, (cv.width - 8) / w, (cv.height - 6) / h), ox = (cv.width - w * s) / 2, oy = (cv.height - h * s) / 2;
    for (const [x, y] of cells) {
      const px = ox + x * s, py = oy + (h - 1 - y) * s;
      c.save(); c.translate(px,py);c.scale(s/46,s/46);
      const tile=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()};
      tile(1,1,44,45,9,'#511a26');tile(3,3,40,39,7,COL[type]);
      const glaze=c.createLinearGradient(0,2,0,43);
      for(const [k,v] of [[0,'#ffffffaa'],[.47,'#ffffff15'],[.5,'#23063608'],[1,'#2a083766']])glaze.addColorStop(k,v);
      tile(4,4,38,37,7,glaze);tile(7,3,32,5,3,'#fff6d5');
      tile(8,5,6,6,3,'#fff6d5');
      c.fillStyle='#fffde7';c.shadowColor='#390a2a99';c.shadowBlur=2;c.shadowOffsetY=2;
      c.textAlign='center';c.textBaseline='middle';c.font='bold 26px "Segoe UI Symbol",sans-serif';
      if(type==='bell'){c.beginPath();c.arc(23,22,9,Math.PI,2*Math.PI);c.lineTo(35,32);c.lineTo(11,32);c.fill();tile(20,33,6,4,2,'#ffed95')}
      else if(type==='mortar'){c.beginPath();c.arc(22,27,9,0,PI*2);c.fill();tile(25,14,5,6,2,'#ffdb74');tile(30,10,4,4,2,'#fffbd5')}
      else c.fillText(GLYPH[type],23,25);
      c.restore();
    }
  }
  const canRotate = c => !['one', 'o4'].includes(c.shape);
  function renderUI() {
    if (!g) return;
    document.querySelectorAll('.card').forEach((el, i) => {
      const c = g.hand[i], rm = K.ROOMS[c.type], key = [c.type,c.shape,c.rot,c.price].join(".");
      if (el.dataset.key !== key) {
        el.dataset.key = key;
        el.style.setProperty('--rim', COL[c.type]); el.style.setProperty('--wash', COL[c.type] + '55');
        el.innerHTML = `<canvas width="168" height="100"></canvas><b>${rm.name}${rm.w > 1 ? ' <s>沉</s>' : ''}</b><em><i class="coin">$</i>${c.price}</em>`;
        drawShape(el.firstChild, c.type, g.cellsOf(c));
      }
      el.classList.toggle('sel', sel === i); el.classList.toggle('norot', !canRotate(c)); el.classList.toggle('poor', g.gold < c.price);
    });
    $('gold-num').textContent = g.gold;
    $('hp').classList.toggle('low', g.hp < g.maxHp * .35);
    $('hp').firstChild.style.width = (g.hp / g.maxHp * 100) + '%';
    $('hp').lastChild.textContent = `🎁 礼物 ${ceil(g.hp)} / ${g.maxHp}`;
    $('reroll').disabled = g.gold < g.rerollCost; $('reroll-cost').textContent = g.rerollCost;
    $('stage-lv').textContent = `第${level + 1}关`;
    $('stage-wave').textContent = `第 ${Math.min(g.waves,g.wave+(g.phase==='build'?1:0))}/${g.waves} 波`;
    const go = $('go'), build = g.phase === 'build';
    go.disabled = !build;
    go.textContent = build ? (g.timer === null ? '开战 ▶' : `开战 ▶ ${ceil(g.timer)}`) : `防守中 · 还剩${g.queue.length + g.enemies.length}个`;
    go.classList.toggle('hot', build && g.timer !== null);
    const next = build && g.wave < g.waves ? g.L.waves[g.wave] : '';
    $('next').hidden = !next;
    if (next && $('next').dataset.w !== level + next) {
      $('next').dataset.w = level + next;
      const codes = { b: 'bandit', p: 'penguin', m: 'bomber', f: 'flyer', Y: 'yeti' };
      $('next').innerHTML = '<small>下一波</small>' + next.split(' ').map(p => `<span>${ICON[codes[p[0]]]}×${p.slice(1)}</span>`).join('');
    }
    renderUpbox();
  }
  function renderUpbox() {
    const r = g.rooms.find(r => r.id === upId);
    $('upbox').hidden = !r;
    if (!r) return;
    const cost = g.upCost(r), q = onTower(r.x, r.y + CS * .6), p = toScreen(q.x, q.y, .4);
    $('up-name').textContent = `${K.ROOMS[r.type].name} ${'★'.repeat(r.lv)}${'☆'.repeat(K.MAXLV - r.lv)}`;
    $('up-btn').disabled = !cost || g.gold < cost;
    $('up-btn').textContent = cost ? `升级 $${cost}` : '已满级';
    const box=$('upbox'), half=box.offsetWidth/2+5;
    box.style.left = min(W-half,max(half,p.x))+'px';
    box.style.top = min(H-deck-3,p.y<112+box.offsetHeight ? p.y+box.offsetHeight+CS*ppu*1.25 : p.y)+'px';
  }

  /* ---------- 规则事件 → 画面 ---------- */
  function addRoom(room) {
    const xs = room.cells.map(c => c[0]), ys = room.cells.map(c => c[1]);
    const mx = (min(...xs) + max(...xs)) / 2, my = (min(...ys) + max(...ys)) / 2;
    const m = A.buildRoom3DMesh(room.type, room.cells.map(([x, y]) => [x - mx, y - my]));
    m.position.set(room.x, room.y + 2.2, 0); blocksGrp.add(m);
    roomView.set(room.id, { room, m, vy: 0, squash: 0, pop: 0 });
  }
  function addEnemy(e) {
    const root = new T.Group(); let ch;
    if (e.type === 'bandit') {
      ch = buildBlockyChar({ skin: 0x8ddc6a, coat: 0x364152, pants: 0x1f2633, hat: 'beanie', face: 'bandit' });
      mesh(ch, G.sph, M(0xb07d4f, .7), 0, .42, -.18, .28, .32, .22);
    } else if (e.type === 'penguin') {
      ch = buildBlockyChar({ skin: 0x222b38, coat: 0xf4f8ff, pants: 0xff9800, hat: 'bucket', face: 'elf' });
    } else if (e.type === 'bomber') {
      ch = new T.Group();
      mesh(ch, G.sph, M(0x3a4054, .5), 0, .28, 0, .52); mesh(ch,G.sph,M(0xf3faff),0,.66,0,.418);
      for(const side of [-1,1]){
       mesh(ch,G.sph,M(0x1a1334),side*.088,.691,.184,.06,.074,.054);
       mesh(ch,G.sph,M(0xff2b48),side*.229,.335,0,.144);
      }
      mesh(ch,G.cone,M(0xff7117),0,.626,.247,.12,.22,.125,PI/2);
      mesh(ch,G.cyl,M(0xd71132),0,.49,0,.461,.096,.416);
      mesh(ch,G.cyl,M(0x1d203d),0,.841,0,.325,.097,.32);
      mesh(ch,G.sph,MB(0xff4530),0,.28,.253,.194);
      mesh(ch,G.box,MB(0xffeb9c),0,.286,.352,.035,.119,.02);
      mesh(ch, G.cyl, M(0xff3b5c, .4), 0, .92, 0, .06, .2, .06); mesh(ch, G.oct, MB(0xffe048), 0, 1.05, 0, .18);
    } else if (e.type === 'flyer') {
      ch = buildBlockyChar({ skin: 0x8ddc6a, coat: 0x8e24aa, pants: 0x263238, hat: 'beanie', face: 'bandit' });
      mesh(root, G.cyl, MB(0xffffff, .8), 0, 1, 0, .025, .5, .025);
      mesh(root,G.sph,M(0xff1748,.25),0,1.4,0,.596,.72,.596);
      mesh(root,G.cyl,M(0xffca39),0,1.4,0,.604,.06,.604);
      mesh(root,G.sph,MB(0xffefce),-.122,1.559,.23,.066,.114,.033);
      mesh(root,G.cone,M(0xffca39),0,1.045,0,.139,.163,.139);
    } else {
      ch = buildBlockyChar({ skin: 0xdbf0ff, coat: 0x8bb8e8, pants: 0x4a6fa5, hat: 'yeti', face: 'yeti' });
      mesh(ch.userData.armR, G.cyl, M(0x5d4037, .7), 0, -.16, .18, .09, .55, .09, PI / 2, 0, 0);
      mesh(ch.userData.armR, G.box, M(0x76e5ff, .25, .15), 0, -.16, .44, .26, .26, .32);
    }
    root.add(ch);
    if (e.type !== 'flyer') mesh(ch, A.plane, shade, 0, .006, 0, 1.03, .22, 1);
    root.scale.setScalar({ bandit: .9, penguin: .92, bomber: .95, flyer: .86, yeti: 1.55 }[e.type]);
    root.position.set(e.x, e.y, .28); root.rotation.y = e.side > 0 ? -.62 : .62;
    enemiesGrp.add(root);
    enemyView.set(e.id, { e, root, ch, t: random() * 6 });
  }
  function handle(ev) {
    const e = ev.enemy;
    switch (ev.type) {
      case 'place': addRoom(ev.room); leanV += (g.angle - lean) * 2; break;
      case 'wind': if (!shown.wind) { shown.wind = 1; toast('🌬 起风了！塔会被吹歪', 2.6); } break;
      case 'tipping': SFX.steal(); if (!shown.tipping) { shown.tipping = 1; toast('歪过头了！在另一边盖房子扶正', 2.6); } break;
      case 'fall': {
        const v = roomView.get(ev.room.id);
        if (v) {
          roomView.delete(ev.room.id); scene.attach(v.m);
          falling.push({ m: v.m, vx: ev.side * (1.6 + random()), vy: 2.2, spin: -ev.side * 4, life: 1.6 });
        }
        if (upId === ev.room.id) upId = 0;
        SFX.collapse(); shake = .3; leanV -= ev.side * 25; burst(ev.at.x, ev.at.y, 0xffffff, 16);
        toast('哗啦！太偏了，掉了一间', 2.2);
        break;
      }
      case 'upgrade': {
        const v = roomView.get(ev.room.id); v.pop = .35; SFX.weld();
        const q = g.worldOf(ev.room); burst(q.x, q.y, 0xffe066, 14); float(q.x, q.y + .4, '升级！', '#ffe066', 18);
        break;
      }
      case 'row': break;
      case 'reroll': SFX.reroll(); break;
      case 'wave': {
        SFX.pick(); banner(ev.boss ? '雪怪王来了！' : `第 ${ev.wave} 波`); if (ev.boss) SFX.collapse();
        break;
      }
      case 'early': float(0, 4, `提早开战 +$${ev.bonus}`, '#ffe066', 16); break;
      case 'spawn': addEnemy(e); break;
      case 'shot': {
        const s = ev.shot, big = s.type === 'mortar' || s.type === 'bell';
        const m = new T.Mesh(big ? G.sph : G.oct, MB(SHOT[s.type])); m.scale.setScalar(big ? .3 : .2); m.position.set(s.x0, s.y0, .55); projGrp.add(m);
        shotView.set(s.id, { s, m, x: s.x0, y: s.y0, px: s.x0, py: s.y0 });
        const v = roomView.get(s.room.id), barrel = v && v.m.userData.barrel;
        if (barrel) {
          A.pointGun(barrel, s.room.face); barrel.userData.fire = clock;
          const muzzle=onTower(s.room.x+barrel.position.x+s.room.face*.42,s.room.y+barrel.position.y+.06);
          const effect=shotView.get(s.id);effect.x=effect.px=muzzle.x;effect.y=effect.py=muzzle.y;effect.from=muzzle;
        }
        if (s.type === 'bell') SFX.bell(); else if (clock - (shown.shoot || 0) > .11) { shown.shoot = clock; s.type === 'mortar' ? SFX.mortar() : SFX.shoot(); }
        break;
      }
      case 'impact': {
        const s = ev.shot, v = shotView.get(s.id);
        if (v) { projGrp.remove(v.m); shotView.delete(s.id); }
        burst(s.x1, s.y1, SHOT[s.type], K.ROOMS[s.type].splash ? 9 : 3);
        break;
      }
      case 'dmg': if (clock - (shown['d' + e.id] || 0) > .18) { shown['d' + e.id] = clock; float(e.x + (random() - .5) * .3, e.y + (e.type === 'yeti' ? 1.7 : 1.05), String(ev.dmg), ev.dmg >= 40 ? '#ffae19' : '#fff', ev.dmg >= 40 ? 16 : 12, .6); } break;
      case 'kill': {
        const v = enemyView.get(e.id); if (v) { enemiesGrp.remove(v.root); enemyView.delete(e.id); }
        burst(e.x, e.y + .4, e.type === 'yeti' ? 0xffd43b : 0x9ff29f, e.type === 'yeti' ? 26 : 8);
        float(e.x, e.y + .7, `+${ev.coins}`, '#ffe45e', 15); SFX.coin();
        break;
      }
      case 'coin': float(g.worldOf(ev.room).x, g.worldOf(ev.room).y + .3, `+${ev.coins}`, '#ffe45e', 14); if (clock - (shown.coin || 0) > .5) { shown.coin = clock; SFX.coin(); } break;
      case 'boom': {
        const v = enemyView.get(e.id); if (v) { enemiesGrp.remove(v.root); enemyView.delete(e.id); }
        burst(e.x, .5, 0xff3b5c, 22); SFX.mortar(); shake = .35; leanV -= e.side * 45; float(e.x * .7, .9, `-${ev.dmg}`, '#ff5c77', 20);
        break;
      }
      case 'hit': {
        const v = enemyView.get(e.id); if (v) v.swing = .3;
        SFX.hit(); float(e.x * .75, e.type === 'flyer' ? e.y : .8, `-${ev.dmg}`, '#ff5c77', 16); if (e.type === 'yeti') { shake = .3; leanV -= e.side * 30; SFX.collapse(); } else shake = max(shake, .08);
        break;
      }
      case 'clear': float(0, 4.2, `守住啦！+$${ev.bonus}`, '#baff9a', 20, 1.6); SFX.coin(); break;
      case 'win': finish(true); break;
      case 'lose': finish(false); break;
    }
  }
  function flush() { while (g.events.length) handle(g.events.shift()); }

  function finish(won) {
    if(won)celebrate();
    const st = K.stars(won, g.hp / g.maxHp), best = save.stars[level] || 0;
    const coins = K.reward(level, won, st, best), mine = level;
    save.coins += coins;
    if (won) { save.stars[level] = max(best, st); save.open = max(save.open, min(K.LEVELS.length - 1, level + 1)); }
    store(); drag = null; upId = 0; renderUI();
    setTimeout(() => {
      if (g.L !== K.LEVELS[mine] || (g.phase !== 'won' && g.phase !== 'lost')) return;
      paused = true;
      const last = won && mine === K.LEVELS.length - 1;
      $('res-title').textContent = last ? '🎄 圣诞礼物全保住啦！' : won ? `第${mine + 1}关 守住了！` : '礼物被偷光了';
      $('res-stars').textContent = won ? '★'.repeat(st) + '☆'.repeat(3 - st) : '';
      $('res-text').innerHTML = `获得雪花币 <b class="flake">❄${coins}</b>` + (won ? '' : '<br>去强化铺加点力量，再来一次！');
      $('res-next').textContent = last ? '回到选关' : won ? '下一关 ▶' : '再来一次';
      $('res-next').onclick = () => last ? openMap() : start(won ? mine + 1 : mine);
      $('result').hidden = false;
      won ? SFX.win() : SFX.lose();
    }, won ? 900 : 600);
  }

  /* ---------- 选关与强化 ---------- */
  function openMap() {
    stopFinale(); litPulse=null;
    paused = true;
    for (const id of ['shop', 'menu', 'result', 'meet']) $(id).hidden = true;
    $('levels').innerHTML = K.LEVELS.map((L, i) => `<button data-i="${i}" ${i > save.open ? 'disabled' : ''} class="${i === save.open && !save.stars[i] ? 'now' : ''}">${i > save.open ? '🔒' : i + 1}<i>${'★'.repeat(save.stars[i] || 0)}</i></button>`).join('');
    $('map-coins').textContent = save.coins;
    $('map').hidden = false;
  }
  function openShop(back) {
    $(back).hidden = true;
    $('shop').dataset.back = back;
    $('shop-coins').textContent = save.coins;
    $('upgs').innerHTML = K.META.map(m => {
      const n = save.meta[m.id] || 0, cost = m.cost[n];
      return `<div class="upg"><div><b>${m.name}<u>${'●'.repeat(n)}${'○'.repeat(m.cost.length - n)}</u></b><small>${m.desc}</small></div><button data-id="${m.id}" ${!cost || save.coins < cost ? 'disabled' : ''}>${cost ? '❄' + cost : '满级'}</button></div>`;
    }).join('');
    $('shop').hidden = false;
  }
  const tap = (id, fn) => $(id).addEventListener('click', e => { S.ensureAudio(); fn(e); });
  tap('levels', e => { const b = e.target.closest('button'); if (b && !b.disabled && +b.dataset.i <= save.open) start(+b.dataset.i); });
  tap('upgs', e => {
    const b = e.target.closest('button'); if (!b) return;
    const m = K.META.find(m => m.id === b.dataset.id), n = save.meta[m.id] || 0;
    if (n >= m.cost.length || save.coins < m.cost[n]) return;
    save.coins -= m.cost[n]; save.meta[m.id] = n + 1; store(); SFX.weld(); openShop($('shop').dataset.back);
  });
  tap('map-shop', () => openShop('map'));
  tap('shop-ok', () => { $('shop').hidden = true; $($('shop').dataset.back).hidden = false; if ($('shop').dataset.back === 'map') $('map-coins').textContent = save.coins; });
  tap('res-shop', () => openShop('result'));
  tap('res-map', openMap);
  tap('pause', () => { if (g.phase === 'won' || g.phase === 'lost') return; paused = true; drag = null; $('menu').hidden = false; });
  tap('resume', () => { $('menu').hidden = true; paused = false; });
  tap('again', () => start(level));
  tap('to-map', openMap);
  tap('meet-ok', () => { $('meet').hidden = true; paused = false; });
  const soundUI = () => { S.setMuted(save.mute); $('sound').classList.toggle('off', !!save.mute); };
  tap('sound', () => { save.mute = +!save.mute; store(); soundUI(); S.ensureAudio(); });
  tap('go', () => { if (!paused && g.callWave()) { upId = 0; flush(); renderUI(); } });
  tap('reroll', () => { if (!paused && !drag && g.reroll()) { upId = 0; sel = -1; flush(); renderUI(); } });
  tap('up-btn', () => { if (!paused && g.upgrade(upId)) { flush(); renderUI(); } });
  tap('start', () => {
    $('splash').hidden = true; SFX.pick();
    if (save.open === 0 && !save.stars[0]) start(0); else openMap();
  });

  /* ---------- 触摸：拖卡上去，或点卡再点舞台 ---------- */
  function place(i, col) {
    const c = g.hand[i];
    if (g.gold < c.price) { toast('金币不够，打小偷或盖礼物坊赚钱'); return false; }
    if (!g.landing(c, col).ok) { toast(g.fits(c) ? '这里放不下，换一列或点 ↻ 转一下' : '塔满了！点房间升级，或者换牌'); return false; }
    const before=g.lit.slice();
    g.place(i, col);
    const rows=[];
    g.lit.forEach((on,r)=>{if(on && !before[r])rows.push(r)});
    if(rows.length){
      lightFloors(rows);
      const coins=g.events.reduce((sum,e)=>e.type==='row'?sum+e.bonus:sum,0);
      if(coins)toast('整层奖励  +$'+coins,1.8);
    }
    flush(); sel = -1; if (level === 0 && g.rooms.length === 1) shown.guide = -9;
    if (level === 0 && !save.tut && g.rooms.length >= 2) { save.tut = 1; store(); }
    renderUI(); return true;
  }
  const roomAt = p => {
    const q = offTower(p.x, p.y), cx = round(colAt(q.x)), cy = floor(q.y / CS);
    return cx >= 0 && cx < K.COLS && cy >= 0 && cy < K.ROWS && g.grid[cy][cx] ? g.rooms.find(r => r.id === g.grid[cy][cx]) : null;
  };
  document.querySelectorAll('.card').forEach(el => el.addEventListener('pointerdown', e => {
    if (paused || drag || g.phase==='won' || g.phase==='lost') return;
    e.preventDefault(); S.ensureAudio();
    const i = +el.dataset.slot, was = sel === i, c = g.hand[i];
    sel = i; upId = 0; SFX.pick();
    drag = { id: e.pointerId, i, was, fromCard: true, live: false, x0: e.clientX, y0: e.clientY, col: 2 };
    if (!was && !shown['tip' + c.type]) { shown['tip' + c.type] = 1; toast(`${K.ROOMS[c.type].name}：${K.ROOMS[c.type].tip}`, 2.2); }
    renderUI();
  }));
  app.addEventListener('pointerdown', e => {
    if (paused || drag || e.target.closest('button,#console,.modal,#upbox,#splash')) return;
    S.ensureAudio();
    const p = toWorld(e), room = roomAt(p);
    if (room) { upId = upId === room.id ? 0 : room.id; SFX.pick(); drag = { id: e.pointerId, room, x0: e.clientX, y0: e.clientY, live: false }; renderUI(); return; }
    upId = 0;
    if (sel < 0) { if (g.rooms.length < 2) toast('先点下面的一张卡'); renderUI(); return; }
    drag = { id: e.pointerId, i: sel, live: true, x0: e.clientX, y0: e.clientY, col: colAt(offTower(p.x, max(0, p.y)).x) };
    renderUI();
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || drag.room) return;
    const p = toWorld(e);
    drag.col = colAt(offTower(p.x, max(0, p.y)).x);
    drag.live = p.sy < H - deck && (drag.live || !drag.fromCard || hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 14);
  });
  addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (paused || d.room || sel!==d.i) return;
    if (d.live && toWorld(e).sy < H - deck) place(d.i, d.col);
    else if (d.fromCard && d.was && hypot(e.clientX - d.x0, e.clientY - d.y0) < 14 && canRotate(g.hand[d.i])) { g.rotateCard(d.i); SFX.rot(); }
    renderUI();
  });
  addEventListener('pointercancel', () => { drag = null; });
  addEventListener('keydown', e => {
    if (!$('splash').hidden) return;
    if (e.code === 'Escape') { if (!$('menu').hidden) $('resume').click(); else if (!paused) $('pause').click(); }
    if (paused || !g || drag || e.repeat) return;
    if (e.code === 'Space') { e.preventDefault(); $('go').click(); }
    if (e.code === 'KeyR' && sel >= 0) { g.rotateCard(sel); renderUI(); }
  });
  addEventListener('resize', () => { resize(); if (g) renderUI(); });

  /* ---------- 2D 叠加层：格子、落点、血条、飘字 ---------- */
  function cellRect(cx, cy) {
    const a = toScreen(K.cellX(cx) - CS / 2, K.cellY(cy) + CS / 2, .3), b = toScreen(K.cellX(cx) + CS / 2, K.cellY(cy) - CS / 2, .3);
    return [a.x, a.y, b.x - a.x, b.y - a.y];
  }
  const cellScreen = (x, y) => { const q = onTower(x, y); return toScreen(q.x, q.y, .3); };
  function box(cx, cy, fill, stroke, dash) {
    const [x, y, w, h] = cellRect(cx, cy);
    c2.beginPath(); c2.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 6);
    if (fill) { c2.fillStyle = fill; c2.fill(); }
    if (stroke) { c2.setLineDash(dash || []); c2.strokeStyle = stroke; c2.lineWidth = 2; c2.stroke(); c2.setLineDash([]); }
  }
  // 顶上的平衡条：指针往哪偏，塔就往哪歪
  function meter(after) {
    const w = min(215, W - 150), x = W / 2 - w / 2, y = 80, R = K.MAX_ANGLE;
    const at = a => x + w / 2 + max(-1, min(1, a / R)) * w / 2;
    c2.fillStyle = '#101b40ed'; c2.beginPath(); c2.roundRect(x - 11, y - 10, w + 22, 36, 14); c2.fill();
    c2.lineWidth=1.4;c2.strokeStyle=g.tip?'#ff696b':'#f5cd82';c2.stroke();
    c2.save();c2.beginPath();c2.roundRect(x,y,w,9,5);c2.clip();
    const zone = (a, b, col) => { c2.fillStyle = col; c2.fillRect(at(a), y, at(b) - at(a), 9); };
    zone(-R, -K.DANGER, '#ff4a5e'); zone(-K.DANGER, -K.WARN, '#ffc43b'); zone(-K.WARN, K.WARN, '#3fd98a'); zone(K.WARN, K.DANGER, '#ffc43b'); zone(K.DANGER, R, '#ff4a5e');
    c2.fillStyle='#ffffff66';c2.fillRect(x,y,w,2);
    c2.fillStyle='#0d132e44';c2.fillRect(x,y+7,w,2);c2.restore();
    c2.fillStyle = '#ffffffaa'; c2.fillRect(x + w / 2 - 1, y - 2, 2, 13);
    const pin = (a, fill, stroke) => {
      const px = at(a);
      c2.beginPath(); c2.moveTo(px, y + 8); c2.lineTo(px - 8, y - 7); c2.lineTo(px + 8, y - 7); c2.closePath();
      if (fill) { c2.fillStyle = fill; c2.fill(); }
      c2.strokeStyle = stroke; c2.lineWidth = 2; c2.stroke();
    };
    if (after !== null) pin(after, null, '#ffffff');
    pin(lean, '#ffe484', '#401734');
    c2.font = '900 10px "Microsoft YaHei",sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'alphabetic';
    c2.fillStyle = '#cfe0ff';
    const a = abs(g.angle), windTxt = g.wind ? (g.wind > 0 ? '🌬 风往右吹 →' : '← 风往左吹 🌬') : '';
    c2.fillText(windTxt || (a < K.WARN ? '塔很稳' : g.angle > 0 ? '往右歪了 →' : '← 往左歪了'), x + w / 2, y + 21);
    if (g.tip) label(W / 2, 126, `要掉啦！快往${g.angle > 0 ? '左' : '右'}边盖 ${ceil(g.tip)}`, '#ff8a96', 15);
  }
  function overlay() {
    c2.clearRect(0, 0, W, H);
    if (!g) return;
    app.classList.toggle('aiming',!!drag?.live);
    app.classList.toggle('alerting',!!g.tip);
    app.classList.toggle('notice',toastT>0);
    // A shallow string of bulbs behind the HUD.
    c2.save();
    const cord=x=>-10+37*sin(PI*x/W)+12*sin(3*PI*x/W);
    c2.strokeStyle='#111839';c2.lineWidth=2.8;c2.beginPath();
    for(let x=0;x<=W;x+=2)c2.lineTo(x,cord(x));c2.stroke();
    const count=round(W/23);
    for(let i=0;i<count;i++){
      const x=(i+.5)*W/count,y=cord(x),hue=['#ffd55e','#ff6074','#7bfdeb','#ffac53'][i%4];
      c2.fillStyle='#584137';c2.fillRect(x-2,y,4,6);
      c2.shadowColor=hue;c2.shadowBlur=7+sin(clock*3+i)*3;c2.fillStyle=hue;
      c2.beginPath();c2.ellipse(x,y+8,3,4.5,0,0,2*PI);c2.fill();c2.shadowBlur=0;
      c2.fillStyle='#ffffda';c2.fillRect(x-1.2,y+5,1.5,3);
    }
    c2.restore();
    const c = sel >= 0 ? g.hand[sel] : null, aiming = drag && drag.live && !drag.room;
    const at = aiming ? g.landing(c, drag.col) : null, good = !!at && at.ok && g.gold >= c.price;
    const after = good ? g.predict(c, at) : null;
    tilted(() => {
      // 空格子：盖塔时能看清能放哪
      if (g.phase === 'build' || aiming) for (let y = 0; y < min(K.ROWS, ceil(zoomRows - .3)); y++) for (let x = 0; x < K.COLS; x++)
        if (!g.grid[y][x]) box(x, y, aiming ? '#bcf1ff24' : '#1925594a', aiming ? '#caf7ffbb' : '#d8faff6b', [4, 3]);
      // 整层点亮的彩灯
      for (let y = 0; y < K.ROWS; y++) if (g.lit[y]) {
        const [x0, y0, w, h] = cellRect(0, y), span = w * K.COLS;
        for (let i = 0; i <= 17; i++) {
          const col = ['#ff4863', '#ffdb6e', '#4affda', '#ffa83f'][(i + floor(clock * 3)) % 4];
          c2.fillStyle = col; c2.shadowColor = col; c2.shadowBlur = 8;
          c2.beginPath(); c2.arc(x0 + span * i / 17, y0 + h - 1 + sin(i * 1.3) * 2, 2.6, 0, 7); c2.fill();
        }
        c2.shadowBlur = 0;
      }
      if (aiming) {
        const [w] = K.size(g.cellsOf(c)), l = cellRect(at.x, 0), top = cellRect(at.x, min(K.ROWS, ceil(zoomRows)) - 1)[1];
        const beam=c2.createLinearGradient(0,top,0,l[1]+l[3]);
        const ink=!good?'#ff365d':abs(after)>=K.DANGER?'#ff962a':'#47ffbb';
        beam.addColorStop(0,ink+'04');beam.addColorStop(1,ink+'50');c2.fillStyle=beam;
        c2.fillRect(l[0], top, l[2] * w, l[1] + l[3] - top);
        for (const [x, y] of at.cells) box(x, y, good ? COL[c.type] + 'df' : '#ff4268aa', good ? '#fffad8' : '#ffd0d8');
      }
      const chosen = g.rooms.find(r => r.id === upId);
      if (chosen) for (const [x, y] of chosen.cells) box(x, y, null, '#fff');
    });
    if (aiming) {
      const rm = K.ROOMS[c.type], xs = at.cells.map(p => p[0]), ys = at.cells.map(p => p[1]);
      const midX = K.cellX((min(...xs) + max(...xs)) / 2);
      if (good && rm.range) {
        const mid = cellScreen(midX, (K.cellY(min(...ys)) + K.cellY(max(...ys))) / 2);
        c2.beginPath(); c2.arc(mid.x, mid.y, rm.range * (1 + .08 * min(...ys)) * ppu, 0, 7);
        c2.fillStyle = '#9fd4ff12'; c2.fill(); c2.strokeStyle = '#bfe4ffaa'; c2.lineWidth = 1.5; c2.setLineDash([6, 6]); c2.stroke(); c2.setLineDash([]);
      }
      const head = cellScreen(midX, (max(...ys) + 1) * CS);
      const full = good ? [...new Set(ys)].filter(y => !g.lit[y] && g.grid[y].every((v, x) => v || at.cells.some(p => p[0] === x && p[1] === y))) : [];
      let msg = '', col = '#fff';
      if (!good) { msg = at.ok ? '金币不够' : '放不下'; col = '#ffb4a5'; }
      else if (abs(after) >= K.DANGER) { msg = '这样会歪倒！'; col = '#ff8a96'; }
      else if (abs(g.angle) - abs(after) > 1.5) { msg = '扶正啦 ✓'; col = '#8dffc4'; }
      else if (full.length) { msg = '铺满整层  +30%'; col = '#ffe066'; }
      else if (abs(after) >= K.WARN) { msg = '会有点歪'; col = '#ffd86b'; }
      if (msg && !g.tip) label(min(W-72,max(72,head.x)),max(126,head.y-8),msg,col,12);
    }
    // 升级星星和可升级箭头
    for (const r of g.rooms) {
      const mark=r.cells.reduce((a,b)=>b[1]<a[1] || (b[1]===a[1]&&b[0]<a[0])?b:a);
      const p = cellScreen(K.cellX(mark[0]), K.cellY(mark[1])-CS*.25);
      if (r.lv > 1) label(p.x,p.y+4,'★'.repeat(r.lv),'#ffe066',min(10,CS*ppu*.28),false);
      const cost = g.upCost(r);
      if (cost && g.gold >= cost && !aiming && !upId && g.phase !== 'won' && g.phase !== 'lost') {
        const tc = r.cells.reduce((a, b) => b[1] > a[1] || (b[1] === a[1] && b[0] > a[0]) ? b : a);
        const q = cellScreen(K.cellX(tc[0]) + CS * .27, K.cellY(tc[1]) + CS * .27), x = q.x, y = q.y + sin(clock * 5) * 1.5;
        c2.fillStyle = '#21c46a'; c2.strokeStyle = '#fff'; c2.lineWidth = 1.5; c2.beginPath(); c2.arc(x, y, 7, 0, 7); c2.fill(); c2.stroke();
        c2.fillStyle = '#fff'; c2.beginPath(); c2.moveTo(x, y - 4.5); c2.lineTo(x + 4, y + 1); c2.lineTo(x - 4, y + 1); c2.fill(); c2.fillRect(x - 1.3, y, 2.6, 3.5);
      }
    }
    // 要掉了：指给玩家看该往哪边盖
    if (g.tip) for (const cx of g.angle > 0 ? [0, 1] : [K.COLS - 2, K.COLS - 1]) {
      let y = 0; while (y < K.ROWS - 1 && g.grid[y][cx]) y++;
      if(g.grid[y][cx])continue;
      const q = cellScreen(K.cellX(cx), K.cellY(y) + .1 + abs(sin(clock * 6)) * .18);
      label(q.x, q.y, '⬇', '#8dffc4', 22, false);
    }
    // 弹道拖尾
    c2.save(); c2.globalCompositeOperation = 'lighter';
    for (const v of shotView.values()) {
      const d=min(2.5,.5/max(.001,hypot(v.x-v.px,v.y-v.py)));
      const a=toScreen(v.x,v.y,.55),b=toScreen(v.x-(v.x-v.px)*d,v.y-(v.y-v.py)*d,.55);
      const ink='#'+SHOT[v.s.type].toString(16).padStart(6,'0');
      const rad=v.s.type==='mortar'||v.s.type==='bell'?17:11;
      const flare=c2.createRadialGradient(a.x,a.y,0,a.x,a.y,rad);
      flare.addColorStop(0,'#fffde4');flare.addColorStop(.29,ink+'aa');flare.addColorStop(1,ink+'00');
      c2.fillStyle=flare;c2.fillRect(a.x-rad,a.y-rad,rad*2,rad*2);
      const tail=c2.createLinearGradient(a.x,a.y,b.x,b.y);tail.addColorStop(0,ink);tail.addColorStop(1,ink+'00');
      c2.strokeStyle=tail; c2.lineWidth=4.5; c2.lineCap = 'round';
      c2.beginPath(); c2.moveTo(a.x, a.y); c2.lineTo(b.x, b.y); c2.stroke();
    }
    c2.restore();
    // 血条
    for (const e of g.enemies) {
      if (e.hp >= e.max && e.type !== 'yeti') continue;
      const boss = e.type === 'yeti', p = toScreen(e.x, e.y + (boss ? 1.75 : e.type === 'flyer' ? 1.55 : 1.02), .3);
      const bw = boss ? 56 : 28, bh = boss ? 7 : 4, x = min(W - bw - 2, max(2, p.x - bw / 2));
      c2.fillStyle = '#18263a'; c2.fillRect(x - 1, p.y - 1, bw + 2, bh + 2);
      c2.fillStyle = boss ? '#ff3b5c' : '#2ee59d'; c2.fillRect(x, p.y, bw * max(0, e.hp / e.max), bh);
      if (e.slow > 0) label(p.x, p.y - 4, '❄', '#9fe8ff', 12, false);
    }
    const labels=[];
    for (let i=floats.length-1;i>=0;i--) {
      const f=floats[i];
      const p = toScreen(f.x, f.y, .4);
      c2.globalAlpha = min(1, f.life * 2.5);
      const pad=min(W/2-2,6+f.size*f.txt.length*.46),x=min(W-pad,max(pad,p.x));
      let y=p.y;
      const overlap=()=>labels.some(a=>abs(a.x-x)<a.pad+pad&&abs(a.y-y)<15);
      for(let j=0;j<3&&overlap();j++)y-=16;
      if(overlap()||y<108)continue;
      labels.push({x,y,pad});
      label(x,y,f.txt,f.col,f.size,false);
    }
    c2.globalAlpha = 1;
    meter(after);
  }
  function label(x, y, txt, col, size = 14, pill = true) {
    c2.font = `900 ${size}px "PingFang SC","Microsoft YaHei",sans-serif`; c2.textAlign = 'center'; c2.textBaseline = 'alphabetic';
    if (pill) { const w = c2.measureText(txt).width + 20; c2.fillStyle = '#101532ee'; c2.beginPath(); c2.roundRect(x - w / 2, y - size - 3, w, size + 11, 12); c2.fill(); }
    else { c2.lineWidth = 3.5; c2.strokeStyle = '#18263a'; c2.strokeText(txt, x, y); }
    c2.fillStyle = col; c2.fillText(txt, x, y);
  }
  // 第一关手指引导
  function guide() {
    const h = $('hand');
    if (!g || upId || level !== 0 || save.tut || paused || drag || g.wave > 0) { h.hidden = true; return; }
    const card = document.querySelectorAll('.card')[max(0,sel)].getBoundingClientRect(), a = app.getBoundingClientRect();
    const k = (clock % 1.8) / 1.8, u = min(1, max(0, (k - .15) / .6));
    const from = { x: card.left - a.left + card.width / 2, y: card.top - a.top + 20 };
    const to = g.rooms.length ? cellScreen(K.cellX(g.angle > 0 ? 1 : 3), K.cellY(0)) : toScreen(0, K.cellY(0));
    if (sel < 0) { h.style.left = from.x - 12 + 'px'; h.style.top = from.y + sin(clock * 8) * 5 + 'px'; }
    else { h.style.left = from.x + (to.x - from.x) * u - 12 + 'px'; h.style.top = from.y + (to.y - from.y) * u + 'px'; }
    // Keep the pointer off the control row while demonstrating the drag.
    const y = sel < 0 ? from.y : from.y + (to.y-from.y)*u;
    const offset = card.top - a.top - y;
    h.style.opacity = offset>0 && offset<112 ? 0 : 1;
    h.hidden = false;
    if (toastT<=0 && clock - (shown.guide ?? -9) > 6) { shown.guide = clock; toast(g.rooms.length ? '塔会歪！另一边补一间扶正' : '把方块拖到雪橇上', 4); }
  }

  /* ---------- 主循环 ---------- */
  let uiT = 0;
  function step(dt) {
    clock += dt;
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
    const snow = A.snowArr;
    for (let i = 0; i < A.SNOW_N; i++) { snow[i * 3 + 1] -= (.9 + (i % 3) * .35) * dt; snow[i * 3] += sin(clock + i) * .2 * dt; if (snow[i * 3 + 1] < -.5) snow[i * 3 + 1] = 9; }
    A.snowGeo.attributes.position.needsUpdate = true;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { vfxGrp.remove(p.m); parts.splice(i, 1); continue; }
      p.vy -= 12 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.scale.setScalar(p.sc * p.life * 2);
    }
    for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.life -= dt; f.y += .7 * dt; if (f.life <= 0) floats.splice(i, 1); }
    for (let i = falling.length - 1; i >= 0; i--) {
      const f = falling[i]; f.life -= dt; f.vy -= 14 * dt;
      f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.rotation.z += f.spin * dt;
      if (f.life <= 0) { scene.remove(f.m); falling.splice(i, 1); }
    }
    if (!g) return;
    if(paused)return;
    if(litPulse)litPulse.age+=dt;
    // 晃晃悠悠的倾斜，塔越高晃得越明显
    const top = max(0, ...g.rooms.flatMap(r => r.cells.map(c => c[1] + 1)));
    const aim = g.angle + sin(clock * 1.7) * .1 * top + (g.tip ? sin(clock * 19) * 1.3 : 0);
    leanV += ((aim - lean) * 38 - leanV * 4.5) * dt; lean += leanV * dt;
    towerPivot.rotation.z = -lean * PI / 180; sleighGrp.rotation.z = -lean * PI / 180 * .8;
    const rows = min(K.ROWS, max(5, top + 3));
    if (!drag && abs(rows - zoomRows) > .01) { zoomRows += (rows - zoomRows) * min(1, dt * 3); fitCamera(); }
    g.step(dt); flush();
    for (const v of roomView.values()) {
      const r = v.room, m = v.m, ud = m.userData;
      if (m.position.y > r.y) {
        v.vy -= 34 * dt; m.position.y += v.vy * dt;
        if (m.position.y <= r.y) { m.position.y = r.y; v.squash = .28; SFX.land(r.cells.length > 2); shake = max(shake, .08); burst(r.x, r.y - CS / 2, 0xffffff, 8); }
      }
      if (v.squash > 0) v.squash -= dt;
      if (v.pop > 0) v.pop -= dt;
      const sq = v.squash > 0 ? sin(v.squash / .28 * PI * 2) * v.squash * .35 : 0, pop = 1 + max(0, v.pop) * .35;
      m.scale.set((1 + sq * .5) * pop, (1 - sq) * pop, pop);
      if(r.type==='frost')ud.prop.rotation.y=clock*2;
      if(r.type==='bell')ud.prop.rotation.z=sin(clock*8)*max(0,r.cd-2.1)*.7;
      if (ud.barrel) { const age = clock - ud.barrel.userData.fire; ud.barrel.userData.tube.position.x = age >= 0 && age < .18 ? -.13 * sin(PI * age / .18) : 0; }
      if (ud.elf) { ud.elf.position.y = abs(sin(clock * 5 + r.x * 3)) * .04; ud.elf.userData.armR.rotation.x = sin(clock * 8 + r.y) * .45; }
    }
    for (const v of enemyView.values()) {
      const e = v.e, stop = K.HALF + (e.type === 'yeti' ? .75 : .34), walking = abs(e.x) > stop + .01;
      v.t += dt * (e.slow > 0 ? 4 : 9);
      if (v.swing > 0) v.swing -= dt;
      const bob = e.type === 'flyer' ? sin(v.t * .4) * .14 : walking ? abs(sin(v.t)) * .07 : 0;
      v.root.position.set(e.x - (v.swing > 0 ? e.side * sin(v.swing / .3 * PI) * .18 : 0), e.y + bob, .28);
      const ud = v.ch.userData;
      if (ud.legL) { const sw = walking ? sin(v.t) * .55 : 0; ud.legL.rotation.x = sw; ud.legR.rotation.x = -sw; ud.armL.rotation.x = -sw; ud.armR.rotation.x = v.swing > 0 ? -1.6 : sw; }
    }
    for (const v of shotView.values()) {
      const s = v.s, u = min(1, s.t / s.dur), arc = s.type === 'mortar' || s.type === 'bell' ? sin(u * PI) * .9 : 0;
      v.px = v.x; v.py = v.y;
      const ox=v.from?.x??s.x0,oy=v.from?.y??s.y0;
      v.x=ox+(s.x1-ox)*u;v.y=oy+(s.y1-oy)*u+arc;
      v.m.position.set(v.x, v.y, .55); v.m.rotation.z += dt * 9;
    }
    if (g.phase === 'wave') S.tickBGM(dt, g.hp < g.maxHp * .35);
    A.baseGifts.forEach((gift, i) => { gift.visible = i < ceil(g.hp / g.maxHp * A.baseGifts.length); });
    if ((uiT -= dt) <= 0) { uiT = .12; renderUI(); }
  }
  // 同一手补齐多层时，每层独立扫光，共用一条加成提示。
  let litPulse = null;
  function lightFloors(rows) {
    litPulse = {rows, age:0};
    SFX.win();
  }
  function sparkle(c,x,y,r) {
    c.beginPath();
    for(let i=0;i<8;i++){
      const a=i*PI/4, s=i%2?r*.28:r;
      c.lineTo(x+cos(a)*s,y+sin(a)*s*1.2);
    }
    c.closePath(); c.fill();
  }
  function drawFloors(){
    if(!litPulse)return;
    const {age,rows}=litPulse;
    const active=rows.filter(r=>g.lit[r]);
    if(!active.length||age>=1.8){litPulse=null;return}
    const h=CS*ppu*camD/(camD-.3), w=h*K.COLS;
    const fade=min(1,(1.8-age)*2.5);
    for(const [i,row] of active.entries()){
      const t=age-i*.095; if(t<0)continue;
      const p=cellScreen(0,K.cellY(row));
      c2.save();c2.translate(p.x,p.y);c2.rotate(lean*PI/180);
      c2.globalAlpha=fade;c2.shadowColor='#ff9812';c2.shadowBlur=9;
      c2.beginPath();c2.roundRect(-w/2,-h/2,w,h,5);
      c2.fillStyle='#ffc52239';c2.fill();
      c2.lineWidth=2.6;c2.strokeStyle='#fff59d';c2.stroke();
      c2.save();c2.clip();
      const x=w*(min(1,t/.65)*1.5-.75);
      const glint=c2.createLinearGradient(x-h,-h*.3,x+h,h*.3);
      glint.addColorStop(0,'#fff88000');glint.addColorStop(.5,'#fffbd4e0');glint.addColorStop(1,'#ffe76500');
      c2.fillStyle=glint;c2.fillRect(-w/2,-h/2,w,h);c2.restore();
      for(let j=0;j<12;j++){
        const u=(t*.94+j*.37)%1;
        c2.fillStyle=j%2?'#fffef0':'#ffda44';
        sparkle(c2,(j/11-.5)*w,(j%2?1:-1)*(h*.46+u*14),sin(u*PI)*5);
      }
      c2.restore();
    }
    const p=cellScreen(0,K.cellY(active[active.length-1]));
    const y=p.y-h*.5-26-min(1,age)*16;
    const scale=min(1,W/340)*(.69+.31*min(1,age*8)+.13*sin(min(1,age*3.6)*PI));
    c2.save();c2.globalAlpha=fade*(drag?.live ? .42 : 1);
    c2.translate(max(96,min(W-96,p.x)),y<155?min(H-deck-24,p.y+h*.5+26):y);
    c2.scale(scale,scale);
    const txt=active.length>1?active.length+'层威力':'本层威力';
    c2.textAlign='center';c2.textBaseline='middle';c2.lineJoin='round';
    c2.beginPath();c2.roundRect(-94,-19,188,38,18);
    c2.fillStyle='#831529f5';c2.fill();c2.strokeStyle='#ffdc63';c2.lineWidth=2;c2.stroke();
    c2.font='900 15px "Microsoft YaHei",sans-serif';c2.fillStyle='#fff9dc';c2.fillText(txt,-50,0);
    c2.font='1000 29px Arial,sans-serif';c2.lineWidth=4;c2.strokeStyle='#581326';
    c2.strokeText('+30%',28,1);c2.fillStyle='#ffe869';c2.fillText('+30%',28,1);
    sparkle(c2,76,-2,7);c2.restore();
  }

  // 胜利后由战场画布切到结算卡片背后的画布，跟随同一条时间线。
  const sky=document.createElement('canvas'), skyCtx=sky.getContext('2d');
  sky.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  $('result').prepend(sky);
  $('result').querySelector('.box').style.position='relative';
  let finale=null;
  function stopFinale(){
    finale=null;skyCtx.clearRect(0,0,W,H);
  }
  function celebrate(){
    const palette=['#ff436b','#ffca38','#53ffd4','#8acaff','#ff739e','#ffdd68'];
    finale={start:performance.now(),bursts:palette.map((color,i)=>({
      color, delay:[.23,.47,.8,1.23,1.63,1.98][i],
      x:[.24,.76,.5,.17,.82,.5][i],y:[.32,.27,.17,.18,.16,.115][i],
      rays:Array.from({length:54},(_,j)=>{
        const a=2*PI*j/54+i*.68, speed=(j%3===0?.54:1)*(.83+random()*.3);
        return {dx:cos(a)*speed,dy:sin(a)*speed,life:.85+random()*.43};
      })
    }))};
  }
  function drawFinale(){
    if(!finale)return;
    const time=(performance.now()-finale.start)/1000;
    if(time>3.35 || !$('shop').hidden){stopFinale();return}
    const c=$('result').hidden?c2:skyCtx;
    if(c===skyCtx)c.clearRect(0,0,W,H);
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    const radius=min(W*.235,H*.13);
    for(const b of finale.bursts){
      const t=time-b.delay,x=W*b.x,y=H*b.y;
      if(t<-.23||t>1.3)continue;
      if(t<0){
        const py=y-t*radius*6;
        c.globalAlpha=1+t/.23;c.strokeStyle='#ffac44';c.lineWidth=2;
        c.beginPath();c.moveTo(x,py);c.lineTo(x,py+26);c.stroke();
        c.fillStyle='#fffbd2';sparkle(c,x,py,5);continue;
      }
      const r=radius*(1-Math.exp(-3.1*t)), trail=max(0,r-radius*(.19-.12*t));
      const glow=c.createRadialGradient(x,y,0,x,y,radius);
      glow.addColorStop(0,b.color);glow.addColorStop(1,b.color+'00');
      c.globalAlpha=.66*Math.exp(-5*t);c.fillStyle=glow;
      c.fillRect(x-radius,y-radius,radius*2,radius*2);
      for(const [j,v] of b.rays.entries()){
        if(t>=v.life)continue;
        const px=x+r*v.dx,py=y+r*v.dy+radius*t*t*.57;
        c.globalAlpha=min(1,(v.life-t)*1.55);
        c.strokeStyle=j%3?b.color:'#ffda71';c.lineWidth=2.2;
        c.fillStyle=b.color;
        c.globalAlpha*=.28;
        c.beginPath();c.arc(px,py,4,0,PI*2);c.fill();
        c.globalAlpha/=.28;
        c.beginPath();c.moveTo(x+trail*v.dx,y+trail*v.dy+radius*max(0,t-.088)**2*.57);c.lineTo(px,py);c.stroke();
        c.fillStyle='#fff8d1';
        if(j%5===0)sparkle(c,px,py,2.7+sin(21*t+j));
        else c.fillRect(px-1,py-1,2,2);
      }
    }
    c.restore();
  }

  function render() {
    if (shake > 0) shake = max(0, shake - .016);
    cam.position.set((random() - .5) * shake * .4, camY + (random() - .5) * shake * .4, camD);
    renderer.render(scene, cam); overlay(); drawFloors(); drawFinale(); guide();
  }

  soundUI(); resize();
  g = K.create(0, save.meta); A.rebuildSleighBase(K.HALF + .06); renderUI(); resize();
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    const dt = min(.05, (now - last) / 1000); last = now;
    if (!$('splash').hidden || document.hidden) return;
    step(dt); render();
  });

  if (location.search.includes('dev')) window.__keep = {
    get g() { return g; }, save, start, place, openMap,
    upgrade: id => { const ok = g.upgrade(id); flush(); renderUI(); return ok; },
    advance: s => { for (let t = 0; t < s; t += .03) step(.03); renderUI(); render(); },
    screen: (col, row) => toScreen(K.cellX(col), K.cellY(row)),
  };
})();
