/* RackScan · machine sketches.
   Inline SVG drawings, one per machine type, coloured by CSS classes (see .sk in index.html)
   so they follow the light/dark theme. A machine gets its drawing from its name (FR or EN)
   or, failing that, from the prefix of its code (lp-01 → leg press). */
(function (root) {
  'use strict';
  const shadow = (cx, rx) => `<ellipse class="d" cx="${cx}" cy="185" rx="${rx + 18}" ry="8" opacity=".5"/><ellipse class="d" cx="${cx}" cy="185" rx="${rx}" ry="5"/>`;
  // A weight plate seen face-on, with a hint of the plate behind it.
  const plate = (x, y, r) => `<g transform="translate(${x} ${y})"><circle class="h" cx="3.5" cy="-2.6" r="${r}"/><circle class="r" r="${r}"/><circle class="e" r="${(r * 0.74).toFixed(1)}"/><circle class="h" r="${(r * 0.3).toFixed(1)}"/><circle class="c" r="${(r * 0.15).toFixed(1)}"/></g>`;

  // A blue roller pad seen end-on.
  const roller = (x, y, r) => `<circle class="p" cx="${x}" cy="${y}" r="${r}"/><circle class="q" cx="${(x - r * 0.34).toFixed(1)}" cy="${(y - r * 0.34).toFixed(1)}" r="${(r * 0.32).toFixed(1)}"/><circle class="s" cx="${x}" cy="${y}" r="${(r * 0.28).toFixed(1)}"/>`;
  // Weight stack: head plate, n plates, selector pin.
  const stack = (x, top, w, n) => `<rect class="s" x="${x - 1}" y="${top}" width="${w + 2}" height="6.5" rx="2"/>${Array.from({ length: n }, (_, k) => `<rect class="r" x="${x}" y="${(top + 7 + k * 4.6).toFixed(1)}" width="${w}" height="4" rx="1"/>`).join('')}<circle class="p" cx="${x + w / 2}" cy="${(top + 7 + Math.floor(n / 2) * 4.6 + 2).toFixed(1)}" r="3"/>`;
  // Side view of a selectorised tower (uprights, guide rods, stack, top pulley).
  const tower = (x, y0) => `<rect class="s" x="${x}" y="${y0}" width="7" height="${176 - y0}" rx="2"/><rect class="s" x="${x + 32}" y="${y0}" width="7" height="${176 - y0}" rx="2"/>
<rect class="c" x="${x + 11}" y="${y0 + 8}" width="2" height="${168 - y0}"/><rect class="c" x="${x + 26}" y="${y0 + 8}" width="2" height="${168 - y0}"/>
${stack(x + 8, 121, 23, 10)}<path class="k" d="M${x + 19.5} 121 V${y0 + 12}"/>
<rect class="s" x="${x - 4}" y="${y0 - 6}" width="47" height="9" rx="3"/><rect class="h" x="${x - 2}" y="${y0 - 6}" width="43" height="2.4" rx="1.2"/>
<circle class="c" cx="${x + 19.5}" cy="${y0 + 10}" r="5.5"/><circle class="s" cx="${x + 19.5}" cy="${y0 + 10}" r="1.8"/>`;
  // Kettlebell standing on a shelf whose top is at y.
  const bell = (x, y, r) => {
    const cy = y - r, f = (n) => n.toFixed(1), a0 = (200 * Math.PI) / 180, a1 = (255 * Math.PI) / 180, rr = r * 0.7;
    return `<path class="kr" stroke-width="${f(r * 0.3)}" d="M${f(x - r * 0.62)} ${f(cy - r * 0.62)} C${f(x - r * 0.8)} ${f(cy - r * 1.75)} ${f(x + r * 0.8)} ${f(cy - r * 1.75)} ${f(x + r * 0.62)} ${f(cy - r * 0.62)}"/><circle class="r" cx="${x}" cy="${f(cy)}" r="${r}"/><rect class="r" x="${f(x - r * 0.6)}" y="${f(y - r * 0.3)}" width="${f(r * 1.2)}" height="${f(r * 0.3)}" rx="1"/><path class="kh" stroke-width="${f(r * 0.14)}" d="M${f(x + Math.cos(a0) * rr)} ${f(cy + Math.sin(a0) * rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(x + Math.cos(a1) * rr)} ${f(cy + Math.sin(a1) * rr)}"/>`;
  };
  // Round fan / flywheel housing seen from the side.
  const fan = (x, y, r) => `<circle class="s" cx="${x}" cy="${y}" r="${r}"/><circle class="f" cx="${x}" cy="${y}" r="${(r * 0.8).toFixed(1)}"/>${Array.from({ length: 12 }, (_, k) => { const a = (k * Math.PI) / 6; return `<path class="e" d="M${(x + Math.cos(a) * r * 0.22).toFixed(1)} ${(y + Math.sin(a) * r * 0.22).toFixed(1)} L${(x + Math.cos(a) * r * 0.78).toFixed(1)} ${(y + Math.sin(a) * r * 0.78).toFixed(1)}"/>`; }).join('')}<circle class="e" cx="${x}" cy="${y}" r="${(r * 0.52).toFixed(1)}"/><circle class="h" cx="${x}" cy="${y}" r="${(r * 0.2).toFixed(1)}"/><circle class="c" cx="${x}" cy="${y}" r="${(r * 0.1).toFixed(1)}"/>`;
  const holes = (x, y0, n, step) => Array.from({ length: n }, (_, k) => `<rect class="w" x="${x}" y="${y0 + k * step}" width="3" height="3" rx="1"/>`).join('');
  const svg = (body) => `<svg class="sk" viewBox="0 0 320 200" aria-hidden="true">${body}</svg>`;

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

  S.hacksquat = svg(`${shadow(152, 116)}
<rect class="f" x="49" y="165" width="222" height="9" rx="3"/><rect class="f" x="237" y="15" width="12" height="154" rx="3"/>
<g transform="translate(127 161) rotate(-52)"><rect class="f" x="-4" y="-6" width="196" height="12" rx="4"/></g>
<rect class="s" x="40" y="172" width="222" height="10" rx="3"/><rect class="h" x="42" y="172" width="218" height="2.4" rx="1.2"/>
<rect class="r" x="40" y="181" width="18" height="4" rx="1.5"/><rect class="r" x="244" y="181" width="18" height="4" rx="1.5"/>
<rect class="s" x="228" y="22" width="12" height="154" rx="3"/><rect class="h" x="228" y="24" width="3" height="148" rx="1.5"/>
<path class="s" d="M48 172 L48 164 L112 152 L116 172 Z"/>
<g transform="translate(80 157) rotate(-10.5)"><rect class="r" x="-35" y="-4" width="70" height="7" rx="2.5"/></g>
<g transform="translate(118 168) rotate(-52)">
<rect class="s" x="-4" y="-6" width="196" height="12" rx="4"/><rect class="h" x="0" y="-6" width="188" height="2.4" rx="1.2"/>
<rect class="r" x="188" y="-8" width="10" height="16" rx="2"/>
<circle class="c" cx="50" cy="-7" r="3"/><circle class="c" cx="136" cy="-7" r="3"/>
<rect class="s" x="40" y="-21" width="108" height="14" rx="3"/>
<rect class="p" x="46" y="-34" width="96" height="14" rx="6"/><rect class="q" x="50" y="-34" width="88" height="3" rx="1.5"/>
<rect class="s" x="136" y="-38" width="10" height="18" rx="2"/>
<rect class="p" x="134" y="-56" width="17" height="24" rx="7"/><rect class="q" x="136" y="-56" width="13" height="3.5" rx="1.7"/>
<rect class="r" x="118" y="-66" width="7" height="16" rx="3"/><rect class="s" x="120" y="-52" width="3" height="18"/>
</g>
${plate(134, 117, 21)}
`);

  S.legext = svg(`${shadow(160, 106)}
<rect class="f" x="70" y="168" width="196" height="7" rx="2"/>
<rect class="s" x="60" y="174" width="200" height="8" rx="2"/><rect class="h" x="62" y="174" width="196" height="2.2" rx="1.1"/>
<rect class="r" x="58" y="181" width="16" height="4" rx="1.5"/><rect class="r" x="244" y="181" width="16" height="4" rx="1.5"/>
${tower(214, 36)}
<circle class="c" cx="213" cy="168" r="4"/><path class="k" d="M209 168 H104 V134"/>
<rect class="s" x="96" y="135" width="118" height="7" rx="2"/><rect class="s" x="148" y="140" width="9" height="36" rx="2"/>
<rect class="s" x="182" y="86" width="34" height="7" rx="2"/>
<g transform="translate(173 94) rotate(11)"><rect class="s" x="5" y="-36" width="5" height="72" rx="2"/><rect class="p" x="-7" y="-38" width="13" height="76" rx="6"/><rect class="q" x="-7" y="-34" width="3" height="68" rx="1.5"/></g>
<rect class="p" x="94" y="121" width="74" height="14" rx="6"/><rect class="q" x="98" y="121" width="66" height="3" rx="1.5"/>
<circle class="o" cx="96" cy="159" r="8.5"/>
<g transform="translate(93 143) rotate(10)"><rect class="s" x="-3.5" y="-20" width="7" height="40" rx="3"/></g>
<circle class="s" cx="97" cy="124" r="9"/><circle class="c" cx="97" cy="124" r="4"/>
${roller(89, 163, 8.5)}
`);

  S.legcurl = svg(`${shadow(156, 112)}
<rect class="f" x="54" y="168" width="212" height="7" rx="2"/>
<rect class="s" x="44" y="174" width="216" height="8" rx="2"/><rect class="h" x="46" y="174" width="212" height="2.2" rx="1.1"/>
<rect class="r" x="42" y="181" width="16" height="4" rx="1.5"/><rect class="r" x="244" y="181" width="16" height="4" rx="1.5"/>
${tower(214, 36)}
<circle class="c" cx="213" cy="168" r="4"/><path class="k" d="M209 168 H120 V128"/>
<rect class="s" x="116" y="135" width="98" height="7" rx="2"/><rect class="s" x="150" y="140" width="9" height="36" rx="2"/>
<rect class="s" x="190" y="80" width="26" height="7" rx="2"/>
<g transform="translate(187 96) rotate(22)"><rect class="s" x="5" y="-34" width="5" height="68" rx="2"/><rect class="p" x="-7" y="-36" width="13" height="72" rx="6"/><rect class="q" x="-7" y="-32" width="3" height="64" rx="1.5"/></g>
<rect class="p" x="116" y="121" width="64" height="14" rx="6"/><rect class="q" x="120" y="121" width="56" height="3" rx="1.5"/>
<rect class="s" x="110" y="100" width="7" height="22" rx="2"/>
<rect class="p" x="110" y="94" width="52" height="12" rx="6"/><rect class="q" x="114" y="94" width="44" height="3" rx="1.5"/>
<circle class="o" cx="70" cy="125" r="8.5"/>
<g transform="translate(90 125) rotate(-9)"><rect class="s" x="-26" y="-3.5" width="52" height="7" rx="3"/></g>
<circle class="s" cx="114" cy="122" r="9"/><circle class="c" cx="114" cy="122" r="4"/>
${roller(63, 129, 8.5)}
`);

  S.smith = svg(`${shadow(166, 104)}
<rect class="f" x="120" y="12" width="10" height="158" rx="2"/><rect class="f" x="228" y="12" width="10" height="158" rx="2"/>
<rect class="f" x="120" y="12" width="118" height="8" rx="2"/><rect class="f" x="114" y="164" width="130" height="7" rx="2"/>
<path class="h" d="M102 26 L112 26 L130 14 L120 14 Z"/><path class="h" d="M210 26 L220 26 L238 14 L228 14 Z"/>
<path class="s" d="M96 182 L110 182 L132 168 L118 168 Z"/><path class="s" d="M204 182 L218 182 L240 168 L226 168 Z"/>
<rect class="c" x="118" y="30" width="3.5" height="146" rx="1.5"/><rect class="c" x="200" y="30" width="3.5" height="146" rx="1.5"/>
<rect class="s" x="102" y="24" width="10" height="158" rx="2"/><rect class="s" x="210" y="24" width="10" height="158" rx="2"/>
<rect class="h" x="102" y="26" width="2.4" height="154" rx="1.2"/><rect class="h" x="210" y="26" width="2.4" height="154" rx="1.2"/>
${Array.from({ length: 7 }, (_, k) => `<rect class="s" x="111" y="${44 + k * 18}" width="6" height="4" rx="1"/><rect class="s" x="205" y="${44 + k * 18}" width="6" height="4" rx="1"/>`).join('')}
<rect class="s" x="102" y="24" width="118" height="9" rx="2"/><rect class="h" x="104" y="24" width="114" height="2.4" rx="1.2"/>
<rect class="s" x="94" y="176" width="134" height="7" rx="2"/>
<rect class="r" x="92" y="182" width="16" height="3" rx="1.5"/><rect class="r" x="214" y="182" width="16" height="3" rx="1.5"/>
<rect class="c" x="80" y="84" width="162" height="4.5" rx="2"/>
<rect class="s" x="113" y="76" width="14" height="22" rx="3"/><rect class="s" x="195" y="76" width="14" height="22" rx="3"/>
<path class="r" d="M127 80 h6 v8 h-3 v-5 h-3 Z"/><path class="r" d="M195 80 h-6 v8 h3 v-5 h3 Z"/>
<rect class="c" x="44" y="82" width="42" height="8.5" rx="2"/><rect class="c" x="236" y="82" width="42" height="8.5" rx="2"/>
<rect class="h" x="82" y="79" width="6" height="14.5" rx="1.5"/><rect class="h" x="234" y="79" width="6" height="14.5" rx="1.5"/>
<rect class="p" x="70" y="60" width="11" height="52" rx="3"/><rect class="q" x="70" y="62" width="3" height="48" rx="1.5"/>
<rect class="r" x="61" y="62" width="9" height="48" rx="3"/><rect class="h" x="61" y="64" width="2" height="44" rx="1"/>
<rect class="p" x="241" y="60" width="11" height="52" rx="3"/><rect class="q" x="241" y="62" width="3" height="48" rx="1.5"/>
<rect class="r" x="252" y="62" width="9" height="48" rx="3"/><rect class="h" x="259" y="64" width="2" height="44" rx="1"/>
<rect class="r" x="55" y="80" width="6" height="13" rx="2"/><rect class="r" x="261" y="80" width="6" height="13" rx="2"/>
`);

  S.bench = svg(`${shadow(156, 110)}
<rect class="f" x="70" y="170" width="190" height="7" rx="2"/><rect class="f" x="232" y="54" width="10" height="118" rx="2"/>
<rect class="s" x="56" y="176" width="200" height="7" rx="2"/><rect class="h" x="58" y="176" width="196" height="2.2" rx="1.1"/>
<rect class="r" x="54" y="182" width="16" height="3" rx="1.5"/><rect class="r" x="242" y="182" width="16" height="3" rx="1.5"/>
<rect class="s" x="76" y="136" width="8" height="40" rx="2"/>
<path class="s" d="M150 139 L196 176 L186 176 L144 139 Z"/>
<rect class="s" x="222" y="60" width="10" height="116" rx="2"/><rect class="h" x="222" y="62" width="2.6" height="112" rx="1.3"/>
<rect class="s" x="68" y="134" width="136" height="6" rx="2"/>
<rect class="p" x="62" y="121" width="146" height="14" rx="6"/><rect class="q" x="66" y="121" width="138" height="3" rx="1.5"/>
${plate(226, 66, 31)}
`);

  S.cable = svg(`${shadow(160, 132)}
<rect class="s" x="28" y="176" width="264" height="8" rx="2"/><rect class="h" x="30" y="176" width="260" height="2.2" rx="1.1"/>
<rect class="r" x="26" y="182" width="16" height="3" rx="1.5"/><rect class="r" x="278" y="182" width="16" height="3" rx="1.5"/>
<rect class="s" x="34" y="22" width="8" height="156" rx="2"/><rect class="s" x="86" y="22" width="8" height="156" rx="2"/>
<rect class="c" x="52" y="30" width="2" height="146"/><rect class="c" x="74" y="30" width="2" height="146"/>
${stack(46, 120, 36, 10)}<path class="k" d="M64 120 V34"/>
<rect class="s" x="226" y="22" width="8" height="156" rx="2"/><rect class="s" x="278" y="22" width="8" height="156" rx="2"/>
<rect class="c" x="244" y="30" width="2" height="146"/><rect class="c" x="266" y="30" width="2" height="146"/>
${stack(238, 120, 36, 10)}<path class="k" d="M256 120 V34"/>
<rect class="s" x="30" y="16" width="260" height="10" rx="3"/><rect class="h" x="32" y="16" width="256" height="2.4" rx="1.1"/>
<circle class="c" cx="64" cy="33" r="5.5"/><circle class="s" cx="64" cy="33" r="1.8"/><circle class="c" cx="256" cy="33" r="5.5"/><circle class="s" cx="256" cy="33" r="1.8"/>
<path class="kc" stroke-width="3.5" d="M98 40 H222"/>
<rect class="s" x="96" y="26" width="8" height="150" rx="2"/><rect class="s" x="216" y="26" width="8" height="150" rx="2"/>
<rect class="s" x="94" y="58" width="13" height="16" rx="3"/><rect class="s" x="213" y="58" width="13" height="16" rx="3"/>
<circle class="c" cx="107" cy="74" r="4.5"/><circle class="c" cx="213" cy="74" r="4.5"/>
<path class="k" d="M109 76 L131 106"/><path class="k" d="M211 76 L189 106"/>
<path class="kc" stroke-width="2" d="M131 106 L124 116 M131 106 L138 116"/><path class="kc" stroke-width="2" d="M189 106 L182 116 M189 106 L196 116"/>
<rect class="r" x="121" y="115" width="20" height="6" rx="3"/><rect class="r" x="179" y="115" width="20" height="6" rx="3"/>
`);

  S.pecdeck = svg(`${shadow(160, 84)}
<rect class="s" x="92" y="176" width="136" height="8" rx="2"/><rect class="h" x="94" y="176" width="132" height="2.2" rx="1.1"/>
<rect class="r" x="90" y="182" width="16" height="3" rx="1.5"/><rect class="r" x="214" y="182" width="16" height="3" rx="1.5"/>
<rect class="f" x="144" y="30" width="32" height="146" rx="2"/>
<rect class="s" x="110" y="20" width="100" height="20" rx="8"/><rect class="h" x="116" y="20" width="88" height="3" rx="1.5"/>
<path class="ks" stroke-width="7" stroke-linejoin="round" d="M122 31 Q90 30 86 52 L86 60"/><path class="ks" stroke-width="7" stroke-linejoin="round" d="M198 31 Q230 30 234 52 L234 60"/>
<circle class="c" cx="122" cy="31" r="5.5"/><circle class="s" cx="122" cy="31" r="2"/><circle class="c" cx="198" cy="31" r="5.5"/><circle class="s" cx="198" cy="31" r="2"/>
<rect class="p" x="77" y="56" width="18" height="58" rx="8"/><rect class="q" x="79" y="60" width="4" height="50" rx="2"/>
<rect class="p" x="225" y="56" width="18" height="58" rx="8"/><rect class="q" x="227" y="60" width="4" height="50" rx="2"/>
<rect class="s" x="154" y="136" width="12" height="40" rx="2"/><circle class="s" cx="172" cy="158" r="3"/>
<rect class="p" x="134" y="48" width="52" height="74" rx="9"/><rect class="q" x="138" y="52" width="4" height="66" rx="2"/>
<rect class="p" x="126" y="124" width="68" height="14" rx="6"/><rect class="q" x="130" y="124" width="60" height="3" rx="1.5"/>
`);

  S.elliptical = svg(`${shadow(158, 116)}
<g transform="translate(9 -7)"><g transform="translate(164 138) rotate(9.5)"><rect class="f" x="-74" y="-4" width="148" height="8" rx="4"/></g><g transform="translate(223 73) rotate(-23.6)"><rect class="f" x="-4" y="-43" width="8" height="86" rx="4"/></g></g>
<rect class="s" x="40" y="172" width="234" height="9" rx="3"/><rect class="h" x="42" y="172" width="230" height="2.2" rx="1.1"/>
<rect class="r" x="38" y="180" width="18" height="4" rx="1.5"/><rect class="r" x="256" y="180" width="18" height="4" rx="1.5"/>
${fan(78, 140, 31).replace(/class="f"/, 'class="h"')}
<g transform="translate(240 110) rotate(-6)"><rect class="s" x="-6" y="-66" width="12" height="132" rx="3"/><rect class="h" x="-6" y="-64" width="3" height="128" rx="1.5"/></g>
<g transform="translate(226 40) rotate(-18)"><rect class="s" x="-24" y="-12" width="48" height="23" rx="6"/><rect class="r" x="-18" y="-7" width="32" height="13" rx="3"/>${[3, 5, 8, 6, 9].map((h, k) => `<rect class="g" x="${-15 + k * 5.4}" y="${4 - h}" width="3.4" height="${h}" rx="1"/>`).join('')}</g>
<path class="kc" stroke-width="4" d="M78 140 L95 126"/>
<g transform="translate(164 138) rotate(9.5)"><rect class="s" x="-74" y="-4" width="148" height="8" rx="4"/><rect class="r" x="-20" y="-10" width="44" height="7" rx="3"/></g>
<circle class="c" cx="95" cy="126" r="4"/><circle class="c" cx="236" cy="150" r="4"/>
<g transform="translate(223 73) rotate(-23.6)"><rect class="s" x="-4" y="-43" width="8" height="86" rx="4"/><rect class="r" x="-5" y="-43" width="10" height="26" rx="5"/></g>
<circle class="c" cx="240" cy="106" r="4.5"/><circle class="s" cx="240" cy="106" r="1.6"/>
`);

  S.airbike = svg(`${shadow(160, 110)}
<path class="kf" stroke-width="7" d="M208 120 L182 54"/>
<rect class="s" x="52" y="175" width="54" height="7" rx="3"/><rect class="s" x="200" y="175" width="62" height="7" rx="3"/>
<rect class="r" x="50" y="181" width="12" height="4" rx="1.5"/><rect class="r" x="96" y="181" width="12" height="4" rx="1.5"/><rect class="r" x="198" y="181" width="12" height="4" rx="1.5"/><rect class="r" x="252" y="181" width="12" height="4" rx="1.5"/>
<path class="ks" stroke-width="10" stroke-linejoin="round" d="M80 176 L150 130 L226 120"/><path class="ks" stroke-width="9" d="M226 120 L232 176"/>
<path class="ks" stroke-width="8" d="M124 142 L110 94"/>
<path class="p" d="M88 90 Q88 84 96 84 H124 Q132 84 130 92 L128 96 Q126 98 120 98 H94 Q88 98 88 92 Z"/><path class="q" d="M93 86 H122 Q126 86 126 88 H92 Q92 86 93 86 Z"/>
${fan(226, 112, 46)}
<path class="ks" stroke-width="4" d="M222 66 L214 50"/>
<g transform="translate(208 46) rotate(-20)"><rect class="s" x="-14" y="-9" width="28" height="17" rx="4"/><rect class="r" x="-10" y="-5" width="20" height="9" rx="2"/><rect class="g" x="-7" y="-2" width="14" height="3" rx="1"/></g>
<path class="kc" stroke-width="3.5" d="M146 166 L174 134"/><circle class="c" cx="160" cy="150" r="7"/><circle class="s" cx="160" cy="150" r="2.4"/>
<rect class="r" x="138" y="164" width="16" height="6" rx="2"/><rect class="r" x="166" y="130" width="16" height="6" rx="2"/>
<path class="kc" stroke-width="3" d="M198 128 L174 134"/>
<path class="ks" stroke-width="7" d="M200 126 L172 56"/><path class="kr" stroke-width="10" d="M178 70 L170 50"/>
`);

  S.rower = svg(`${shadow(156, 122)}
<rect class="s" x="40" y="144" width="180" height="9" rx="3"/><rect class="c" x="46" y="141.5" width="168" height="3.5" rx="1.5"/>
<rect class="s" x="40" y="150" width="10" height="28" rx="2"/><rect class="r" x="30" y="177" width="30" height="7" rx="3"/>
<path class="s" d="M222 150 L216 176 L268 176 L256 150 Z"/><rect class="r" x="212" y="177" width="60" height="7" rx="3"/>
${fan(240, 128, 31)}
<path class="ks" stroke-width="4" fill="none" d="M240 98 Q238 74 220 68"/>
<g transform="translate(210 62) rotate(-20)"><rect class="s" x="-15" y="-11" width="30" height="21" rx="4"/><rect class="r" x="-11" y="-7" width="22" height="13" rx="2"/>${[3, 6, 4, 7].map((h, k) => `<rect class="g" x="${-8 + k * 4.6}" y="${4 - h}" width="3" height="${h}" rx="1"/>`).join('')}</g>
<g transform="translate(196 130) rotate(-58)"><rect class="r" x="-16" y="-5" width="32" height="10" rx="3"/><rect class="p" x="-4" y="-7.5" width="8" height="15" rx="2"/></g>
<path class="k" d="M214 116 L232 124"/><rect class="r" x="200" y="111" width="16" height="9" rx="4"/>
<circle class="c" cx="104" cy="143" r="3"/><circle class="c" cx="124" cy="143" r="3"/>
<rect class="p" x="96" y="128" width="36" height="12" rx="5"/><rect class="q" x="100" y="128" width="28" height="3" rx="1.5"/>
`);

  S.rig = svg(`${shadow(166, 128)}
<rect class="f" x="66" y="8" width="8" height="164" rx="2"/><rect class="f" x="172" y="8" width="8" height="164" rx="2"/><rect class="f" x="278" y="8" width="8" height="164" rx="2"/>
<rect class="f" x="66" y="8" width="220" height="8" rx="2"/>
<path class="h" d="M50 20 L58 20 L74 10 L66 10 Z"/><path class="h" d="M156 20 L164 20 L180 10 L172 10 Z"/><path class="h" d="M262 20 L270 20 L286 10 L278 10 Z"/>
<path class="s" d="M44 184 L58 184 L80 172 L66 172 Z"/><path class="s" d="M150 184 L164 184 L186 172 L172 172 Z"/><path class="s" d="M256 184 L270 184 L292 172 L278 172 Z"/>
<rect class="s" x="50" y="18" width="8" height="164" rx="2"/><rect class="s" x="156" y="18" width="8" height="164" rx="2"/><rect class="s" x="262" y="18" width="8" height="164" rx="2"/>
${holes(52.5, 34, 14, 10)}${holes(158.5, 34, 14, 10)}${holes(264.5, 34, 14, 10)}
<rect class="s" x="50" y="18" width="220" height="8" rx="2"/><rect class="h" x="52" y="18" width="216" height="2.2" rx="1.1"/>
<path class="kc" stroke-width="3.5" d="M58 36 H156"/><rect class="s" x="56" y="32" width="4" height="8" rx="1"/><rect class="s" x="154" y="32" width="4" height="8" rx="1"/>
<rect class="p" x="194" y="26" width="4" height="64" rx="1"/><rect class="p" x="222" y="26" width="4" height="64" rx="1"/>
<circle class="kr" stroke-width="4" cx="196" cy="99" r="9"/><circle class="kr" stroke-width="4" cx="224" cy="99" r="9"/>
<rect class="r" x="40" y="182" width="16" height="3" rx="1.5"/><rect class="r" x="264" y="182" width="16" height="3" rx="1.5"/>
<rect class="s" x="48" y="176" width="224" height="7" rx="2"/>
`);

  S.skierg = svg(`${shadow(178, 76)}
<path class="kf" stroke-width="1.6" d="M184 66 L168 114"/><path class="kf" stroke-width="8" d="M168 112 L166 132"/>
<rect class="s" x="118" y="176" width="128" height="7" rx="2"/><rect class="h" x="120" y="176" width="124" height="2.2" rx="1.1"/>
<rect class="r" x="116" y="182" width="16" height="3" rx="1.5"/><rect class="r" x="232" y="182" width="16" height="3" rx="1.5"/>
<path class="ks" stroke-width="6" d="M196 124 L238 176"/>
<rect class="s" x="184" y="44" width="14" height="132" rx="3"/><rect class="h" x="184" y="46" width="3" height="128" rx="1.5"/>
${fan(191, 42, 27)}
<path class="ks" stroke-width="4" d="M170 36 L154 30"/>
<g transform="translate(146 30) rotate(-12)"><rect class="s" x="-15" y="-11" width="30" height="21" rx="4"/><rect class="r" x="-11" y="-7" width="22" height="13" rx="2"/>${[4, 7, 5, 8].map((h, k) => `<rect class="g" x="${-8 + k * 4.6}" y="${4 - h}" width="3" height="${h}" rx="1"/>`).join('')}</g>
<circle class="c" cx="182" cy="70" r="4"/>
<path class="k" d="M180 72 L160 118"/><path class="kr" stroke-width="8" d="M160 116 L158 138"/><rect class="p" x="155" y="114" width="7" height="4" rx="1.5"/>
`);

  S.kettlebell = svg(`${shadow(160, 132)}
<rect class="s" x="34" y="56" width="8" height="126" rx="2"/><rect class="s" x="278" y="56" width="8" height="126" rx="2"/>
<rect class="h" x="34" y="58" width="2.4" height="122" rx="1.2"/><rect class="h" x="278" y="58" width="2.4" height="122" rx="1.2"/>
<rect class="s" x="30" y="178" width="16" height="6" rx="2"/><rect class="s" x="274" y="178" width="16" height="6" rx="2"/>
<rect class="s" x="34" y="108" width="252" height="7" rx="2"/><rect class="p" x="42" y="105" width="236" height="3.5" rx="1.5"/>
<rect class="s" x="34" y="166" width="252" height="7" rx="2"/><rect class="p" x="42" y="163" width="236" height="3.5" rx="1.5"/>
${bell(70, 105, 11)}${bell(116, 105, 12)}${bell(164, 105, 13)}${bell(213, 105, 14)}${bell(256, 105, 15)}
${bell(74, 163, 16)}${bell(133, 163, 17)}${bell(194, 163, 18)}${bell(250, 163, 19)}
`);

  // Which drawing a machine gets: first by name (FR + EN), then by code prefix.
  const BY_NAME = [
    ['legpress', /presse (a|aux) (cuisses|jambes)|leg ?press|presse 45/],
    ['hacksquat', /hack/],
    ['legext', /leg ?ext|extension (des |de )?(jambes|quadri)/],
    ['legcurl', /leg ?curl|curl (des |de )?jambes|ischio/],
    ['smith', /smith|multipower|cadre guide/],
    ['bench', /developpe couche|bench ?press|banc (de |a )?developpe|banc plat|flat bench/],
    ['pulldown', /tirage (vertical|poitrine|haut)|lat ?pull|pulldown/],
    ['cable', /vis.a.vis|crossover|cable cross|double poulie|poulie double|cable station/],
    ['pecdeck', /pec ?deck|butterfly|papillon|chest fly|fly machine/],
    ['treadmill', /tapis (de course|roulant)|treadmill/],
    ['elliptical', /elliptique|elliptical|cross ?trainer/],
    ['airbike', /air ?bike|assault ?bike|fan ?bike|echo ?bike|velo (a air|ventilateur)/],
    ['rower', /rameur|rower|rowing|aviron/],
    ['skierg', /ski ?erg/],
    ['kettlebell', /kettlebell/],
    ['rig', /cage (de |a )?tractions?|pull.?up (rig|station)|\brig\b|barre de traction/],
    ['rack', /rack (a|de) squat|squat (rack|stand)|power ?rack|cage (a|de) squat|half ?rack/],
  ];
  const BY_CODE = { lp: 'legpress', hs: 'hacksquat', le: 'legext', lc: 'legcurl', sm: 'smith', bp: 'bench', lpd: 'pulldown', cc: 'cable', pd: 'pecdeck',
    tm: 'treadmill', el: 'elliptical', ab: 'airbike', ro: 'rower', ski: 'skierg', kb: 'kettlebell', rig: 'rig', sr: 'rack' };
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
