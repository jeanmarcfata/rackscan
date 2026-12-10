/* RackScan · how to use each machine type (FR + EN).
   Keys match sketches.js, so a machine gets its guide the same way it gets its drawing. */
(function (root) {
  'use strict';
  const g = (musclesFr, musclesEn, stepsFr, stepsEn, tipFr, tipEn, map) => ({
    muscles: { fr: musclesFr, en: musclesEn }, steps: { fr: stepsFr, en: stepsEn }, tip: { fr: tipFr, en: tipEn }, map,
  });

  root.RACKSCAN_GUIDES = {
    legpress: g(['Quadriceps', 'Fessiers', 'Ischio-jambiers'], ['Quads', 'Glutes', 'Hamstrings'],
      ['Asseyez-vous, dos et bassin bien plaqués contre le dossier.', 'Pieds à largeur d’épaules, au milieu de la plateforme.', 'Déverrouillez les sécurités et descendez jusqu’à environ 90° aux genoux.', 'Poussez avec les talons, sans verrouiller les genoux en haut.'],
      ['Sit with your back and hips flat against the pad.', 'Feet shoulder-width apart, in the middle of the platform.', 'Release the safety catches and lower until your knees reach about 90°.', 'Push through your heels without locking your knees at the top.'],
      'Remettez les sécurités avant de sortir de la machine.', 'Re-engage the safety catches before you get out.',
      { p: ['quads', 'glutes'], s: ['hams', 'calves'] }),
    hacksquat: g(['Quadriceps', 'Fessiers'], ['Quads', 'Glutes'],
      ['Dos contre le dossier, épaules bien calées sous les coussins.', 'Pieds à largeur d’épaules, légèrement en avant sur la plateforme.', 'Libérez les sécurités et descendez lentement.', 'Remontez en poussant dans les talons.'],
      ['Back against the pad, shoulders tucked under the pads.', 'Feet shoulder-width apart, slightly forward on the platform.', 'Release the safety handles and lower slowly.', 'Drive back up through your heels.'],
      'Genoux dans l’axe des pieds, et sécurités remises à la fin.', 'Keep your knees in line with your toes, and re-engage the safeties at the end.',
      { p: ['quads', 'glutes'], s: ['hams'] }),
    legext: g(['Quadriceps'], ['Quads'],
      ['Réglez le dossier : genoux alignés avec l’axe de rotation.', 'Rouleau sur le bas des tibias, juste au-dessus des chevilles.', 'Tendez les jambes et marquez une courte pause en haut.', 'Redescendez lentement, sans laisser retomber la charge.'],
      ['Adjust the backrest so your knees line up with the pivot.', 'Roller on your lower shins, just above the ankles.', 'Straighten your legs and pause briefly at the top.', 'Lower slowly without letting the weight drop.'],
      'Tenez les poignées et gardez le dos contre le dossier.', 'Hold the handles and keep your back against the pad.',
      { p: ['quads'], s: [] }),
    legcurl: g(['Ischio-jambiers', 'Mollets'], ['Hamstrings', 'Calves'],
      ['Genoux alignés avec l’axe de rotation de la machine.', 'Rouleau sous les mollets, juste au-dessus des talons.', 'Abaissez le coussin de cuisses pour être bien maintenu.', 'Fléchissez les jambes, puis revenez lentement.'],
      ['Line your knees up with the machine’s pivot.', 'Roller under your calves, just above the heels.', 'Lower the thigh pad so you are held firmly.', 'Bend your knees, then return slowly.'],
      'Gardez les hanches posées sur le siège.', 'Keep your hips down on the seat.',
      { p: ['hams'], s: ['calves'] }),
    rack: g(['Quadriceps', 'Fessiers', 'Gainage'], ['Quads', 'Glutes', 'Core'],
      ['Réglez les crochets à hauteur d’épaules.', 'Placez les barres de sécurité juste sous votre position la plus basse.', 'Barre sur le haut du dos, reculez de deux pas.', 'Descendez dos droit, remontez en poussant dans les talons.'],
      ['Set the J-hooks at shoulder height.', 'Set the safety bars just below your lowest position.', 'Bar on your upper back, step back two steps.', 'Squat with a straight back, drive up through your heels.'],
      'Réglez toujours les sécurités, surtout si vous êtes seul.', 'Always set the safety bars, especially when training alone.',
      { p: ['quads', 'glutes'], s: ['hams', 'lowerback', 'abs', 'obliques'] }),
    smith: g(['Jambes', 'Pectoraux', 'Épaules'], ['Legs', 'Chest', 'Shoulders'],
      ['Réglez les butées de sécurité à la bonne hauteur.', 'Placez-vous sous la barre, pieds légèrement en avant.', 'Tournez les poignets pour décrocher la barre.', 'Pour finir, tournez-la à nouveau pour la raccrocher.'],
      ['Set the safety stops at the right height.', 'Stand under the bar with your feet slightly forward.', 'Rotate your wrists to unhook the bar.', 'To finish, rotate it again to hook it back.'],
      'La barre suit un rail : adaptez la position des pieds, pas l’inverse.', 'The bar runs on a fixed track: adjust your feet to it, not the other way round.',
      { p: ['quads', 'glutes', 'pecs'], s: ['delts', 'triceps', 'hams'] }),
    bench: g(['Pectoraux', 'Épaules', 'Triceps'], ['Chest', 'Shoulders', 'Triceps'],
      ['Allongez-vous, les yeux sous la barre, pieds à plat au sol.', 'Mains un peu plus écartées que les épaules.', 'Descendez la barre vers le milieu de la poitrine.', 'Poussez jusqu’à bras tendus, sans rebond.'],
      ['Lie down with your eyes under the bar, feet flat on the floor.', 'Hands slightly wider than your shoulders.', 'Lower the bar to the middle of your chest.', 'Press up to straight arms, without bouncing.'],
      'Pour les charges lourdes, demandez à quelqu’un de vous parer.', 'For heavy sets, ask someone to spot you.',
      { p: ['pecs'], s: ['delts', 'triceps'] }),
    pulldown: g(['Dorsaux', 'Biceps', 'Arrière d’épaules'], ['Lats', 'Biceps', 'Rear shoulders'],
      ['Réglez le coussin pour bien bloquer vos cuisses.', 'Prenez la barre en prise large, bras tendus.', 'Tirez la barre vers le haut de la poitrine.', 'Remontez lentement jusqu’à bras tendus.'],
      ['Adjust the pad so it holds your thighs down.', 'Take a wide grip with straight arms.', 'Pull the bar down to your upper chest.', 'Let it rise slowly back to straight arms.'],
      'Ne tirez pas la barre derrière la nuque.', 'Don’t pull the bar behind your neck.',
      { p: ['lats'], s: ['biceps', 'rdelts', 'traps', 'forearms'] }),
    cable: g(['Pectoraux', 'Épaules', 'Bras'], ['Chest', 'Shoulders', 'Arms'],
      ['Réglez la hauteur des poulies selon l’exercice.', 'Choisissez la charge avec la goupille, de chaque côté.', 'Placez-vous au centre, un pied en avant.', 'Mouvement lent et contrôlé, sans à-coups.'],
      ['Set the pulley height for your exercise.', 'Choose the weight with the pin on each side.', 'Stand in the middle with one foot forward.', 'Move slowly and smoothly, without jerking.'],
      'Vérifiez que la goupille est enfoncée jusqu’au bout.', 'Check the pin is pushed all the way in.',
      { p: ['pecs', 'delts'], s: ['biceps', 'triceps', 'forearms'] }),
    pecdeck: g(['Pectoraux', 'Avant d’épaules'], ['Chest', 'Front shoulders'],
      ['Réglez le siège : coussins à hauteur de poitrine.', 'Dos plaqué contre le dossier.', 'Rapprochez les bras devant vous, coudes légèrement fléchis.', 'Revenez lentement, sans dépasser la ligne des épaules.'],
      ['Adjust the seat so the pads are at chest height.', 'Keep your back flat against the pad.', 'Bring your arms together in front, elbows slightly bent.', 'Return slowly, without going past shoulder line.'],
      'Évitez une amplitude trop grande qui tire sur l’épaule.', 'Avoid an overly wide range that strains the shoulder.',
      { p: ['pecs'], s: ['delts'] }),
    treadmill: g(['Cardio', 'Jambes'], ['Cardio', 'Legs'],
      ['Clippez la clé de sécurité à vos vêtements.', 'Pieds sur les côtés, démarrez à vitesse lente.', 'Montez sur la bande et augmentez progressivement.', 'Pour finir, ralentissez avant de vous arrêter.'],
      ['Clip the safety key to your clothing.', 'Feet on the side rails, start at a slow speed.', 'Step onto the belt and speed up gradually.', 'To finish, slow down before you stop.'],
      'Regardez devant vous, pas vos pieds.', 'Look ahead, not at your feet.',
      { p: ['quads', 'hams', 'calves'], s: ['glutes'] }),
    elliptical: g(['Cardio', 'Jambes', 'Bras'], ['Cardio', 'Legs', 'Arms'],
      ['Montez en tenant les poignées fixes.', 'Pieds bien à plat sur les pédales.', 'Commencez doucement, puis réglez la résistance.', 'Poussez et tirez les poignées mobiles.'],
      ['Step on while holding the fixed handles.', 'Keep your feet flat on the pedals.', 'Start gently, then set the resistance.', 'Push and pull the moving handles.'],
      'Gardez le buste droit, sans vous appuyer sur les bras.', 'Stand tall and don’t lean on your arms.',
      { p: ['quads', 'glutes'], s: ['hams', 'calves', 'biceps', 'triceps'] }),
    airbike: g(['Cardio', 'Jambes', 'Bras'], ['Cardio', 'Legs', 'Arms'],
      ['Réglez la selle : jambe presque tendue en bas.', 'Mains sur les poignées, pieds sur les pédales.', 'Pédalez en poussant et tirant les bras en même temps.', 'Plus vous allez vite, plus c’est dur : dosez l’effort.'],
      ['Set the seat so your leg is almost straight at the bottom.', 'Hands on the handles, feet on the pedals.', 'Pedal while pushing and pulling with your arms.', 'The faster you go, the harder it gets: pace yourself.'],
      'Les bras bougent encore après l’arrêt : ralentissez progressivement.', 'The arms keep moving after you stop pedalling: slow down gradually.',
      { p: ['quads', 'glutes'], s: ['hams', 'calves', 'delts', 'pecs', 'lats', 'triceps'] }),
    rower: g(['Dos', 'Jambes', 'Bras', 'Cardio'], ['Back', 'Legs', 'Arms', 'Cardio'],
      ['Serrez les sangles sur le haut des pieds.', 'Poussez d’abord avec les jambes.', 'Basculez le buste en arrière et tirez la poignée vers le ventre.', 'Revenez dans l’ordre inverse : bras, buste, puis jambes.'],
      ['Tighten the straps over the top of your feet.', 'Drive with your legs first.', 'Lean back slightly and pull the handle to your stomach.', 'Return in reverse order: arms, body, then legs.'],
      'Gardez le dos droit, pas arrondi.', 'Keep your back straight, not rounded.',
      { p: ['lats', 'quads'], s: ['glutes', 'hams', 'biceps', 'rdelts', 'traps', 'lowerback'] }),
    rig: g(['Dos', 'Bras', 'Gainage'], ['Back', 'Arms', 'Core'],
      ['Saisissez la barre ou les anneaux, bras tendus.', 'Serrez les abdos, épaules basses.', 'Tirez jusqu’à passer le menton au-dessus de la barre.', 'Redescendez lentement jusqu’à bras tendus.'],
      ['Grab the bar or rings with straight arms.', 'Brace your core and keep your shoulders down.', 'Pull until your chin is over the bar.', 'Lower slowly back to straight arms.'],
      'Besoin d’aide ? Utilisez un élastique d’assistance.', 'Need help? Use an assistance band.',
      { p: ['lats', 'biceps'], s: ['rdelts', 'traps', 'forearms', 'abs'] }),
    skierg: g(['Dos', 'Bras', 'Abdos', 'Cardio'], ['Back', 'Arms', 'Abs', 'Cardio'],
      ['Debout face à la machine, une poignée dans chaque main.', 'Bras en haut, tirez vers le bas en basculant le buste.', 'Finissez les mains près des cuisses.', 'Remontez en douceur et recommencez.'],
      ['Stand facing the machine, one handle in each hand.', 'Arms up, pull down while hinging at the hips.', 'Finish with your hands close to your thighs.', 'Rise smoothly and repeat.'],
      'La force vient des hanches, pas seulement des bras.', 'Power comes from your hips, not just your arms.',
      { p: ['lats', 'triceps'], s: ['abs', 'obliques', 'delts', 'glutes'] }),
    kettlebell: g(['Corps entier'], ['Full body'],
      ['Choisissez un poids que vous contrôlez sur 10 répétitions.', 'Soulevez-la jambes fléchies, dos droit.', 'Gardez de l’espace libre autour de vous.', 'Reposez-la sur le rack après usage.'],
      ['Pick a weight you can control for 10 reps.', 'Lift it with bent knees and a straight back.', 'Keep a clear space around you.', 'Put it back on the rack when you’re done.'],
      'Ne lâchez jamais une kettlebell au sol.', 'Never drop a kettlebell on the floor.',
      { p: ['glutes', 'hams'], s: ['quads', 'lowerback', 'delts', 'forearms', 'abs'] }),
  };
  /* Front and back body chart, like the placards on gym machines: primary muscles in the accent colour,
     secondary ones lighter. Left halves are drawn once and mirrored. */
  const mirror = (d) => d.replace(/([MLQCZ])([^MLQCZ]*)/g, (m, c, nums) => {
    const n = nums.trim() ? nums.trim().split(/[\s,]+/).map(Number) : [];
    return c + n.map((v, i) => (i % 2 === 0 ? -v : v)).join(' ') + ' ';
  });
  const TORSO = 'M0.6 26 L-7 26.5 Q-15 27.5 -21 30 Q-28 33 -29 40 Q-29.5 46 -26.5 51 L-22 51 Q-20.5 67 -17.5 82 Q-20.5 89 -20.5 96 Q-19.5 104 -15 108 L0.6 108 Z';
  const LIMBS = [[-26.5, 39, -29.5, 63, 10.5], [-29.5, 64, -32, 89, 8.5], [-32, 90, -32.5, 97, 6.5], [-10.5, 100, -11.5, 129, 17.5], [-11.5, 131, -10.5, 157, 11.5], [-10.5, 160, -13, 166, 6]];
  const FRONT = {
    delts: 'M-18 30.5 Q-26 30 -29 37 Q-30 44 -27 49 Q-24 45 -22 40 Q-21 34 -18 30.5 Z',
    pecs: 'M-1 32 L-8 31 Q-17 31 -21 36 Q-22.5 43 -18 47.5 Q-10 50.5 -1 49 Z',
    biceps: 'M-23.5 46 Q-29 50 -29.5 58 Q-29 63 -27.5 64.5 Q-24.5 63 -23.8 56 Q-23.3 50 -23.5 46 Z',
    forearms: 'M-26 66 Q-32 70 -33.5 80 Q-33 88 -31.5 91 Q-29 88 -28.5 80 Q-27.5 72 -26 66 Z',
    abs: 'M-8 52 L-1.2 52 L-1.2 58.5 L-8 58.5 Z M-8 60 L-1.2 60 L-1.2 66.5 L-8 66.5 Z M-8 68 L-1.2 68 L-1.2 74.5 L-8 74.5 Z M-7.5 76 L-1.2 76 L-1.2 84 L-6.5 84 Z',
    obliques: 'M-10 52 Q-17 56 -18.5 66 Q-18 78 -14 86 Q-11.5 82 -10.5 74 Q-9.6 62 -10 52 Z',
    quads: 'M-4 100.5 Q-10 98 -16.5 101 Q-20 110 -19 121 Q-17 128 -13.5 131 Q-9 130 -7 126 Q-4 116 -4 100.5 Z',
    shins: 'M-13 136 Q-15.5 144 -14 154 L-11.5 155 Q-11 145 -10.5 137 Z',
  };
  const BACK = {
    traps: 'M-1 23 L-5 27 Q-12 29 -19 31 Q-14 35 -9 40 Q-4 48 -1 56 Z',
    rdelts: 'M-18 31 Q-26 30.5 -29 37 Q-30 44 -27 49 Q-24.5 44 -22.5 39 Q-21 34 -18 31 Z',
    triceps: 'M-24.5 47 Q-30 51 -30.5 58 Q-30 63 -28 64.5 Q-25 62 -24.5 56 Q-24 51 -24.5 47 Z',
    forearms: 'M-26 66 Q-32 70 -33.5 80 Q-33 88 -31.5 91 Q-29 88 -28.5 80 Q-27.5 72 -26 66 Z',
    lats: 'M-9 41 Q-15 40 -21 45 Q-21 56 -18 66 Q-15 74 -10 80 Q-8 74 -7.5 64 Q-7 52 -9 41 Z',
    lowerback: 'M-1.2 64 Q-6 66 -8 70 Q-9 80 -7.5 90 L-1.2 92 Z',
    glutes: 'M-1 95 Q-10 93 -16.5 97 Q-19.5 104 -17 110 Q-11 114 -4 112 Q-1.5 108 -1 101 Z',
    hams: 'M-4 116 Q-11 114 -17 117 Q-18.5 124 -15.5 131 Q-11 133 -7.5 131 Q-4.5 124 -4 116 Z',
    calves: 'M-8.5 136 Q-14.5 137 -16 145 Q-15.5 152 -12.5 156 Q-10.5 152 -9.5 146 Q-8.5 140 -8.5 136 Z',
  };
  function bodyFig(cx, parts, map, label) {
    const cls = (id) => (map.p.includes(id) ? 'm1' : map.s.includes(id) ? 'm2' : 'm0');
    let s = `<g transform="translate(${cx} 4)"><ellipse class="mb" cx="0" cy="12" rx="9.5" ry="11.5"/><rect class="mb" x="-4.5" y="20" width="9" height="10"/>`;
    s += `<path class="mb" d="${TORSO}"/><path class="mb" d="${mirror(TORSO)}"/>`;
    for (const [x1, y1, x2, y2, w] of LIMBS) for (const k of [1, -1]) s += `<line class="mbl" x1="${x1 * k}" y1="${y1}" x2="${x2 * k}" y2="${y2}" stroke-width="${w}"/>`;
    for (const [id, d] of Object.entries(parts)) s += `<path class="${cls(id)}" d="${d}"/><path class="${cls(id)}" d="${mirror(d)}"/>`;
    return s + `<text class="ml" x="0" y="181">${label}</text></g>`;
  }
  const NAMES = { quads: ['Quadriceps', 'Quads'], glutes: ['Fessiers', 'Glutes'], hams: ['Ischio-jambiers', 'Hamstrings'], calves: ['Mollets', 'Calves'],
    pecs: ['Pectoraux', 'Chest'], delts: ['Épaules', 'Shoulders'], rdelts: ['Arrière d’épaules', 'Rear shoulders'], traps: ['Trapèzes', 'Traps'],
    lats: ['Dorsaux', 'Lats'], biceps: ['Biceps', 'Biceps'], triceps: ['Triceps', 'Triceps'], forearms: ['Avant-bras', 'Forearms'],
    abs: ['Abdominaux', 'Abs'], obliques: ['Obliques', 'Obliques'], lowerback: ['Lombaires', 'Lower back'] };
  root.RACKSCAN_BODY = {
    names: (ids, lang) => ids.map((id) => (NAMES[id] ? NAMES[id][lang === 'fr' ? 0 : 1] : id)),
    // map = { p: [...], s: [...] }; labels = [front, back]
    chart: (map, labels) => (map ? `<svg class="mm" viewBox="0 0 150 190" role="img" aria-hidden="true">${bodyFig(38, FRONT, map, labels[0])}${bodyFig(112, BACK, map, labels[1])}</svg>` : ''),
  };
})(typeof window !== 'undefined' ? window : globalThis);
