/* RackScan · machine sketches.
   Inline SVG drawings, one per machine type, coloured by CSS classes (see .sk in index.html)
   so they follow the light/dark theme. A machine gets its drawing from its name (FR or EN)
   or, failing that, from the prefix of its code (lp-01 → leg press). */
(function (root) {
  'use strict';
  const shadow = (cx, rx) => `<ellipse class="d" cx="${cx}" cy="185" rx="${rx + 18}" ry="8" opacity=".5"/><ellipse class="d" cx="${cx}" cy="185" rx="${rx}" ry="5"/>`;
  // A weight plate seen face-on, with a hint of the plate behind it.
  const plate = (x, y, r) => `<g transform="translate(${x} ${y})"><circle class="h" cx="3.5" cy="-2.6" r="${r}"/><circle class="r" r="${r}"/><circle class="e" r="${(r * 0.74).toFixed(1)}"/><circle class="h" r="${(r * 0.3).toFixed(1)}"/><circle class="c" r="${(r * 0.15).toFixed(1)}"/></g>`;

  const S = {};

  S.legpress = `<svg class="sk" viewBox="0 0 320 200" aria-hidden="true">${shadow(156, 124)}
<rect class="f" x="35" y="165" width="256" height="9" rx="3"/>
<rect class="f" x="265" y="23" width="12" height="146" rx="3"/>
<g transform="translate(137 159) rotate(-45)"><rect class="f" x="-4" y="-6" width="204" height="12" rx="4"/></g>
<rect class="s" x="26" y="172" width="256" height="10" rx="3"/><rect class="h" x="28" y="172" width="252" height="2.4" rx="1.2"/>
<rect class="r" x="26" y="181" width="18" height="4" rx="1.5"/><rect class="r" x="264" y="181" width="18" height="4" rx="1.5"/>
<rect class="s" x="256" y="30" width="12" height="146" rx="3"/><rect class="h" x="256" y="32" width="3" height="140" rx="1.5"/>
<g transform="translate(52 145) rotate(-12.5)"><rect class="s" x="-4" y="-28" width="8" height="56" rx="3"/></g>
<rect class="s" x="86" y="148" width="10" height="26" rx="2"/>
<g transform="translate(54 126) rotate(47.3)"><rect class="s" x="-32" y="4" width="64" height="5" rx="2"/><rect class="p" x="-35" y="-8" width="70" height="13" rx="6"/><rect class="q" x="-31" y="-8" width="62" height="3" rx="1.5"/></g>
<g transform="translate(94 148) rotate(-18.4)"><rect class="s" x="-18" y="4" width="36" height="5" rx="2"/><rect class="p" x="-21" y="-8" width="42" height="13" rx="6"/><rect class="q" x="-17" y="-8" width="34" height="3" rx="1.5"/></g>
<g transform="translate(128 166) rotate(-45)">
<rect class="s" x="-4" y="-6" width="204" height="12" rx="4"/><rect class="h" x="0" y="-6" width="196" height="2.4" rx="1.2"/>
<rect class="r" x="196" y="-8" width="10" height="16" rx="2"/>
<circle class="c" cx="62" cy="-7" r="3"/><circle class="c" cx="124" cy="-7" r="3"/>
<rect class="s" x="52" y="-22" width="80" height="14" rx="3"/><rect class="h" x="54" y="-22" width="76" height="2.4" rx="1.2"/>
<path class="s" d="M53 -22 L53 -50 L76 -22 Z"/>
<rect class="s" x="44" y="-80" width="9" height="64" rx="3"/><rect class="r" x="40.5" y="-76" width="4.5" height="56" rx="2"/>
</g>
${plate(148, 75, 19)}${plate(180, 63, 25)}
</svg>`;

  S.rack = `<svg class="sk" viewBox="0 0 320 200" aria-hidden="true">${shadow(164, 100)}
<rect class="f" x="124" y="12" width="10" height="158" rx="2"/><rect class="f" x="222" y="12" width="10" height="158" rx="2"/>
<rect class="f" x="124" y="12" width="108" height="8" rx="2"/><rect class="f" x="118" y="164" width="120" height="7" rx="2"/>
<path class="h" d="M106 26 L116 26 L134 14 L124 14 Z"/><path class="h" d="M204 26 L214 26 L232 14 L222 14 Z"/>
<path class="s" d="M100 182 L114 182 L136 168 L122 168 Z"/><path class="s" d="M198 182 L212 182 L234 168 L220 168 Z"/>
<path class="h" d="M114 124 L134 111 L134 116 L114 129 Z"/><path class="h" d="M212 124 L232 111 L232 116 L212 129 Z"/>
<rect class="s" x="106" y="24" width="10" height="158" rx="2"/><rect class="s" x="204" y="24" width="10" height="158" rx="2"/>
<rect class="h" x="106" y="26" width="2.4" height="154" rx="1.2"/><rect class="h" x="204" y="26" width="2.4" height="154" rx="1.2"/>
${Array.from({ length: 13 }, (_, k) => `<rect class="w" x="110" y="${40 + k * 10}" width="3" height="3" rx="1"/><rect class="w" x="208" y="${40 + k * 10}" width="3" height="3" rx="1"/>`).join('')}
<rect class="s" x="106" y="24" width="108" height="9" rx="2"/><rect class="h" x="108" y="24" width="104" height="2.4" rx="1.2"/>
<rect class="s" x="98" y="176" width="124" height="7" rx="2"/>
<rect class="r" x="96" y="182" width="16" height="3" rx="1.5"/><rect class="r" x="208" y="182" width="16" height="3" rx="1.5"/>
<path class="s" d="M116 120 h10 v5 h-10 Z"/><path class="s" d="M194 120 h10 v5 h-10 Z"/>
<path class="r" d="M114 66 h12 v14 h-4 v-9 h-8 Z"/><path class="r" d="M206 66 h-12 v14 h4 v-9 h8 Z"/>
<rect class="c" x="88" y="70" width="144" height="4.5" rx="2"/>
${Array.from({ length: 6 }, (_, k) => `<rect class="w" x="${128 + k * 4}" y="70.5" width="1.4" height="3.5"/><rect class="w" x="${172 + k * 4}" y="70.5" width="1.4" height="3.5"/>`).join('')}
<rect class="c" x="48" y="68" width="42" height="8.5" rx="2"/><rect class="c" x="230" y="68" width="42" height="8.5" rx="2"/>
<rect class="h" x="84" y="65" width="6" height="14.5" rx="1.5"/><rect class="h" x="230" y="65" width="6" height="14.5" rx="1.5"/>
<rect class="p" x="73" y="46" width="11" height="52" rx="3"/><rect class="q" x="73" y="48" width="3" height="48" rx="1.5"/>
<rect class="r" x="64" y="48" width="9" height="48" rx="3"/><rect class="h" x="64" y="50" width="2" height="44" rx="1"/>
<rect class="p" x="236" y="46" width="11" height="52" rx="3"/><rect class="q" x="236" y="48" width="3" height="48" rx="1.5"/>
<rect class="r" x="247" y="48" width="9" height="48" rx="3"/><rect class="h" x="254" y="50" width="2" height="44" rx="1"/>
<rect class="r" x="58" y="66" width="6" height="13" rx="2"/><rect class="r" x="256" y="66" width="6" height="13" rx="2"/>
</svg>`;

  S.treadmill = `<svg class="sk" viewBox="0 0 320 200" aria-hidden="true">${shadow(156, 108)}
<g transform="translate(234 94) rotate(-14)"><rect class="f" x="-5" y="-44" width="10" height="88" rx="3"/></g>
<rect class="f" x="178" y="86" width="56" height="7" rx="3.5"/>
<rect class="s" x="44" y="160" width="208" height="18" rx="7"/><rect class="h" x="50" y="165" width="150" height="2.4" rx="1.2"/>
<rect class="r" x="50" y="153" width="186" height="8" rx="4"/>
${Array.from({ length: 14 }, (_, k) => `<rect class="w" x="${60 + k * 12.5}" y="155" width="1.2" height="4"/>`).join('')}
<rect class="c" x="58" y="160" width="168" height="4" rx="2"/>
<circle class="c" cx="54" cy="168" r="4.5"/><circle class="s" cx="54" cy="168" r="1.6"/>
<rect class="r" x="48" y="177" width="14" height="7" rx="2"/>
<path class="s" d="M204 178 V152 Q205 140 217 138 H246 Q262 138 264 154 L266 178 Z"/>
<path class="h" d="M209 147 Q212 141.5 218 141 H246 Q256 141 259.5 148 L258 149 Q255 143.6 246 143.6 H218 Q213.6 144 211.5 148 Z"/>
<circle class="r" cx="256" cy="180" r="5"/><circle class="c" cx="256" cy="180" r="1.8"/>
<g transform="translate(226 100) rotate(-14)"><rect class="s" x="-5" y="-44" width="10" height="88" rx="3"/><rect class="h" x="-5" y="-42" width="2.6" height="84" rx="1.3"/></g>
<rect class="s" x="168" y="92" width="60" height="7" rx="3.5"/><rect class="c" x="176" y="90.5" width="22" height="10" rx="3"/>
<g transform="translate(208 54) rotate(-16)">
<rect class="s" x="-36" y="-15" width="70" height="28" rx="7"/><rect class="h" x="-31" y="-15" width="60" height="2.6" rx="1.3"/>
<rect class="r" x="-28" y="-9" width="46" height="16" rx="3"/>
${[3, 5, 7, 9, 11, 8, 6].map((h, k) => `<rect class="g" x="${-24 + k * 5.4}" y="${4 - h}" width="3.4" height="${h}" rx="1"/>`).join('')}
<circle class="p" cx="26" cy="-1" r="4"/>
</g>
</svg>`;

  S.pulldown = `<svg class="sk" viewBox="0 0 320 200" aria-hidden="true">${shadow(158, 96)}
<rect class="f" x="76" y="168" width="176" height="7" rx="2"/>
<circle class="o" cx="158" cy="106" r="9"/>
<rect class="s" x="68" y="174" width="178" height="8" rx="2"/><rect class="h" x="70" y="174" width="174" height="2.2" rx="1.1"/>
<rect class="r" x="66" y="181" width="16" height="4" rx="1.5"/><rect class="r" x="230" y="181" width="16" height="4" rx="1.5"/>
<rect class="s" x="198" y="20" width="8" height="156" rx="2"/><rect class="s" x="232" y="20" width="8" height="156" rx="2"/>
<rect class="c" x="210" y="30" width="2" height="144"/><rect class="c" x="226" y="30" width="2" height="144"/>
${Array.from({ length: 11 }, (_, k) => `<rect class="r" x="207" y="${124 + k * 4.6}" width="24" height="4" rx="1"/>`).join('')}
<rect class="s" x="206" y="117" width="26" height="6.5" rx="2"/>
<circle class="p" cx="219" cy="151.5" r="3.2"/>
<rect class="s" x="84" y="16" width="160" height="9" rx="3"/><rect class="h" x="86" y="16" width="156" height="2.4" rx="1.2"/>
<path class="k" d="M219 117 V34"/><path class="k" d="M219 28 H93"/><path class="k" d="M87 38 V83"/>
<circle class="c" cx="219" cy="32" r="6"/><circle class="s" cx="219" cy="32" r="2"/>
<rect class="s" x="86" y="24" width="14" height="11" rx="2"/><circle class="c" cx="93" cy="35" r="6"/><circle class="s" cx="93" cy="35" r="2"/>
<path class="kb" d="M44 101 L56 89 H118 L130 101"/><path class="kg" d="M45.5 99.5 L52 93"/><path class="kg" d="M122 93 L128.5 99.5"/>
<circle class="c" cx="87" cy="86" r="3.2"/><circle class="s" cx="87" cy="86" r="1.3"/>
<rect class="s" x="104" y="136" width="9" height="40" rx="2"/><circle class="s" cx="116" cy="152" r="3"/>
<rect class="p" x="84" y="126" width="48" height="12" rx="6"/><rect class="q" x="88" y="126" width="40" height="3" rx="1.5"/>
<rect class="s" x="146" y="112" width="8" height="64" rx="2"/>
<circle class="p" cx="150" cy="112" r="9"/><circle class="q" cx="147" cy="109" r="3"/><circle class="s" cx="150" cy="112" r="2.4"/>
</svg>`;

  // Which drawing a machine gets: first by name (FR + EN), then by code prefix.
  const BY_NAME = [
    ['legpress', /presse (a|aux) (cuisses|jambes)|leg ?press|presse 45/],
    ['pulldown', /tirage (vertical|poitrine|haut)|lat ?pull|pulldown/],
    ['treadmill', /tapis (de course|roulant)|treadmill/],
    ['rack', /rack (a|de) squat|squat (rack|stand)|power ?rack|cage (a|de) squat|half ?rack/],
  ];
  const BY_CODE = { lp: 'legpress', lpd: 'pulldown', tm: 'treadmill', sr: 'rack' };
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  function sketchKey(m) {
    if (!m) return null;
    const name = norm(m.name);
    for (const [key, re] of BY_NAME) if (S[key] && re.test(name)) return key;
    const pre = norm(m.id).split('-')[0];
    return S[BY_CODE[pre]] ? BY_CODE[pre] : null;
  }

  root.RACKSCAN_SKETCHES = { all: S, keyFor: sketchKey, svgFor: (m) => { const k = sketchKey(m); return k ? S[k] : ''; } };
})(typeof window !== 'undefined' ? window : globalThis);
