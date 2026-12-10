/* RackScan · animated "how to use it" scenes.
   Each scene is the machine drawn in the same style as sketches.js plus a figure that uses it.
   The static parts are plain SVG; the moving parts (figure, sled, bar, belt, weight stack) are
   redrawn by one shared animation loop. Working muscles glow in the accent colour. */
(function (root) {
  'use strict';
  const P = (x, y) => ({ x, y });
  const add = (a, b) => P(a.x + b.x, a.y + b.y), sub = (a, b) => P(a.x - b.x, a.y - b.y), mul = (a, k) => P(a.x * k, a.y * k);
  const len = (a) => Math.hypot(a.x, a.y), lerp = (a, b, k) => a + (b - a) * k, lerpP = (a, b, k) => P(lerp(a.x, b.x, k), lerp(a.y, b.y, k));
  const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const f1 = (n) => n.toFixed(1);
  // Two-bone inverse kinematics: middle joint J with |A-J| = l1 and |J-B| = l2; side (+1/-1) picks the bend.
  function ik(A, B, l1, l2, side) {
    const d = sub(B, A), dl = Math.max(0.001, len(d)), dist = Math.min(dl, l1 + l2 - 0.01), dir = mul(d, 1 / dl);
    const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    return add(add(A, mul(dir, a)), mul(P(-dir.y, dir.x), h * side));
  }
  // Point at distance l from A towards B (for limbs that cannot reach).
  const toward = (A, B, l) => { const d = sub(B, A), dl = len(d) || 1; return add(A, mul(d, Math.min(1, l / dl))); };
  const line = (a, b, cls, w, extra = '') => `<line class="${cls}" x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}" stroke-width="${f1(w)}"${extra}/>`;
  // Proportions of a standing adult of height H (side view).
  const body = (H) => ({ H, thigh: 0.245 * H, shin: 0.25 * H, torso: 0.3 * H, uarm: 0.17 * H, farm: 0.15 * H, foot: 0.13 * H, neck: 0.05 * H, head: 0.068 * H,
    wT: 0.15 * H, wTh: 0.095 * H, wSh: 0.07 * H, wUa: 0.062 * H, wFa: 0.052 * H, wFt: 0.045 * H });
  // Draw a figure from its joints. Far limbs first (lighter), then the body, then near limbs; glow = { part: opacity }.
  function figure(b, j, glow = {}) {
    const g = (k, a, c, w) => (glow[k] > 0.02 ? line(a, c, 'gl', w * 0.62, ` opacity="${glow[k].toFixed(2)}"`) : '');
    let s = '';
    s += line(j.hip, j.kneeF, 'fb', b.wTh) + line(j.kneeF, j.ankleF, 'fb', b.wSh) + line(j.ankleF, j.toeF, 'fb', b.wFt);
    s += line(j.sh, j.elbowF, 'fb', b.wUa) + line(j.elbowF, j.handF, 'fb', b.wFa);
    const up = mul(sub(j.sh, j.hip), 1 / (len(sub(j.sh, j.hip)) || 1)), nk = add(j.sh, mul(up, b.neck * 0.9)), hd = add(j.sh, mul(up, b.neck + b.head * 0.95));
    s += line(j.hip, j.sh, 'ff', b.wT) + line(j.sh, nk, 'ff', b.wUa * 0.9) + `<circle class="fh" cx="${f1(hd.x)}" cy="${f1(hd.y)}" r="${f1(b.head)}"/>`;
    if (glow.back > 0.02) { const n = P(up.y, -up.x), side = glow.backSide || -1; s += line(add(add(j.hip, mul(up, b.torso * 0.32)), mul(n, side * b.wT * 0.22)), add(add(j.hip, mul(up, b.torso * 0.86)), mul(n, side * b.wT * 0.22)), 'gl', b.wT * 0.42, ` opacity="${glow.back.toFixed(2)}"`); }
    if (glow.glute > 0.02) s += `<circle class="glf" cx="${f1(j.hip.x + (glow.gluteDx || -b.wTh * 0.35))}" cy="${f1(j.hip.y + (glow.gluteDy || 0))}" r="${f1(b.wTh * 0.42)}" opacity="${glow.glute.toFixed(2)}"/>`;
    s += line(j.hip, j.kneeN, 'ff', b.wTh) + g('thigh', j.hip, j.kneeN, b.wTh) + line(j.kneeN, j.ankleN, 'ff', b.wSh) + g('shin', j.kneeN, j.ankleN, b.wSh) + line(j.ankleN, j.toeN, 'ff', b.wFt);
    s += line(j.sh, j.elbowN, 'ff', b.wUa) + g('uarm', j.sh, j.elbowN, b.wUa) + line(j.elbowN, j.handN, 'ff', b.wFa);
    return s;
  }
  const shadow = (cx, rx) => `<ellipse class="d" cx="${cx}" cy="185" rx="${rx + 18}" ry="8" opacity=".5"/><ellipse class="d" cx="${cx}" cy="185" rx="${rx}" ry="5"/>`;
  const plate = (x, y, r) => `<g transform="translate(${f1(x)} ${f1(y)})"><circle class="h" cx="3.5" cy="-2.6" r="${r}"/><circle class="r" r="${r}"/><circle class="e" r="${(r * 0.74).toFixed(1)}"/><circle class="h" r="${(r * 0.3).toFixed(1)}"/><circle class="c" r="${(r * 0.15).toFixed(1)}"/></g>`;
  const holes = (x, y0, n, step) => Array.from({ length: n }, (_, k) => `<rect class="w" x="${x}" y="${y0 + k * step}" width="3" height="3" rx="1"/>`).join('');

  const SCENES = {};

  /* ---------------- 45° leg press: push the sled up the rails, lower it back ---------------- */
  {
    const b = body(190), R = (lx, ly, s) => P(128 + 0.7071 * (lx + s) + 0.7071 * ly, 166 - 0.7071 * (lx + s) + 0.7071 * ly);
    const hip = P(86, 138), up = P(-0.678, -0.735), sh = add(hip, mul(up, b.torso)), FAR = P(5, -4);
    const back = `${shadow(156, 124)}
<rect class="f" x="35" y="165" width="256" height="9" rx="3"/><rect class="f" x="265" y="23" width="12" height="146" rx="3"/>
<g transform="translate(137 159) rotate(-45)"><rect class="f" x="-4" y="-6" width="204" height="12" rx="4"/></g>
<rect class="s" x="26" y="172" width="256" height="10" rx="3"/><rect class="h" x="28" y="172" width="252" height="2.4" rx="1.2"/>
<rect class="r" x="26" y="181" width="18" height="4" rx="1.5"/><rect class="r" x="264" y="181" width="18" height="4" rx="1.5"/>
<rect class="s" x="256" y="30" width="12" height="146" rx="3"/><rect class="h" x="256" y="32" width="3" height="140" rx="1.5"/>
<g transform="translate(52 145) rotate(-12.5)"><rect class="s" x="-4" y="-28" width="8" height="56" rx="3"/></g>
<rect class="s" x="86" y="148" width="10" height="26" rx="2"/>
<g transform="translate(128 166) rotate(-45)"><rect class="s" x="-4" y="-6" width="204" height="12" rx="4"/><rect class="h" x="0" y="-6" width="196" height="2.4" rx="1.2"/><rect class="r" x="196" y="-8" width="10" height="16" rx="2"/></g>
<g transform="translate(54 126) rotate(47.3)"><rect class="s" x="-32" y="4" width="64" height="5" rx="2"/><rect class="p" x="-35" y="-8" width="70" height="13" rx="6"/><rect class="q" x="-31" y="-8" width="62" height="3" rx="1.5"/></g>
<g transform="translate(94 148) rotate(-18.4)"><rect class="s" x="-18" y="4" width="36" height="5" rx="2"/><rect class="p" x="-21" y="-8" width="42" height="13" rx="6"/><rect class="q" x="-17" y="-8" width="34" height="3" rx="1.5"/></g>`;
    const frame = (t) => {
      // 0-.38 push, .38-.48 hold (knees soft), .48-.88 lower slowly, .88-1 pause
      const u = t < 0.38 ? smooth(t / 0.38) : t < 0.48 ? 1 : t < 0.88 ? 1 - smooth((t - 0.48) / 0.4) : 0, s = lerp(28, 49, u);
      const d = P(0.7071 * s, -0.7071 * s);
      const sled = `<g transform="translate(${f1(d.x)} ${f1(d.y)})">${plate(148, 75, 19)}${plate(180, 63, 25)}<g transform="translate(128 166) rotate(-45)">
<circle class="c" cx="62" cy="-7" r="3"/><circle class="c" cx="124" cy="-7" r="3"/><rect class="s" x="52" y="-22" width="80" height="14" rx="3"/><rect class="h" x="54" y="-22" width="76" height="2.4" rx="1.2"/>
<path class="s" d="M53 -22 L53 -50 L76 -22 Z"/><rect class="s" x="44" y="-80" width="9" height="64" rx="3"/><rect class="r" x="40.5" y="-76" width="4.5" height="56" rx="2"/></g></g>`;
      const ank = R(32.5, -38, s), toe = R(38.5, -62, s), knee = ik(hip, ank, b.thigh, b.shin, -1);
      const hipF = add(hip, FAR), ankF = add(ank, FAR), kneeF = ik(hipF, ankF, b.thigh, b.shin, -1);
      const hand = P(88, 139), elb = ik(sh, hand, b.uarm, b.farm, 1), shF = add(sh, FAR), handF = add(hand, FAR), elbF = ik(shF, handF, b.uarm, b.farm, 1);
      const effort = t < 0.38 ? 0.35 + 0.55 * Math.sin(Math.PI * Math.min(1, t / 0.38)) : t < 0.88 ? 0.45 : 0.2;
      const j = { hip, sh, kneeN: knee, ankleN: ank, toeN: toe, kneeF, ankleF: ankF, toeF: add(toe, FAR), elbowN: elb, handN: hand, elbowF: elbF, handF };
      return sled + figure(b, j, { thigh: effort, glute: effort * 0.8, gluteDx: 4, gluteDy: 5 });
    };
    SCENES.legpress = { period: 3.2, still: 0.3, viewBox: '0 0 320 200', back, front: '', frame };
  }

  /* ---------------- Squat rack (side view): squat to parallel, stand up ---------------- */
  {
    const b = body(130), ank = P(160, 178), FAR = P(6, -4);
    const back = `${shadow(160, 92)}
<rect class="f" x="105" y="15" width="10" height="160" rx="2"/><rect class="f" x="223" y="15" width="10" height="160" rx="2"/><rect class="f" x="105" y="15" width="128" height="8" rx="2"/>
<rect class="f" x="97" y="169" width="144" height="7" rx="2"/><rect class="f" x="114" y="122" width="110" height="5" rx="2"/>
<rect class="s" x="88" y="176" width="146" height="7" rx="2"/><rect class="r" x="86" y="182" width="16" height="3" rx="1.5"/><rect class="r" x="218" y="182" width="16" height="3" rx="1.5"/>
<rect class="s" x="96" y="22" width="10" height="160" rx="2"/><rect class="s" x="214" y="22" width="10" height="160" rx="2"/><rect class="h" x="96" y="24" width="2.4" height="156" rx="1.2"/><rect class="h" x="214" y="24" width="2.4" height="156" rx="1.2"/>
${holes(99.5, 36, 14, 10)}${holes(217.5, 36, 14, 10)}
<rect class="s" x="96" y="22" width="128" height="9" rx="2"/><rect class="h" x="98" y="22" width="124" height="2.4" rx="1.2"/>
<path class="r" d="M214 64 h-9 v12 h4 v-7 h5 Z"/>`;
    const front = `<rect class="c" x="106" y="128" width="108" height="4" rx="2"/><rect class="s" x="104" y="125" width="6" height="10" rx="1.5"/><rect class="s" x="210" y="125" width="6" height="10" rx="1.5"/>`;
    const frame = (t) => {
      const dd = t < 0.42 ? smooth(t / 0.42) : t < 0.5 ? 1 : t < 0.85 ? 1 - smooth((t - 0.5) / 0.35) : 0;
      const hip = P(160 - 22 * dd, 113.5 + 30 * dd), T = b.torso, sinT = Math.max(0, Math.min(0.72, (161 - hip.x) / T)), th = Math.asin(sinT);
      const sh = P(hip.x + T * Math.sin(th), hip.y - T * Math.cos(th)), knee = ik(hip, ank, b.thigh, b.shin, -1);
      const bar = add(sh, P(-3.5, 2)), hand = add(bar, P(-3, -2.5)), elb = ik(sh, hand, b.uarm, b.farm, -1);
      const hipF = add(hip, FAR), ankF = add(ank, FAR), kneeF = ik(hipF, ankF, b.thigh, b.shin, -1), shF = add(sh, FAR), handF = add(hand, FAR), elbF = ik(shF, handF, b.uarm, b.farm, -1);
      const toe = add(ank, P(16, 3)), up = t >= 0.5 && t < 0.85, effort = up ? 0.4 + 0.5 * Math.sin(Math.PI * ((t - 0.5) / 0.35)) : 0.3 * dd + 0.12;
      const bb = `<g>${plate(bar.x + 6, bar.y - 4, 17)}</g>`;
      const j = { hip, sh, kneeN: knee, ankleN: ank, toeN: toe, kneeF, ankleF: ankF, toeF: add(toe, FAR), elbowN: elb, handN: hand, elbowF: elbF, handF };
      return bb + figure(b, j, { thigh: effort, glute: effort, gluteDx: -5 }) + `<circle class="c" cx="${f1(bar.x)}" cy="${f1(bar.y)}" r="3.4"/><circle class="s" cx="${f1(bar.x)}" cy="${f1(bar.y)}" r="1.3"/>`;
    };
    SCENES.rack = { period: 3.2, still: 0.45, viewBox: '0 0 320 200', back, front, frame };
  }

  /* ---------------- Treadmill: running with arm swing, moving belt ---------------- */
  {
    const k = 0.8, X = (x) => 36 + k * x, Y = (y) => 36.8 + k * y, b = body(140), beltY = Y(153), FAR = P(5, -4);
    const back = `${shadow(156, 108)}
<g transform="translate(36 36.8) scale(0.8)">
<g transform="translate(234 94) rotate(-14)"><rect class="f" x="-5" y="-44" width="10" height="88" rx="3"/></g>
<rect class="f" x="178" y="86" width="56" height="7" rx="3.5"/>
<rect class="s" x="44" y="160" width="208" height="18" rx="7"/><rect class="h" x="50" y="165" width="150" height="2.4" rx="1.2"/>
<rect class="r" x="50" y="153" width="186" height="8" rx="4"/>
<rect class="c" x="58" y="160" width="168" height="4" rx="2"/><circle class="c" cx="54" cy="168" r="4.5"/><circle class="s" cx="54" cy="168" r="1.6"/>
<rect class="r" x="48" y="177" width="14" height="7" rx="2"/>
<path class="s" d="M204 178 V152 Q205 140 217 138 H246 Q262 138 264 154 L266 178 Z"/>
<path class="h" d="M209 147 Q212 141.5 218 141 H246 Q256 141 259.5 148 L258 149 Q255 143.6 246 143.6 H218 Q213.6 144 211.5 148 Z"/>
<circle class="r" cx="256" cy="180" r="5"/><circle class="c" cx="256" cy="180" r="1.8"/>
<g transform="translate(226 100) rotate(-14)"><rect class="s" x="-5" y="-44" width="10" height="88" rx="3"/><rect class="h" x="-5" y="-42" width="2.6" height="84" rx="1.3"/></g>
<g transform="translate(208 54) rotate(-16)"><rect class="s" x="-36" y="-15" width="70" height="28" rx="7"/><rect class="h" x="-31" y="-15" width="60" height="2.6" rx="1.3"/><rect class="r" x="-28" y="-9" width="46" height="16" rx="3"/>
${[3, 5, 7, 9, 11, 8, 6].map((h, i) => `<rect class="g" x="${-24 + i * 5.4}" y="${4 - h}" width="3.4" height="${h}" rx="1"/>`).join('')}<circle class="p" cx="26" cy="-1" r="4"/></g></g>`;
    const front = `<g transform="translate(36 36.8) scale(0.8)"><rect class="s" x="168" y="92" width="60" height="7" rx="3.5"/><rect class="c" x="176" y="90.5" width="22" height="10" rx="3"/></g>`;
    const hipX = X(126), stride = 22, leg = (ph, hipY) => {
      // stance (0-.5): foot on the belt, sliding back; swing (.5-1): heel up behind, then forward
      let a, toeA;
      if (ph < 0.5) { const u = ph / 0.5; a = P(hipX + stride - 2 * stride * u, beltY - b.H * 0.045); toeA = 0.12; }
      else { const u = (ph - 0.5) / 0.5, lift = Math.sin(Math.PI * u); a = P(hipX - stride + 2 * stride * smooth(u) - 9 * lift, beltY - b.H * 0.045 - 21 * Math.pow(lift, 0.8)); toeA = 0.45 - 0.45 * u; }
      const toe = add(a, P(b.foot * Math.cos(toeA), b.foot * Math.sin(toeA) * 0.6 + 2));
      return { a, toe };
    };
    const frame = (t) => {
      const hipY = beltY - b.H * 0.47 + 1.6 * Math.cos(4 * Math.PI * t), hip = P(hipX, hipY), lean = 0.14, sh = P(hip.x + b.torso * Math.sin(lean), hip.y - b.torso * Math.cos(lean));
      const n = leg(t, hipY), fa = leg((t + 0.5) % 1, hipY), hipF = add(hip, FAR);
      const kneeN = ik(hip, n.a, b.thigh, b.shin, -1), kneeF = ik(hipF, add(fa.a, FAR), b.thigh, b.shin, -1);
      const arm = (sw, base) => { const e = add(base, P(b.uarm * Math.sin(sw), b.uarm * Math.cos(sw))); return { e, h: add(e, P(b.farm * Math.sin(sw + 1.62), b.farm * Math.cos(sw + 1.62))) }; };
      const an = arm(0.08 + 0.48 * Math.cos(2 * Math.PI * t + Math.PI), sh), af = arm(0.08 + 0.48 * Math.cos(2 * Math.PI * t), add(sh, FAR));
      const off = (88 * k * t * 1.25) % 10, ticks = Array.from({ length: 16 }, (_, i) => X(58) + i * 10 - off).filter((x) => x > X(54) && x < X(232)).map((x) => `<rect class="w" x="${f1(x)}" y="${f1(Y(155))}" width="1" height="3.2"/>`).join('');
      const j = { hip, sh, kneeN, ankleN: n.a, toeN: n.toe, kneeF, ankleF: add(fa.a, FAR), toeF: add(fa.toe, FAR), elbowN: an.e, handN: an.h, elbowF: af.e, handF: af.h };
      return ticks + figure(b, j, {});
    };
    SCENES.treadmill = { period: 0.8, still: 0.2, viewBox: '0 0 320 200', back, front, frame };
  }

  /* ---------------- Lat pulldown: pull the bar to the upper chest, the stack rises ---------------- */
  {
    const b = body(140), hip = P(114, 139), ank = P(152, 178), knee = ik(hip, ank, b.thigh, b.shin, -1), FAR = P(5, -4), barX = 126;
    const back = `${shadow(160, 96)}
<rect class="f" x="76" y="168" width="176" height="7" rx="2"/>
<rect class="s" x="68" y="174" width="178" height="8" rx="2"/><rect class="h" x="70" y="174" width="174" height="2.2" rx="1.1"/>
<rect class="r" x="66" y="181" width="16" height="4" rx="1.5"/><rect class="r" x="230" y="181" width="16" height="4" rx="1.5"/>
<rect class="s" x="198" y="20" width="8" height="156" rx="2"/><rect class="s" x="232" y="20" width="8" height="156" rx="2"/>
<rect class="c" x="210" y="30" width="2" height="144"/><rect class="c" x="226" y="30" width="2" height="144"/>
<rect class="s" x="84" y="14" width="160" height="9" rx="3"/><rect class="h" x="86" y="14" width="156" height="2.4" rx="1.2"/>
<path class="k" d="M219 28 H${barX}"/><circle class="c" cx="219" cy="31" r="6"/><circle class="s" cx="219" cy="31" r="2"/>
<rect class="s" x="${barX - 7}" y="22" width="14" height="11" rx="2"/><circle class="c" cx="${barX}" cy="34" r="6"/><circle class="s" cx="${barX}" cy="34" r="2"/>
<rect class="s" x="104" y="157" width="9" height="19" rx="2"/><rect class="p" x="88" y="146" width="50" height="11" rx="5"/><rect class="q" x="92" y="146" width="42" height="3" rx="1.5"/>
<rect class="s" x="156" y="126" width="7" height="50" rx="2"/><rect class="s" x="140" y="125" width="20" height="5" rx="2"/>
<circle class="o" cx="146" cy="122" r="8"/>`;
    const front = `<circle class="p" cx="140" cy="127.5" r="8.5"/><circle class="q" cx="137" cy="124.5" r="2.8"/><circle class="s" cx="140" cy="127.5" r="2.3"/>`;
    const frame = (t) => {
      const u = t < 0.36 ? smooth(t / 0.36) : t < 0.48 ? 1 : t < 0.88 ? 1 - smooth((t - 0.48) / 0.4) : 0;
      const lean = lerp(0.07, 0.24, u), sh = P(hip.x - b.torso * Math.sin(lean), hip.y - b.torso * Math.cos(lean));
      const barY = lerp(58, 104, u), lift = (barY - 58) * 0.55;
      const stack = `<path class="k" d="M219 ${f1(117 - lift)} V31"/><rect class="s" x="206" y="${f1(117 - lift)}" width="26" height="6.5" rx="2"/>`
        + Array.from({ length: 10 }, (_, i) => `<rect class="r" x="207" y="${f1(124 + i * 4.6 - (i <= 4 ? lift : 0))}" width="24" height="4" rx="1"/>`).join('')
        + `<circle class="p" cx="219" cy="${f1(124 + 4 * 4.6 + 2 - lift)}" r="3"/>`;
      const bar = `<path class="k" d="M${barX} 40 V${f1(barY - 2.5)}"/><path class="kb" d="M${barX - 43} ${f1(barY + 12)} L${barX - 31} ${f1(barY)} H${barX + 31} L${barX + 43} ${f1(barY + 12)}"/><path class="kg" d="M${barX - 41.5} ${f1(barY + 10.5)} L${barX - 35} ${f1(barY + 4)}"/><path class="kg" d="M${barX + 35} ${f1(barY + 4)} L${barX + 41.5} ${f1(barY + 10.5)}"/><circle class="c" cx="${barX}" cy="${f1(barY - 2)}" r="3.2"/>`;
      const hand = P(barX - 2, barY + 1), elb = ik(sh, hand, b.uarm, b.farm, 1), shF = add(sh, FAR), handF = add(hand, FAR), elbF = ik(shF, handF, b.uarm, b.farm, 1);
      const effort = t < 0.36 ? 0.4 + 0.5 * Math.sin(Math.PI * (t / 0.36)) : t < 0.48 ? 0.85 : t < 0.88 ? 0.45 : 0.15;
      const j = { hip, sh, kneeN: knee, ankleN: ank, toeN: add(ank, P(16, 3)), kneeF: add(knee, FAR), ankleF: add(ank, FAR), toeF: add(ank, P(21, -1)), elbowN: elb, handN: hand, elbowF: elbF, handF };
      return stack + figure(b, j, { back: effort, backSide: 1, uarm: effort * 0.55 }) + bar;
    };
    SCENES.pulldown = { period: 3, still: 0.3, viewBox: '0 0 320 200', back, front, frame };
  }

  /* ---------------- shared loop ---------------- */
  const reduced = () => { try { return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  let raf = 0, last = 0;
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  function paint(el, now) {
    const sc = SCENES[el.getAttribute('data-scene')], dyn = el.querySelector('.dyn');
    if (!sc || !dyn) return;
    const t = el.hasAttribute('data-t') ? +el.getAttribute('data-t') : (((now - t0) / 1000) / sc.period) % 1;
    dyn.innerHTML = sc.frame(t);
  }
  function tick(now) {
    const els = root.document ? root.document.querySelectorAll('svg.mv[data-scene]') : [];
    if (!els.length || reduced()) { raf = 0; return; }
    if (now - last > 32) { last = now; els.forEach((el) => paint(el, now)); }
    raf = root.requestAnimationFrame(tick);
  }
  root.RACKSCAN_MOVES = {
    has: (key) => !!SCENES[key],
    keys: () => Object.keys(SCENES),
    // The scene as an SVG string; it shows a still pose until the loop starts (or for reduced motion).
    svg(key, label) {
      const sc = SCENES[key];
      if (!sc) return '';
      return `<svg class="sk mv" viewBox="${sc.viewBox}" data-scene="${key}" role="img"${label ? ` aria-label="${label}"` : ' aria-hidden="true"'}>${sc.back}<g class="dyn">${sc.frame(sc.still)}</g>${sc.front}</svg>`;
    },
    frame: (key, t) => (SCENES[key] ? SCENES[key].frame(t) : ''),
    kick() { if (!raf && root.requestAnimationFrame && !reduced()) raf = root.requestAnimationFrame(tick); },
  };
})(typeof window !== 'undefined' ? window : globalThis);
