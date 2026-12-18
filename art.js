// Tranh siêu anh hùng gốc (tự vẽ bằng SVG) — không dùng hình có bản quyền.
const ART = (() => {
  const W = 800, H = 600;
  const wrap = (body, defs = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;

  // bộ sinh số ngẫu nhiên cố định để tranh luôn giống nhau
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const stars = (n, seed, color = '#fff', maxR = 3) => {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(0.8 + r() * maxR).toFixed(1)}" fill="${color}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
    return s;
  };
  const star5 = (cx, cy, R, fill, rot = 0) => {
    let p = [];
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2 + rot, rr = i % 2 ? R * 0.45 : R;
      p.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    }
    return `<polygon points="${p.join(' ')}" fill="${fill}"/>`;
  };
  const city = (seed, color, winColor, baseY = 400) => {
    const r = rng(seed); let s = '', x = -10;
    while (x < W) {
      const w = 60 + r() * 70;
      const top = baseY - 60 + r() * 140;
      s += `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${H - top}" fill="${color}"/>`;
      for (let wy = top + 14; wy < H - 20; wy += 28)
        for (let wx = x + 10; wx < x + w - 16; wx += 22)
          if (r() > 0.35) s += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="10" height="14" rx="2" fill="${winColor}"/>`;
      x += w + 6;
    }
    return s;
  };

  const list = [];

  // 1. Siêu anh hùng bay trên thành phố
  list.push({
    id: 'hero-fly', name: 'Bay lên!',
    svg: wrap(`
<rect width="800" height="600" fill="url(#sky1)"/>
<circle cx="650" cy="120" r="70" fill="#ffe066"/>
<g fill="#fff" opacity=".9"><ellipse cx="140" cy="110" rx="75" ry="28"/><ellipse cx="190" cy="92" rx="50" ry="32"/><ellipse cx="540" cy="250" rx="65" ry="22"/><ellipse cx="580" cy="238" rx="40" ry="24"/></g>
${city(7, '#3b2a6b', '#ffd166', 420)}
<g stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"><line x1="60" y1="250" x2="170" y2="270"/><line x1="40" y1="320" x2="190" y2="330"/><line x1="90" y1="380" x2="200" y2="378"/></g>
<g transform="translate(420,300) rotate(-18)">
  <path d="M-30,-30 C-130,-70 -210,-20 -280,-50 C-240,10 -180,50 -40,32 Z" fill="#e63946"/>
  <rect x="-175" y="-32" width="130" height="30" rx="15" fill="#1d4ed8"/>
  <rect x="-175" y="4" width="130" height="30" rx="15" fill="#1d4ed8"/>
  <rect x="-195" y="-34" width="50" height="34" rx="12" fill="#e63946"/>
  <rect x="-195" y="2" width="50" height="34" rx="12" fill="#e63946"/>
  <rect x="-70" y="-42" width="160" height="84" rx="42" fill="#1d4ed8"/>
  <rect x="-20" y="-42" width="18" height="84" fill="#ffd60a"/>
  ${star5(40, 0, 26, '#ffd60a')}
  <rect x="60" y="-82" width="120" height="30" rx="15" fill="#1d4ed8"/>
  <circle cx="186" cy="-67" r="22" fill="#e63946"/>
  <circle cx="120" cy="0" r="44" fill="#ffd1a6"/>
  <path d="M78,-12 a44,44 0 0 1 84,-6 l-6,-20 a44,44 0 0 0 -72,4 z" fill="#3b2416"/>
  <rect x="80" y="-18" width="82" height="24" rx="12" fill="#e63946"/>
  <ellipse cx="108" cy="-6" rx="10" ry="8" fill="#fff"/><ellipse cx="140" cy="-6" rx="10" ry="8" fill="#fff"/>
  <path d="M110,20 q14,12 28,0" stroke="#7a3b1e" stroke-width="5" fill="none" stroke-linecap="round"/>
</g>`, `<linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff6b8b"/><stop offset="1" stop-color="#7a4cff"/></linearGradient>`)
  });

  // 2. Robot siêu nhân
  list.push({
    id: 'robot', name: 'Robot',
    svg: wrap(`
<rect width="800" height="600" fill="url(#bg2)"/>
${stars(40, 3, '#fff7ae', 4)}
<rect x="0" y="520" width="800" height="80" fill="#2a9d8f"/>
<g stroke="#ffd60a" stroke-width="10" fill="none" stroke-linejoin="round"><path d="M110,140 l30,40 l-25,10 l35,50"/><path d="M690,130 l-30,40 l25,10 l-35,50"/></g>
<line x1="400" y1="70" x2="400" y2="120" stroke="#94a3b8" stroke-width="10"/><circle cx="400" cy="62" r="18" fill="#ef4444"/>
<g transform="rotate(-35 300 330)"><rect x="160" y="310" width="150" height="44" rx="22" fill="#94a3b8"/><circle cx="160" cy="332" r="34" fill="#f97316"/></g>
<g transform="rotate(35 500 330)"><rect x="490" y="310" width="150" height="44" rx="22" fill="#94a3b8"/><circle cx="640" cy="332" r="34" fill="#f97316"/></g>
<rect x="330" y="430" width="50" height="90" rx="10" fill="#94a3b8"/><rect x="420" y="430" width="50" height="90" rx="10" fill="#94a3b8"/>
<rect x="310" y="500" width="80" height="34" rx="14" fill="#f97316"/><rect x="410" y="500" width="80" height="34" rx="14" fill="#f97316"/>
<rect x="290" y="270" width="220" height="180" rx="40" fill="#e2e8f0"/>
<rect x="340" y="305" width="120" height="100" rx="20" fill="#cbd5e1"/>
<path d="M400,385 c-40,-25 -40,-60 -15,-60 c10,0 15,8 15,14 c0,-6 5,-14 15,-14 c25,0 25,35 -15,60z" fill="#ef4444"/>
<rect x="280" y="115" width="240" height="170" rx="46" fill="#e2e8f0"/>
<rect x="305" y="140" width="190" height="120" rx="30" fill="#1e293b"/>
<circle cx="355" cy="190" r="22" fill="#22d3ee"/><circle cx="445" cy="190" r="22" fill="#22d3ee"/>
<circle cx="362" cy="183" r="7" fill="#fff"/><circle cx="452" cy="183" r="7" fill="#fff"/>
<path d="M365,228 q35,26 70,0" stroke="#22d3ee" stroke-width="8" fill="none" stroke-linecap="round"/>
<circle cx="270" cy="200" r="20" fill="#f97316"/><circle cx="530" cy="200" r="20" fill="#f97316"/>`,
      `<radialGradient id="bg2" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#4cc9f0"/><stop offset="1" stop-color="#3a0ca3"/></radialGradient>`)
  });

  // 3. Nữ siêu anh hùng
  list.push({
    id: 'hero-girl', name: 'Siêu nhân nữ',
    svg: wrap(`
<rect width="800" height="600" fill="#bde0fe"/>
<g fill="none" stroke-width="34">
<circle cx="400" cy="640" r="430" stroke="#ff595e"/><circle cx="400" cy="640" r="396" stroke="#ffca3a"/><circle cx="400" cy="640" r="362" stroke="#8ac926"/><circle cx="400" cy="640" r="328" stroke="#1982c4"/><circle cx="400" cy="640" r="294" stroke="#6a4c93"/></g>
<g fill="#fff"><ellipse cx="120" cy="520" rx="110" ry="50"/><ellipse cx="190" cy="490" rx="70" ry="50"/><ellipse cx="690" cy="520" rx="110" ry="50"/><ellipse cx="620" cy="490" rx="70" ry="50"/></g>
<rect x="0" y="560" width="800" height="40" fill="#fff"/>
<path d="M330,230 L250,560 L550,560 L470,230 Z" fill="#ff4d9d"/>
<path d="M352,250 q-70,30 -40,110 l40,-10 q-20,-50 18,-70z" fill="#ffd1a6"/>
<path d="M448,250 q70,30 40,110 l-40,-10 q20,-50 -18,-70z" fill="#ffd1a6"/>
<path d="M312,350 l20,22 l24,-28z" fill="#8338ec"/><path d="M488,350 l-20,22 l-24,-28z" fill="#8338ec"/>
<rect x="345" y="230" width="110" height="160" rx="40" fill="#8338ec"/>
<rect x="345" y="370" width="110" height="20" fill="#ffd60a"/>
<rect x="352" y="385" width="42" height="140" rx="18" fill="#8338ec"/><rect x="406" y="385" width="42" height="140" rx="18" fill="#8338ec"/>
<rect x="345" y="480" width="54" height="64" rx="16" fill="#ff4d9d"/><rect x="401" y="480" width="54" height="64" rx="16" fill="#ff4d9d"/>
${star5(400, 300, 34, '#ffd60a')}
<path d="M330,170 q-60,40 -40,130 q30,-20 30,-70z" fill="#5a3825"/>
<path d="M470,170 q60,40 40,130 q-30,-20 -30,-70z" fill="#5a3825"/>
<circle cx="400" cy="160" r="72" fill="#ffd1a6"/>
<path d="M328,160 q0,-80 72,-82 q72,2 72,82 q-20,-50 -72,-46 q-52,-4 -72,46z" fill="#5a3825"/>
<path d="M335,150 q65,-20 130,0 l0,32 q-30,10 -50,-4 q-15,-6 -30,0 q-20,14 -50,4z" fill="#8338ec"/>
<ellipse cx="375" cy="165" rx="14" ry="11" fill="#fff"/><ellipse cx="425" cy="165" rx="14" ry="11" fill="#fff"/>
<circle cx="377" cy="166" r="6" fill="#222"/><circle cx="427" cy="166" r="6" fill="#222"/>
<path d="M378,200 q22,18 44,0" stroke="#c2410c" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="355" cy="195" r="9" fill="#ff8fab" opacity=".7"/><circle cx="445" cy="195" r="9" fill="#ff8fab" opacity=".7"/>`)
  });

  // 4. Tên lửa vũ trụ
  list.push({
    id: 'rocket', name: 'Tên lửa',
    svg: wrap(`
<rect width="800" height="600" fill="#14213d"/>
${stars(90, 11, '#fff', 2.5)}
<circle cx="140" cy="140" r="70" fill="#f4a261"/><ellipse cx="140" cy="140" rx="120" ry="22" fill="none" stroke="#e9c46a" stroke-width="12" transform="rotate(-15 140 140)"/>
<circle cx="120" cy="120" r="12" fill="#e76f51"/><circle cx="165" cy="160" r="9" fill="#e76f51"/>
<circle cx="680" cy="500" r="110" fill="#90e0ef"/><circle cx="640" cy="470" r="22" fill="#48cae4"/><circle cx="720" cy="540" r="30" fill="#48cae4"/><circle cx="700" cy="440" r="14" fill="#48cae4"/>
<circle cx="640" cy="110" r="36" fill="#fefae0"/><circle cx="628" cy="100" r="7" fill="#e9edc9"/><circle cx="650" cy="122" r="9" fill="#e9edc9"/>
<g transform="translate(400,320) rotate(35)">
  <path d="M-34,110 q34,140 68,0z" fill="#ffd60a"/><path d="M-22,110 q22,90 44,0z" fill="#ff7b00"/>
  <path d="M-55,40 l-50,90 l55,-20z" fill="#e63946"/><path d="M55,40 l50,90 l-55,-20z" fill="#e63946"/>
  <path d="M0,-170 C70,-110 70,40 55,115 L-55,115 C-70,40 -70,-110 0,-170z" fill="#f1f5f9"/>
  <path d="M0,-170 C30,-145 45,-120 52,-95 L-52,-95 C-45,-120 -30,-145 0,-170z" fill="#e63946"/>
  <circle cx="0" cy="-20" r="34" fill="#94a3b8"/><circle cx="0" cy="-20" r="25" fill="#4cc9f0"/><circle cx="-8" cy="-28" r="7" fill="#fff"/>
  <rect x="-55" y="60" width="110" height="18" fill="#1d4ed8"/>
  ${star5(0, 35, 16, '#ffd60a')}
</g>`)
  });

  // 5. Khiên tia chớp
  let rays = '';
  for (let i = 0; i < 24; i++) {
    const a1 = (i / 24) * Math.PI * 2, a2 = ((i + 0.5) / 24) * Math.PI * 2, R = 700;
    rays += `<path d="M400,300 L${(400 + Math.cos(a1) * R).toFixed(0)},${(300 + Math.sin(a1) * R).toFixed(0)} L${(400 + Math.cos(a2) * R).toFixed(0)},${(300 + Math.sin(a2) * R).toFixed(0)}z" fill="#ffd166"/>`;
  }
  list.push({
    id: 'shield', name: 'Khiên tia chớp',
    svg: wrap(`
<rect width="800" height="600" fill="#ff9f1c"/>${rays}
${star5(110, 110, 40, '#fff')}${star5(690, 120, 34, '#fff', .3)}${star5(120, 490, 30, '#fff', .5)}${star5(700, 480, 44, '#fff', .2)}
<path d="M400,70 C470,100 540,105 590,100 C600,300 540,450 400,540 C260,450 200,300 210,100 C260,105 330,100 400,70z" fill="#fff"/>
<path d="M400,95 C465,122 525,128 568,124 C572,300 520,425 400,510 C280,425 228,300 232,124 C275,128 335,122 400,95z" fill="#d62828"/>
<path d="M400,140 C450,160 495,166 528,163 C528,300 488,395 400,460 C312,395 272,300 272,163 C305,166 350,160 400,140z" fill="#003049"/>
<path d="M425,170 L340,320 L395,320 L360,440 L465,270 L408,270 L450,170z" fill="#fcbf49" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>`)
  });

  // 6. Chó siêu nhân
  list.push({
    id: 'dog', name: 'Cún siêu nhân',
    svg: wrap(`
<rect width="800" height="600" fill="#8ecae6"/>
<g fill="#fff"><ellipse cx="150" cy="100" rx="80" ry="30"/><ellipse cx="200" cy="80" rx="55" ry="35"/><ellipse cx="620" cy="140" rx="90" ry="30"/></g>
<circle cx="700" cy="70" r="45" fill="#ffd60a"/>
<path d="M0,420 Q200,360 400,410 T800,400 L800,600 L0,600z" fill="#80b918"/>
<path d="M0,480 Q250,440 500,490 T800,470 L800,600 L0,600z" fill="#55a630"/>
<g fill="#ff4d6d"><circle cx="90" cy="520" r="12"/><circle cx="150" cy="560" r="10"/><circle cx="700" cy="530" r="12"/><circle cx="640" cy="570" r="10"/></g>
<g fill="#ffd60a"><circle cx="90" cy="520" r="5"/><circle cx="150" cy="560" r="4"/><circle cx="700" cy="530" r="5"/><circle cx="640" cy="570" r="4"/></g>
<path d="M330,300 Q250,420 230,560 L570,560 Q550,420 470,300z" fill="#e63946"/>
<ellipse cx="400" cy="450" rx="110" ry="100" fill="#c68b59"/>
<ellipse cx="400" cy="470" rx="60" ry="70" fill="#f6e0c4"/>
<ellipse cx="340" cy="545" rx="40" ry="24" fill="#c68b59"/><ellipse cx="460" cy="545" rx="40" ry="24" fill="#c68b59"/>
<path d="M330,350 L470,350 L460,380 L340,380z" fill="#ffd60a"/>
<ellipse cx="290" cy="240" rx="45" ry="90" fill="#7f5539" transform="rotate(20 290 240)"/>
<ellipse cx="510" cy="240" rx="45" ry="90" fill="#7f5539" transform="rotate(-20 510 240)"/>
<circle cx="400" cy="230" r="110" fill="#c68b59"/>
<ellipse cx="400" cy="285" rx="62" ry="48" fill="#f6e0c4"/>
<path d="M300,190 q100,-40 200,0 l-6,50 q-45,12 -75,-6 q-19,-8 -38,0 q-30,18 -75,6z" fill="#1d4ed8"/>
<ellipse cx="360" cy="212" rx="17" ry="15" fill="#fff"/><ellipse cx="440" cy="212" rx="17" ry="15" fill="#fff"/>
<circle cx="362" cy="214" r="8" fill="#222"/><circle cx="442" cy="214" r="8" fill="#222"/>
<ellipse cx="400" cy="262" rx="22" ry="15" fill="#222"/>
<path d="M375,292 q25,22 50,0" stroke="#222" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M392,300 q8,28 18,0z" fill="#ff6b8b"/>`)
  });

  return list.map(a => ({ ...a, builtin: true, src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(a.svg) }));
})();
