// Original SVG art drawn in code: the keeper, the drowned menagerie, and card illustrations.
// No image files, no network — every portrait is shapes with gradients and a soft glow.

const DEFS = `<defs>
  <radialGradient id="glow" cx="50%" cy="38%"><stop offset="0%" stop-color="#ffe9b8" stop-opacity=".85"/>
  <stop offset="55%" stop-color="#ffb84d" stop-opacity=".28"/><stop offset="100%" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#14505e"/>
  <stop offset="100%" stop-color="#06222f"/></linearGradient>
  <linearGradient id="robe" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1d7a72"/>
  <stop offset="100%" stop-color="#0a3542"/></linearGradient>
  <linearGradient id="jellyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd9ec"/>
  <stop offset="100%" stop-color="#b45fd6"/></linearGradient>
  <linearGradient id="crabg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff9d6b"/>
  <stop offset="100%" stop-color="#b33c2a"/></linearGradient>
  <linearGradient id="bossg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5a3d8a"/>
  <stop offset="100%" stop-color="#1c1033"/></linearGradient>
</defs>`;

function frame(inner) {
  return `<svg viewBox="0 0 200 200" role="img">${DEFS}${inner}</svg>`;
}

export function heroPortrait() {
  return frame(`
  <circle cx="100" cy="96" r="88" fill="url(#glow)"/>
  <path d="M100 30 L138 178 Q100 192 62 178 Z" fill="url(#robe)"/>
  <path d="M100 30 L138 178 Q118 186 100 188 Z" fill="#ffffff" opacity=".08"/>
  <path d="M62 178 Q100 160 138 178 L138 186 Q100 198 62 186 Z" fill="#ffb84d"/>
  <circle cx="100" cy="58" r="27" fill="#f2c79b"/>
  <path d="M70 56 Q72 24 100 22 Q128 24 130 56 Q116 40 100 40 Q84 40 70 56Z" fill="#0d4a52"/>
  <path d="M70 56 L62 96 L76 92 L76 58Z M130 56 L138 96 L124 92 L124 58Z" fill="#0d4a52"/>
  <circle cx="90" cy="58" r="3.4" fill="#22303a"/><circle cx="110" cy="58" r="3.4" fill="#22303a"/>
  <path d="M92 72 Q100 77 108 72" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="82" cy="68" r="5" fill="#ff9d8a" opacity=".55"/><circle cx="118" cy="68" r="5" fill="#ff9d8a" opacity=".55"/>
  <path d="M126 104 Q150 96 152 118" stroke="#f2c79b" stroke-width="11" fill="none" stroke-linecap="round"/>
  <g><rect x="140" y="112" width="26" height="34" rx="5" fill="#3a2a12"/>
  <rect x="145" y="117" width="16" height="24" rx="3" fill="#ffd27a"/>
  <path d="M153 121 q6 8 0 15 q-6 -7 0 -15" fill="#ff8c2e"/>
  <path d="M146 112 q7 -10 14 0" stroke="#3a2a12" stroke-width="4" fill="none"/></g>
  <circle cx="100" cy="104" r="9" fill="#2ee6c8"/><circle cx="100" cy="104" r="4" fill="#eafffa"/>
  <path d="M40 150 q10 -8 20 0 q10 8 20 0 M120 162 q10 -8 20 0 q10 8 20 0" stroke="#2ee6c8"
    stroke-width="3.5" fill="none" opacity=".65" stroke-linecap="round"/>`);
}

const CREATURES = {
  imp: `
  <circle cx="100" cy="100" r="84" fill="url(#glow)" opacity=".35"/>
  <path d="M45 150 Q38 78 100 62 Q162 78 155 150 Q100 172 45 150Z" fill="#7a8b6f"/>
  <path d="M45 150 Q38 78 100 62 Q162 78 155 150 Q128 162 100 164 Q72 162 45 150Z" fill="#ffffff" opacity=".10"/>
  ${[62, 88, 114, 138].map((x) => `<circle cx="${x}" cy="${88 + (x % 3) * 9}" r="13" fill="#a8b89a"/>
    <circle cx="${x}" cy="${88 + (x % 3) * 9}" r="6" fill="#5c6e52"/>`).join('')}
  <circle cx="82" cy="118" r="8" fill="#ffe9b8"/><circle cx="118" cy="118" r="8" fill="#ffe9b8"/>
  <circle cx="82" cy="119" r="4" fill="#1c1408"/><circle cx="118" cy="119" r="4" fill="#1c1408"/>
  <path d="M78 142 Q100 132 122 142 L114 154 L106 144 L98 154 L90 144 L84 152Z" fill="#fff3d9"/>
  <path d="M52 74 L38 48 L64 62 M148 74 L162 48 L136 62" fill="#5c6e52"/>`,
  jelly: `
  <circle cx="100" cy="92" r="86" fill="url(#glow)"/>
  <path d="M42 108 Q42 40 100 38 Q158 40 158 108 Q144 96 130 108 Q116 96 100 108 Q84 96 70 108 Q56 96 42 108Z" fill="url(#jellyg)" opacity=".94"/>
  <ellipse cx="100" cy="82" rx="26" ry="20" fill="#ffe9b8"/>
  <path d="M100 66 q10 12 0 26 q-10 -14 0 -26" fill="#ff8c2e"/>
  <circle cx="78" cy="92" r="5" fill="#33163f"/><circle cx="122" cy="92" r="5" fill="#33163f"/>
  <path d="M90 104 Q100 110 110 104" stroke="#7a2c6e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  ${[58, 82, 106, 132].map((x, i) => `<path d="M${x} 110 q${i % 2 ? 12 : -12} 22 0 44 q${i % 2 ? -10 : 10} 16 2 30"
    stroke="#d98ae0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}
  <circle cx="52" cy="60" r="4" fill="#fff" opacity=".8"/><circle cx="150" cy="52" r="3" fill="#fff" opacity=".7"/>`,
  crab: `
  <circle cx="100" cy="104" r="84" fill="url(#glow)" opacity=".3"/>
  <path d="M30 168 L62 138 M170 168 L138 138 M44 180 L74 152 M156 180 L126 152" stroke="#8a2f1f" stroke-width="10" stroke-linecap="round"/>
  <ellipse cx="100" cy="122" rx="62" ry="42" fill="url(#crabg)"/>
  <path d="M52 108 Q100 88 148 108 M58 132 Q100 116 142 132" stroke="#7a2415" stroke-width="4" fill="none" opacity=".55"/>
  <circle cx="36" cy="78" r="27" fill="url(#crabg)"/><circle cx="164" cy="78" r="27" fill="url(#crabg)"/>
  <path d="M36 78 L20 58 Q40 52 48 66 M164 78 L180 58 Q160 52 152 66" fill="#8a2f1f"/>
  <path d="M84 88 L80 62 M116 88 L120 62" stroke="#8a2f1f" stroke-width="7" stroke-linecap="round"/>
  <circle cx="79" cy="56" r="11" fill="#fff3d9"/><circle cx="121" cy="56" r="11" fill="#fff3d9"/>
  <circle cx="79" cy="57" r="5.5" fill="#1c1408"/><circle cx="121" cy="57" r="5.5" fill="#1c1408"/>
  <path d="M84 140 Q100 150 116 140" stroke="#5c1a0d" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  eel: `
  <circle cx="100" cy="100" r="84" fill="url(#glow)" opacity=".35"/>
  <path d="M28 168 Q70 120 58 92 Q48 62 96 52 Q150 42 158 84 Q164 118 128 128" stroke="#2e8a6e"
    stroke-width="30" fill="none" stroke-linecap="round"/>
  <path d="M28 168 Q70 120 58 92 Q48 62 96 52 Q150 42 158 84 Q164 118 128 128" stroke="#57c79a"
    stroke-width="12" fill="none" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="128" cy="128" rx="30" ry="22" fill="#2e8a6e" transform="rotate(18 128 128)"/>
  <circle cx="138" cy="120" r="6" fill="#ffe9b8"/><circle cx="139" cy="121" r="3" fill="#10241c"/>
  <path d="M118 142 Q136 150 152 140 L144 152 L136 143 L128 152Z" fill="#fff3d9"/>
  <rect x="36" y="66" width="34" height="44" rx="4" fill="#fdf3d8" transform="rotate(-12 53 88)"/>
  <path d="M44 80 h20 M43 90 h22 M42 100 h16" stroke="#a33c2a" stroke-width="3" transform="rotate(-12 53 88)"/>
  <path d="M96 40 q6 -14 20 -16 M112 44 q12 -10 24 -8" stroke="#2ee6c8" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  choir: `
  <circle cx="100" cy="98" r="86" fill="url(#glow)" opacity=".45"/>
  ${[[58, 108, 34], [142, 108, 34], [100, 82, 42]].map(([x, y, r]) => `
  <path d="M${x - r} ${y + r + 26} Q${x - r} ${y - r} ${x} ${y - r} Q${x + r} ${y - r} ${x + r} ${y + r + 26}
    Q${x + r / 2} ${y + r + 12} ${x} ${y + r + 26} Q${x - r / 2} ${y + r + 12} ${x - r} ${y + r + 26}Z" fill="#cfe8e2" opacity=".92"/>
  <circle cx="${x - r / 3}" cy="${y - 4}" r="4.5" fill="#12303a"/><circle cx="${x + r / 3}" cy="${y - 4}" r="4.5" fill="#12303a"/>
  <ellipse cx="${x}" cy="${y + r / 2.4}" rx="${r / 3.4}" ry="${r / 2.5}" fill="#12303a"/>`).join('')}
  <path d="M34 44 q8 -10 16 0 M150 40 q8 -10 16 0 M92 24 q8 -10 16 0" stroke="#2ee6c8" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  warden: `
  <circle cx="100" cy="100" r="84" fill="url(#glow)" opacity=".3"/>
  <rect x="52" y="34" width="96" height="140" rx="14" fill="#4a5568"/>
  <rect x="52" y="34" width="96" height="140" rx="14" fill="#ffffff" opacity=".07"/>
  <path d="M52 70 h96 M52 140 h96" stroke="#2c3542" stroke-width="6"/>
  ${[64, 136].map((x) => [48, 162].map((y) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffb84d"/>`).join('')).join('')}
  <circle cx="100" cy="104" r="24" fill="#2c3542"/><circle cx="100" cy="104" r="15" fill="#ffb84d"/>
  <rect x="95" y="104" width="10" height="24" rx="4" fill="#2c3542"/>
  <circle cx="78" cy="56" r="6" fill="#ff8a76"/><circle cx="122" cy="56" r="6" fill="#ff8a76"/>
  <path d="M40 120 L18 150 M160 120 L182 150" stroke="#4a5568" stroke-width="16" stroke-linecap="round"/>
  <circle cx="16" cy="156" r="13" fill="#6b7a8f"/><circle cx="184" cy="156" r="13" fill="#6b7a8f"/>`,
  boss: `
  <circle cx="100" cy="96" r="90" fill="url(#glow)" opacity=".55"/>
  <path d="M100 16 L152 182 Q100 196 48 182 Z" fill="url(#bossg)"/>
  <path d="M100 16 L152 182 Q126 190 100 192Z" fill="#ffffff" opacity=".07"/>
  <ellipse cx="100" cy="66" rx="34" ry="40" fill="#e8ddf5"/>
  <ellipse cx="100" cy="62" rx="17" ry="22" fill="#fff"/>
  <circle cx="100" cy="64" r="10" fill="#6a3d9e"/><circle cx="100" cy="64" r="4.5" fill="#14082a"/>
  <path d="M76 96 Q100 108 124 96 L116 112 L108 100 L100 112 L92 100 L84 112Z" fill="#fff"/>
  <path d="M52 130 Q26 118 20 92 M148 130 Q174 118 180 92" stroke="#3d2566" stroke-width="15" fill="none" stroke-linecap="round"/>
  <rect x="6" y="64" width="30" height="40" rx="4" fill="#fdf3d8" transform="rotate(-14 21 84)"/>
  <rect x="164" y="64" width="30" height="40" rx="4" fill="#fdf3d8" transform="rotate(14 179 84)"/>
  <path d="M12 78 h18 M11 88 h19 M170 78 h18 M171 88 h19" stroke="#6a3d9e" stroke-width="3"/>
  ${[70, 100, 130].map((x) => `<circle cx="${x}" cy="150" r="6" fill="#ffb84d"/>`).join('')}`,
};

export function enemyPortrait(art) {
  return frame(CREATURES[art] || CREATURES.imp);
}

/** Small scene painted on each card face, keyed by the card's icon. */
export function cardArt(icon) {
  const scenes = {
    flame: `<path d="M80 12 q26 30 12 52 q-6 10 -12 10 q-6 0 -12 -10 q-14 -22 12 -52" fill="#ff8c2e"/>
      <path d="M80 38 q14 16 6 30 q-3 5 -6 5 q-3 0 -6 -5 q-8 -14 6 -30" fill="#ffd27a"/>`,
    ember: `<circle cx="52" cy="58" r="13" fill="#ff8c2e"/><circle cx="86" cy="38" r="10" fill="#ffb84d"/>
      <circle cx="112" cy="64" r="8" fill="#ff7a66"/><circle cx="70" cy="76" r="6" fill="#ffd27a"/>`,
    shield: `<path d="M80 10 L118 24 V52 Q118 82 80 94 Q42 82 42 52 V24Z" fill="#9fdcff"/>
      <path d="M80 20 L108 30 V52 Q108 74 80 84 Q52 74 52 52 V30Z" fill="#1d6a72"/>
      <circle cx="80" cy="52" r="11" fill="#ffb84d"/>`,
    wave: `<path d="M8 62 Q32 34 56 58 Q80 82 104 56 Q128 32 152 58 L152 96 L8 96Z" fill="#2e9ec7"/>
      <path d="M8 62 Q32 34 56 58 Q80 82 104 56 Q128 32 152 58" stroke="#eafffa" stroke-width="6" fill="none"/>`,
    shell: `<path d="M30 84 Q26 34 80 26 Q134 34 130 84 Q80 98 30 84Z" fill="#f3c6a5"/>
      <path d="M80 26 V92 M52 34 Q58 64 56 90 M108 34 Q102 64 104 90" stroke="#b3774d" stroke-width="4" fill="none"/>`,
    drop: `<path d="M80 8 Q112 46 112 66 a32 26 0 1 1 -64 0 Q48 46 80 8" fill="#57c7e8"/>
      <ellipse cx="66" cy="62" rx="8" ry="13" fill="#eafffa" opacity=".75"/>`,
    hook: `<path d="M104 8 V58 Q104 88 76 88 Q50 88 50 64" stroke="#d8dee6" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M50 64 L34 48 M50 64 L66 50" stroke="#d8dee6" stroke-width="9" stroke-linecap="round"/>`,
    net: `<path d="M24 16 L136 16 L116 88 L44 88Z" fill="none" stroke="#e8ddc0" stroke-width="3"/>
      <path d="M48 16 L58 88 M80 16 V88 M112 16 L102 88 M30 42 H130 M36 66 H124" stroke="#e8ddc0" stroke-width="2.5"/>`,
    lantern: `<rect x="58" y="26" width="44" height="58" rx="8" fill="#3a2a12"/>
      <rect x="66" y="34" width="28" height="42" rx="5" fill="#ffd27a"/>
      <path d="M80 44 q10 12 0 24 q-10 -12 0 -24" fill="#ff8c2e"/>
      <path d="M66 26 q14 -18 28 0" stroke="#3a2a12" stroke-width="6" fill="none"/>`,
    rock: `<path d="M34 84 L46 40 L84 22 L122 44 L128 84Z" fill="#8a97a5"/>
      <path d="M46 40 L84 58 L122 44 M84 58 V84" stroke="#5c6a78" stroke-width="4" fill="none"/>`,
    bubble: `<circle cx="58" cy="62" r="24" fill="#bff3e6" opacity=".55"/><circle cx="104" cy="40" r="17" fill="#bff3e6" opacity=".7"/>
      <circle cx="118" cy="74" r="12" fill="#bff3e6" opacity=".5"/>
      <circle cx="50" cy="54" r="6" fill="#fff"/><circle cx="98" cy="34" r="4" fill="#fff"/>`,
    whale: `<path d="M14 62 Q50 26 104 34 Q138 40 148 26 L146 54 Q120 84 66 82 Q30 80 14 62Z" fill="#3d7ab8"/>
      <circle cx="44" cy="56" r="5" fill="#0a2233"/><path d="M60 80 q20 10 44 2" stroke="#eafffa" stroke-width="4" fill="none"/>`,
    storm: `<path d="M88 6 L44 56 H74 L60 96 L116 40 H84Z" fill="#ffd27a" stroke="#c96a12" stroke-width="3"/>`,
    anchor: `<circle cx="80" cy="18" r="10" fill="none" stroke="#d8dee6" stroke-width="7"/>
      <path d="M80 28 V84 M52 44 H108 M34 62 Q40 92 80 92 Q120 92 126 62" stroke="#d8dee6" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M34 62 L24 44 M34 62 L52 54 M126 62 L136 44 M126 62 L108 54" stroke="#d8dee6" stroke-width="8" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 160 100" role="img">
    <rect width="160" height="100" fill="url(#sea)"/>${DEFS}
    <circle cx="80" cy="50" r="46" fill="url(#glow)"/>${scenes[icon] || scenes.flame}</svg>`;
}
