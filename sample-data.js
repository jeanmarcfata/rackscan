/* RackScan · sample data for a fictional "Demo Gym".
   Used by demo mode (in the browser) and by tools/make-sql.js (the Supabase seed),
   so both modes show the same story. Times are relative ("minutes ago"), so the
   data always looks recent. Texts are [French, English]. */
(function (root) {
  'use strict';
  const T = (fr, en) => ({ fr, en });
  const H = 60, D = 1440; // minutes

  const rooms = [
    { id: 'muscu', name: T('Salle muscu', 'Weights room'), area_m2: 420, free_m2: 0, floor_load: 500, power_free: 2, ceiling_m: 3.2,
      notes: T('Plus aucune surface libre pour une plateforme. Mur est vitré : aucun ancrage mural possible.',
               'No free floor space left for a platform. The east wall is glass: no wall anchoring.') },
    { id: 'cardio', name: T('Espace cardio', 'Cardio area'), area_m2: 180, free_m2: 14, floor_load: 300, power_free: 1, ceiling_m: 2.8,
      notes: T('Chaque tapis de course demande son propre circuit 16 A : un seul circuit encore libre.',
               'Each treadmill needs its own 16 A circuit: only one circuit left.') },
    { id: 'fonctionnel', name: T('Salle fonctionnelle', 'Functional room'), area_m2: 150, free_m2: 22, floor_load: 300, power_free: 4, ceiling_m: 4.5,
      notes: T('1er étage : aucune machine de plus de 300 kg. Plafond haut : cordes et anneaux possibles.',
               'First floor: no machine over 300 kg. High ceiling: ropes and rings are possible.') },
  ];

  // [id, name, category, room, likes, dislikes, QR scans in the last 30 days, "I had to wait" taps in the last 30 days]
  const machines = [
    ['lp-01', T('Presse à cuisses 45°', 'Leg Press 45°'), 'strength', 'muscu', 34, 4, 132, 34],
    ['hs-01', T('Hack squat', 'Hack Squat'), 'strength', 'muscu', 22, 5, 64, 9],
    ['le-01', T('Leg extension', 'Leg Extension'), 'strength', 'muscu', 19, 2, 71, 6],
    ['lc-01', T('Leg curl assis', 'Seated Leg Curl'), 'strength', 'muscu', 17, 3, 58, 5],
    ['sr-01', T('Rack à squat 1', 'Squat Rack 1'), 'free', 'muscu', 52, 2, 214, 46],
    ['sr-02', T('Rack à squat 2', 'Squat Rack 2'), 'free', 'muscu', 47, 3, 188, 40],
    ['sm-01', T('Smith machine', 'Smith Machine'), 'strength', 'muscu', 18, 9, 77, 4],
    ['bp-01', T('Banc de développé couché', 'Bench Press'), 'free', 'muscu', 39, 2, 156, 31],
    ['lpd-01', T('Tirage vertical', 'Lat Pulldown'), 'strength', 'muscu', 28, 3, 97, 13],
    ['cc-01', T('Poulie vis-à-vis', 'Cable Crossover'), 'strength', 'muscu', 41, 3, 121, 22],
    ['pd-01', T('Pec deck', 'Pec Deck'), 'strength', 'muscu', 12, 6, 39, 0],
    ['tm-01', T('Tapis de course 1', 'Treadmill 1'), 'cardio', 'cardio', 26, 4, 148, 17],
    ['tm-02', T('Tapis de course 2', 'Treadmill 2'), 'cardio', 'cardio', 9, 21, 91, 2],
    ['tm-03', T('Tapis de course 3', 'Treadmill 3'), 'cardio', 'cardio', 24, 5, 139, 14],
    ['el-01', T('Vélo elliptique', 'Elliptical'), 'cardio', 'cardio', 5, 13, 21, 0],
    ['ab-01', T('Air bike', 'Air Bike'), 'cardio', 'cardio', 14, 6, 46, 3],
    ['ro-01', T('Rameur', 'Rowing Machine'), 'cardio', 'cardio', 21, 3, 83, 5],
    ['rig-01', T('Cage de traction', 'Pull-up Rig'), 'free', 'fonctionnel', 30, 1, 102, 8],
    ['ski-01', T('Ski erg', 'Ski Erg'), 'cardio', 'fonctionnel', 8, 4, 33, 1],
    ['kb-01', T('Rack à kettlebells', 'Kettlebell Rack'), 'free', 'fonctionnel', 16, 1, 54, 2],
  ];

  // Issues still open: [machine, type, status, minutes ago, message, staff note]
  const openReports = [
    ['tm-02', 'broken', 'progress', 26 * H, T('Le tapis s’arrête tout seul après 2–3 minutes.', 'The belt stops by itself after 2–3 minutes.'),
      T('Technicien appelé, passage jeudi.', 'Technician called, coming on Thursday.')],
    ['tm-02', 'broken', 'open', 3 * H, T('Toujours en panne ce matin.', 'Still broken this morning.')],
    ['cc-01', 'part', 'open', 5 * H, T('Le câble gauche est effiloché près de la poulie.', 'The left cable is fraying near the pulley.')],
    ['ro-01', 'other', 'open', 3 * D + 2 * H, T('Le siège accroche sur le rail.', 'The seat sticks on the rail.')],
    ['bp-01', 'part', 'open', 40, T('Il manque une goupille de sécurité.', 'One safety pin is missing.')],
  ];

  // Fixed issues: [machine, type, days ago, hours to fix, cost CHF, message]
  const fixedReports = [
    ['tm-02', 'broken', 172, 96, 380, T('Bruit de moteur, puis arrêt complet.', 'Loud motor noise, then it stopped.')],
    ['cc-01', 'part', 160, 20, 120, T('Câble droit effiloché.', 'Right cable is frayed.')],
    ['el-01', 'broken', 150, 140, 310, null],
    ['lp-01', 'part', 140, 52, 220, T('Le coussin du dossier est déchiré.', 'The back pad is torn.')],
    ['tm-02', 'broken', 131, 120, 420, T('Ne démarre plus.', 'Won’t start.')],
    ['lpd-01', 'part', 130, 30, 75, T('Le câble grince, à changer.', 'The cable squeaks and needs replacing.')],
    ['ro-01', 'part', 120, 24, 60, T('La poignée se décolle.', 'The handle grip is coming off.')],
    ['sm-01', 'broken', 115, 70, 260, T('Le chariot se bloque à mi-course.', 'The bar carriage jams halfway.')],
    ['cc-01', 'part', 104, 26, 95, null],
    ['hs-01', 'other', 101, 5, 0, T('La goupille de réglage est dure à tirer.', 'The adjustment pin is hard to pull.')],
    ['ab-01', 'other', 96, 22, 45, T('Grince à chaque tour.', 'Squeaks on every turn.')],
    ['tm-02', 'part', 88, 48, 150, T('Bouton d’arrêt d’urgence cassé.', 'Emergency stop button is broken.')],
    ['tm-01', 'dirty', 82, 2, 0, null],
    ['lc-01', 'part', 77, 26, 55, null],
    ['lp-01', 'other', 70, 3, 0, null],
    ['tm-03', 'broken', 64, 50, 240, T('Le tapis glisse en côte.', 'The belt slips on an incline.')],
    ['cc-01', 'part', 61, 18, 110, T('Encore un câble effiloché.', 'Another frayed cable.')],
    ['pd-01', 'broken', 58, 90, 180, null],
    ['el-01', 'broken', 55, 160, 290, T('Écran noir.', 'The display is dead.')],
    ['tm-02', 'broken', 47, 72, 360, T('S’arrête au bout de 5 minutes.', 'Stops after 5 minutes.')],
    ['bp-01', 'part', 44, 6, 30, null],
    ['tm-01', 'part', 36, 28, 85, null],
    ['ski-01', 'other', 33, 4, 0, null],
    ['sr-02', 'part', 29, 8, 40, T('J-hook abîmé.', 'Damaged J-hook.')],
    ['cc-01', 'part', 23, 4, 0, T('Câble détendu.', 'The cable is slack.')],
    ['tm-02', 'part', 19, 30, 140, T('La courroie patine.', 'The belt is slipping.')],
    ['kb-01', 'dirty', 13, 1, 0, null],
    ['rig-01', 'other', 9, 2, 0, null],
    ['sr-01', 'dirty', 6, 1, 0, T('De la magnésie partout au sol.', 'Chalk all over the floor.')],
    ['le-01', 'part', 3, 20, 35, null],
  ];

  // Member ideas: [kind, title, details, up, down, status, gym reply, days ago]
  const suggestions = [
    ['equipment', T('Ceintures de force', 'Weightlifting belts'), T('Pour les gros squats et soulevés de terre.', 'For heavy squats and deadlifts.'), 47, 3, 'planned',
      T('Commandées : 4 ceintures (S à XL), livraison mi-janvier.', 'Ordered: 4 belts (S to XL), arriving mid-January.'), 34],
    ['equipment', T('Un deuxième rack à squat', 'A second squat rack'), T('Il y a toujours la queue entre 17 h et 19 h.', 'There is always a queue between 5 and 7 pm.'), 38, 6, 'not_possible',
      T('Pas de place dans la salle muscu (0 m² libre). On étudie une plateforme dans la salle fonctionnelle.', 'No space left in the weights room (0 m² free). We are looking at a platform in the functional room.'), 27],
    ['improvement', T('Ouvrir plus tard le dimanche', 'Open later on Sundays'), T('Fermer à 18 h, c’est tôt.', 'Closing at 6 pm is early.'), 33, 5, 'open', null, 9],
    ['equipment', T('Haltères jusqu’à 50 kg', 'Dumbbells up to 50 kg'), T('Le maximum est 40 kg, trop léger pour le développé incliné.', 'The heaviest pair is 40 kg, too light for incline press.'), 29, 2, 'open', null, 12],
    ['improvement', T('Autoriser la magnésie', 'Allow chalk'), T('Au moins sur les racks.', 'At least on the racks.'), 24, 9, 'open', null, 4],
    ['equipment', T('Machine à hip thrust', 'Hip thrust machine'), null, 21, 4, 'open', null, 6],
    ['improvement', T('Ventilation dans l’espace cardio', 'Better ventilation in the cardio area'), T('Il fait 28 °C le soir.', 'It gets to 28 °C in the evening.'), 19, 1, 'done',
      T('Deux ventilateurs muraux ont été installés.', 'Two wall fans have been installed.'), 52],
    ['equipment', T('Bandes élastiques', 'Resistance bands'), null, 12, 0, 'done',
      T('Disponibles à côté de la cage de traction, salle fonctionnelle.', 'Available next to the pull-up rig in the functional room.'), 41],
    ['equipment', T('Remplacer le vélo elliptique', 'Replace the elliptical'), T('Il est souvent en panne et personne ne l’utilise.', 'It is often broken and nobody uses it.'), 8, 6, 'open', null, 2],
    ['improvement', T('Un miroir dans la salle fonctionnelle', 'A mirror in the functional room'), null, 6, 2, 'open', null, 1],
    ['equipment', T('Plus de disques de 1,25 kg', 'More 1.25 kg plates'), null, 3, 0, 'open', null, 0.125],
    // Members' own ideas: private until staff put them to a vote (9th value = private)
    ['equipment', T('Un sac de frappe', 'A punching bag'), T('Pour finir une séance avec un peu de cardio.', 'To finish a session with some cardio.'), 0, 0, 'open', null, 0.3, true],
    ['improvement', T('Baisser la musique le matin', 'Lower the music in the morning'), T('Avant 9 h, c’est trop fort.', 'Before 9 am it is too loud.'), 0, 0, 'open', null, 1.2, true],
  ];
  const sugId = (i) => '5a000000-0000-4000-8000-' + String(i + 1).padStart(12, '0');

  // Deterministic random numbers, so demo mode and the SQL seed match.
  function rng(seed) {
    let s = seed | 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Small fixes without a message (cleaning, a loose pin…), spread over 12 weeks.
  function quickFixes() {
    const r = rng(42), out = [];
    const pool = machines.flatMap((m) => Array(Math.ceil(m[6] / 20)).fill(m[0]));
    for (let i = 0; i < 22; i++) {
      const id = pool[Math.floor(r() * pool.length)];
      const x = r(), type = x < 0.5 ? 'dirty' : x < 0.8 ? 'other' : 'part';
      const cost = type === 'part' ? 10 + 5 * Math.floor(r() * 7) : 0;
      out.push([id, type, Math.round((2 + r() * 82) * 10) / 10, Math.round((0.5 + r() * 7.5) * 10) / 10, cost, null]);
    }
    return out;
  }

  // "I had to wait" taps: [machine, days ago (1–29), hour, minute], busiest before work, at lunch and after work.
  const WAIT_HOURS = [0, 0, 0, 0, 0, 0, 2, 5, 4, 2, 1, 2, 5, 4, 1, 1, 2, 6, 9, 8, 5, 2, 1, 0];
  function sampleWaits() {
    const r = rng(11), total = WAIT_HOURS.reduce((a, b) => a + b, 0), out = [];
    const hour = () => { let x = r() * total; for (let h = 0; h < 24; h++) { x -= WAIT_HOURS[h]; if (x < 0) return h; } return 18; };
    for (const m of machines) for (let i = 0; i < (m[7] || 0); i++) out.push([m[0], 1 + Math.floor(r() * 29), hour(), Math.floor(r() * 60)]);
    return out;
  }

  // Floor plans of the sample rooms (metres): size, door (x on the south wall), glass wall side,
  // fixed zones [x, y, width, depth, label], and where each machine stands [x, y, rotation 0|90].
  const plans = {
    muscu: { w: 25, l: 16.8, door: 2, glass: 'E', zones: [[15, 0.8, 9.2, 8, T('Haltères', 'Dumbbells')], [15, 10, 9.2, 6, T('Étirements', 'Stretching')]] },
    cardio: { w: 15, l: 12, door: 12, glass: 'N', zones: [[10.2, 7.7, 4, 3.5, T('Surface libre', 'Free space')]] },
    fonctionnel: { w: 15, l: 10, door: 12.5, zones: [[1, 3.2, 13, 4.8, T('Zone d’entraînement', 'Training floor')]] },
  };
  const positions = {
    'sr-01': [1, 0.8, 0], 'sr-02': [3.8, 0.8, 0], 'bp-01': [6.6, 0.8, 0], 'sm-01': [9.4, 0.8, 0], 'cc-01': [0.8, 4, 90],
    'lpd-01': [4, 5.5, 0], 'pd-01': [6.5, 5.5, 0], 'le-01': [9, 5.5, 0], 'lc-01': [11.5, 5.5, 0], 'lp-01': [4, 9.5, 0], 'hs-01': [7.5, 9.5, 0],
    'tm-01': [1.5, 1, 90], 'tm-02': [3.2, 1, 90], 'tm-03': [4.9, 1, 90], 'el-01': [7, 1, 90], 'ab-01': [9.5, 1.4, 90], 'ro-01': [2, 6.5, 0],
    'rig-01': [1, 0.8, 0], 'ski-01': [5.5, 0.8, 0], 'kb-01': [1, 8.6, 0],
  };

  root.RACKSCAN_SAMPLE = { rooms, machines, openReports, fixedReports, suggestions, sugId, rng, quickFixes, sampleWaits, H, D, plans, positions };
})(typeof window !== 'undefined' ? window : globalThis);
