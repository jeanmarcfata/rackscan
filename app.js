/* RackScan MVP: member pages (QR machine page, ideas board) + gym dashboard.
   Demo mode: sample data saved in this browser. Live mode: Supabase (see README.md). */
(() => {
'use strict';

const CFG = Object.assign({ APP_NAME: 'RackScan', GYM_NAME: '', SUPABASE_URL: '', SUPABASE_ANON_KEY: '', PUBLIC_URL: '', DEMO_PIN: '1234' }, window.RACKSCAN_CONFIG || {});
const SKETCH = window.RACKSCAN_SKETCHES || null; // machine drawings (sketches.js)
const GUIDES = window.RACKSCAN_GUIDES || null; // how to use each machine type (guides.js)
const BODY = window.RACKSCAN_BODY || null; // front/back muscle chart (guides.js)
const MOVES = window.RACKSCAN_MOVES || null; // animated demos (moves.js)
const LIVE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
const SAMPLE = window.RACKSCAN_SAMPLE;
const app = document.getElementById('app');
const DAY = 864e5, HOUR = 36e5;

/* ---------- small helpers ---------- */
const store = (kind) => ({
  get: (k) => { try { return window[kind].getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { window[kind].setItem(k, v); return true; } catch (e) { return false; } },
  del: (k) => { try { window[kind].removeItem(k); } catch (e) { /* storage unavailable */ } },
});
const LS = store('localStorage'), SS = store('sessionStorage');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ms = (iso) => Date.parse(iso) || 0;
const nowIso = () => new Date().toISOString();
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function uid() {
  try { if (crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* not a secure context */ }
  const b = new Uint8Array(16);
  try { crypto.getRandomValues(b); } catch (e) { for (let i = 0; i < 16; i++) b[i] = Math.random() * 256 | 0; }
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
let DEVICE = LS.get('rs-device');
if (!DEVICE) { DEVICE = 'dev-' + uid(); LS.set('rs-device', DEVICE); }

/* ---------- words (FR / EN) ---------- */
const I18N = {
  en: {
    gymDefault: 'Demo Gym', sample: 'Sample data',
    homeTitle: 'Help us improve the gym', homeLead: 'Vote on the gym’s ideas. Got your own? Send it: only the staff see it.',
    suggestBtn: 'Send an idea to the gym', scanHint: 'Problem with a machine? Scan the QR code on it.',
    boardTitle: 'Ideas up for a vote', tab_top: 'Most voted', tab_new: 'Newest', tab_answered: 'Answered', noSug: 'Nothing here yet.',
    gymReply: 'The gym’s answer', upvote: 'Vote up', downvote: 'Vote down', upDown: '{u} up · {d} down', upN: '{n} up', downN: '{n} down',
    kind_equipment: 'Equipment', kind_improvement: 'Improvement',
    sst_open: 'New', sst_planned: 'Planned', sst_done: 'Done', sst_not_possible: 'Not possible',
    machinesTitle: 'All machines', mst_ok: 'Working', mst_issue: 'Issue reported', mst_down: 'Out of order',
    staffLink: 'Staff dashboard',
    privacy: 'Anonymous: no name, no email. A random ID stored on this phone keeps it to one vote per person.',
    reportBtn: 'Report a problem', reportAgain: 'Report another problem', reportAnother: 'Report something else',
    whatWrong: 'What’s wrong?', type_broken: 'Out of order', type_part: 'Missing or damaged part', type_dirty: 'Needs cleaning', type_other: 'Other',
    msgLabel: 'Any detail? (optional)', msgPh: 'e.g. the left cable is fraying', sendReport: 'Send report', cancel: 'Cancel', close: 'Close',
    pickType: 'Pick the type of problem first.', reportThanks: 'Thanks, the staff has been notified.', reportThanksSub: 'Follow-up shows here as soon as the gym updates it.',
    knownIssues: 'Already reported', rst_open: 'New', rst_progress: 'In progress', rst_resolved: 'Fixed',
    rateQ: 'Do you like this machine?', like: 'Like', dislike: 'Not for me', likesPct: '{p}% of {n} ratings are positive',
    otherIdea: 'Got an idea for the gym?', unknownMachine: 'Machine not found', unknownSub: 'This QR code doesn’t match any machine.', backHome: 'Back to home',
    cat_strength: 'Strength machine', cat_free: 'Free weights', cat_cardio: 'Cardio',
    suggestTitle: 'Your idea', fTitle: 'What’s missing?', fTitlePh: 'e.g. Dumbbells up to 50 kg', fKind: 'Type', fDetails: 'Details (optional)',
    send: 'Send', similarHead: 'Already suggested? Vote for it instead:', titleShort: 'Write at least 3 characters.',
    sugThanks: 'Thanks! Your idea went to the gym’s staff.', sugPrivate: 'Only the gym’s staff will see it. If they keep it, they put it to a vote.',
    proposeBtn: 'Propose an idea', proposeTitle: 'Propose an idea to members', proposeNote: 'It goes on the board right away: members vote on it.',
    proposeThanks: 'On the board: members can vote now.', onBoard: 'On the board', privateIdea: 'Private: only staff see it',
    publishBtn: 'Put to a vote', unpublishBtn: 'Take off the board', publishedMsg: 'Put to a vote.', unpublishedMsg: 'Taken off the board.', voteCounted: 'Vote counted.',
    login: 'Staff area', loginSub: 'For the gym team only.', pin: 'PIN', demoPin: 'Demo mode: the PIN is {pin}.',
    email: 'Email', password: 'Password', signIn: 'Sign in', wrongPin: 'Wrong PIN.',
    notAdmin: 'This account is not an admin yet. In Supabase → SQL Editor, run: insert into admins (email) values (\'{email}\');',
    logout: 'Log out', memberView: 'Member view',
    t_overview: 'Overview', t_reports: 'Reports', t_suggestions: 'Ideas', t_machines: 'Machines & QR', t_rooms: 'Rooms',
    hl_issues: '{n} issues to handle', hl_issue1: '1 issue to handle', hl_none: 'All machines are working', hl_down1: '1 machine out of order', hl_downN: '{n} machines out of order',
    sub_cost: '{m} cost {c} in repairs over 12 months, the most of any machine.',
    k_open: 'Open issues', k_open_sub: 'oldest: {t}', k_down: 'Out of order', k_fix: 'Average time to fix', k_fix_sub: 'last 90 days',
    k_cost: 'Repair costs', k_cost_sub: '12 months · {n} fixes', k_sat: 'Member satisfaction', k_sat_sub: '{n} ratings', k_sug: 'Ideas waiting', k_sug_sub: '{n} votes',
    allGood: 'Nothing to fix right now.', attention: 'Needs attention', seeAll: 'See all', feed: 'Activity',
    costByMachine: 'Repair cost by machine', last12m: 'last 12 months', costTip: '{m}: {c} · {n} fixes',
    costNote: '{m}: {c} over {n} fixes, {p}% of all repair spend. Worth comparing with the price of a new one.',
    perWeek: 'Reports per week', last12w: 'last 12 weeks', weekTip: 'Week of {d}: {n} reports',
    sentiment: 'Member ratings by machine', mostLiked: 'Most liked', leastLiked: 'Least liked', likes: 'Likes', dislikes: 'Dislikes',
    sentTip: '{m}: {l} likes, {d} dislikes ({p}% positive)', byType: 'Issues by type', last90d: 'last 90 days',
    topRequests: 'Most-voted ideas', scansTitle: 'QR scans by machine', last30d: 'last 30 days',
    scansNote: 'An interest signal, not a usage count. Least scanned: {m} ({n}).',
    live: 'Live', polling: 'Sync every 15 s', connecting: 'Connecting…', demoBadge: 'Demo mode',
    ev_report: 'Report', ev_fixed: 'Fixed', ev_sug: 'New idea', ev_answer: 'Answered', ev_like: 'Liked', ev_dislike: 'Disliked',
    f_todo: 'To do', f_progress: 'In progress', f_resolved: 'Fixed', f_all: 'All', searchPh: 'Search a machine or message…',
    when: 'When', machine: 'Machine', problem: 'Problem', message: 'Message', status: 'Status', cost: 'Cost', actions: 'Actions',
    start: 'Start', markFixed: 'Mark fixed', reopen: 'Reopen', noReports: 'No reports here.',
    quickFb: 'Quick feedback', waitBtn: 'Had to wait', waitDone: 'Noted, thanks', waitToast: 'Thanks! This shows the gym which machines people wait for.', ideaBtn: 'Idea for the gym', alreadyN: 'Already reported ({n})',
    waitTitle: 'Machines people wait for', waitHoursTitle: 'When people wait', waitNote: 'Taps on “Had to wait” on the machine page, at most one per phone per machine per hour.', waitNone: 'No waits reported yet.', waitPeak: 'Busiest: {h}', waitHourTip: '{h}: {n} waits', waits30: 'Waits 30 d',
    cvTitle: 'Repair cost vs. member value', cvX: 'Member value: likes − dislikes + 2 × waits', cvY: 'Repairs, CHF', q_replace: 'Replace candidate', q_worth: 'Worth it', q_star: 'Star', q_low: 'Low interest',
    cvTip: '{m}: {c} in repairs · value {v} ({l} likes, {d} dislikes, {w} waits)', cvInsight: '{m} cost {c} in repairs, but members value it less than most machines in the “{cat}” group. Worth considering a replacement.', cvNone: 'No machines of this type yet.', cvAllGood: 'No machine in this group is both costly and low in member value.',
    cvNote: 'Member value is not usage: it compares what members liked and waited for over the last 12 months with other machines of the same type. Dashed lines are the group medians.', cvCats: 'Machine type',
    cvFew: 'Too few machines of this type to compare them fairly ({n} needed). The dots show each machine; hover for details.',
    cvNoteOld: 'Member value is not usage. Until supabase/add_waits.sql is run, likes count since the start and waits only the last 30 days.',
    waitsOff: 'Waiting data is off: run supabase/add_waits.sql once in the Supabase SQL Editor.', waitBroken: 'Out of order',
    howTitle: 'How to use it', howDemo: 'Animation of the movement', bodyFront: 'Front', bodyBack: 'Back', musMain: 'Main muscles', musAlso: 'Also works', noMessage: 'No message', t_plan: 'Floor plan',
    planHint: 'Click a machine to see it. Drag it to move it: the plan is saved for the whole team. “Add a machine” places a new one, real or just to test whether it fits.',
    planAdd: 'Add a machine', pa_proj: 'Just testing', pa_real: 'Bought it', paModeL: 'What kind of addition', pa_projD: 'A what-if: it only shows on this plan, so you can see whether it fits before buying.', pa_realD: 'A real machine: it gets its QR code and shows up everywhere in the app.',
    paType: 'Machine type', paName: 'Name (optional)', paCode: 'Its code will be {c}, with its QR sticker ready to print.', paGo: 'Place it on the plan', paGoReal: 'Add it and place it',
    projTag: 'PLANNED', projLegend: 'Planned (test)', proj_ok: 'It fits', proj_warn: 'Fits, with caveats', proj_crit: 'Doesn’t fit as placed', projFind: 'Find a free spot', projReal: 'Add it for real', projDel: 'Remove',
    projNote: 'Only staff see planned machines, and only on this plan. “Add it for real” creates the machine with its QR code, where it stands.', projAdded: 'Placed on the plan. Drag it around to test other spots.', projAddedTight: 'No free spot big enough: it is in the top corner, check the list on the right.',
    projMoved: 'Moved to a free spot.', projNoSpot: 'No free spot big enough in this room.', projRemoved: 'Removed from the plan.', projTip: 'Planned machines', planQr: 'QR', planM_machines: 'Machines', planM_scans: 'QR scans (30 d)', planM_repairs: 'Breakdowns (12 mo)',
    planRotate: 'Rotate 90°', planReset: 'Back to the original layout', planResetDone: 'Original layout restored.', planSwapped: 'Machines swapped.', planTips: 'Placement tips', planRoom: 'Room', planEdit: 'Edit', waitingD: 'waiting {n} d', sameMachineN: '{n} open on this machine', fixedWhen: 'Fixed {w}', answerBtn: 'Answer', editAnswer: 'Edit answer',
    closeReport: 'Close this report', repairCost: 'Repair cost', staffNote: 'Internal note (optional)', save: 'Save', saved: 'Saved.',
    sugAdminLead: 'Members’ ideas arrive here, private. Put the good ones to a vote, or propose your own. A short public answer keeps members voting.',
    publicReply: 'Public answer', replyPh: 'Visible to all members',
    printQr: 'Print QR stickers', addMachine: 'Add a machine', room: 'Room', rating: 'Liked', scans30: 'Scans 30 d', repairs12: 'Fixes 12 mo', cost12: 'Cost 12 mo',
    openPage: 'Open page', copyLink: 'Copy link', copied: 'Link copied.',
    mCode: 'Code (optional)', mCodePh: 'made from the name', mName: 'Name', mCat: 'Category', codeTaken: 'This code already exists.',
    codeBad: 'Code: 2 to 24 characters, lowercase letters, digits and dashes.', nameShort: 'Give the machine a name.', added: 'Machine added. Here is its QR code.',
    qrFor: 'Scan with your phone to open the machine page.', qrWarnLocal: 'This address is not public. Put the site online (GitHub Pages) so the QR codes work on phones.',
    roomsLead: 'Record what each room can take. Use these constraints when you answer members’ ideas (e.g. “no space for a second rack”).',
    area: 'Floor area', freeArea: 'Free floor space', floorLoad: 'Max floor load', power: 'Free 16 A circuits', ceiling: 'Ceiling height', notes: 'Constraints',
    machinesN: '{n} machines', openN: '{n} open issues',
    print: 'Print', backDash: 'Back to dashboard', printTip: 'Four stickers per A4 page, in the same design as the demo stickers. Print at “Actual size” with background graphics on, then cut along the dashed lines (74 × 105 mm).',
    delMachine: 'Delete', delTitle: 'Delete {m}?', delBody: 'Its {r} reports, {a} ratings and {s} QR scans will be deleted too, and its QR code will stop working.', delDone: 'Machine deleted.',
    qrPickAll: 'All', qrPickNone: 'None', qrN: '{n} stickers', qrN1: '{n} sticker', qrP: '{n} pages', qrP1: '{n} page', qrNone: 'Pick at least one machine to print.', printOne: 'Print its sticker',
    printFail: 'Use Ctrl+P (Cmd+P on a Mac) to print.',
    justNow: 'just now', none: 'none', loading: 'Loading…', loadErr: 'Couldn’t load the data.', loadSlow: 'This is taking longer than usual. Check the connection, then retry.',
    retry: 'Retry', netErr: 'Couldn’t send. Check your connection and try again.', notAllowed: 'Not allowed: sign in again as staff.',
    newReport: 'New report', newSug: 'New idea',
    demoNote: 'Demo mode: data stays in this browser. Tip: open a machine page in another tab and send a report; it appears here live. To share data between phones and this dashboard, connect Supabase (see README).',
    resetDemo: 'Reset demo data', resetConfirm: 'Click again to confirm', resetDone: 'Demo data reset.',
    dayShort: 'd', hourShort: 'h', pageHome: 'Ideas', pageAdmin: 'Dashboard', pageQr: 'QR stickers',
  },
  fr: {
    gymDefault: 'Salle de démo', sample: 'Données d’exemple',
    homeTitle: 'Aidez-nous à améliorer la salle', homeLead: 'Votez pour les idées de la salle. Une idée à vous ? Envoyez-la : seul le personnel la voit.',
    suggestBtn: 'Envoyer une idée à la salle', scanHint: 'Un souci avec une machine ? Scannez le QR code collé dessus.',
    boardTitle: 'Idées soumises au vote', tab_top: 'Les plus votées', tab_new: 'Récentes', tab_answered: 'Avec réponse', noSug: 'Rien ici pour l’instant.',
    gymReply: 'Réponse de la salle', upvote: 'Voter pour', downvote: 'Voter contre', upDown: '{u} pour · {d} contre', upN: '{n} pour', downN: '{n} contre',
    kind_equipment: 'Équipement', kind_improvement: 'Amélioration',
    sst_open: 'Nouvelle', sst_planned: 'Prévue', sst_done: 'Faite', sst_not_possible: 'Pas possible',
    machinesTitle: 'Toutes les machines', mst_ok: 'En service', mst_issue: 'Problème signalé', mst_down: 'Hors service',
    staffLink: 'Espace staff',
    privacy: 'Anonyme : ni nom ni e-mail. Un identifiant aléatoire gardé sur ce téléphone limite à un vote par personne.',
    reportBtn: 'Signaler un problème', reportAgain: 'Signaler un autre problème', reportAnother: 'Signaler autre chose',
    whatWrong: 'Quel est le problème ?', type_broken: 'Hors service', type_part: 'Pièce manquante ou abîmée', type_dirty: 'À nettoyer', type_other: 'Autre',
    msgLabel: 'Un détail ? (facultatif)', msgPh: 'ex. le câble gauche est effiloché', sendReport: 'Envoyer', cancel: 'Annuler', close: 'Fermer',
    pickType: 'Choisissez d’abord le type de problème.', reportThanks: 'Merci, le staff est prévenu.', reportThanksSub: 'Le suivi s’affiche ici dès que la salle le met à jour.',
    knownIssues: 'Déjà signalé', rst_open: 'Nouveau', rst_progress: 'En cours', rst_resolved: 'Réparé',
    rateQ: 'Vous aimez cette machine ?', like: 'J’aime', dislike: 'Pas fan', likesPct: '{p} % des {n} avis sont positifs',
    otherIdea: 'Une idée pour la salle ?', unknownMachine: 'Machine introuvable', unknownSub: 'Ce QR code ne correspond à aucune machine.', backHome: 'Retour à l’accueil',
    cat_strength: 'Machine guidée', cat_free: 'Poids libres', cat_cardio: 'Cardio',
    suggestTitle: 'Votre idée', fTitle: 'Qu’est-ce qui manque ?', fTitlePh: 'ex. Des haltères jusqu’à 50 kg', fKind: 'Type', fDetails: 'Détails (facultatif)',
    send: 'Envoyer', similarHead: 'Déjà proposé ? Votez plutôt pour :', titleShort: 'Écrivez au moins 3 caractères.',
    sugThanks: 'Merci ! Votre idée est partie au personnel de la salle.', sugPrivate: 'Seul le personnel de la salle la verra. S’il la retient, il la soumet au vote.',
    proposeBtn: 'Proposer une idée', proposeTitle: 'Proposer une idée aux membres', proposeNote: 'Elle part tout de suite sur le tableau : les membres votent.',
    proposeThanks: 'Sur le tableau : les membres peuvent voter.', onBoard: 'Sur le tableau', privateIdea: 'Privée : seul le personnel la voit',
    publishBtn: 'Soumettre au vote', unpublishBtn: 'Retirer du tableau', publishedMsg: 'Soumise au vote.', unpublishedMsg: 'Retirée du tableau.', voteCounted: 'Vote enregistré.',
    login: 'Espace staff', loginSub: 'Réservé à l’équipe de la salle.', pin: 'Code PIN', demoPin: 'Mode démo : le code est {pin}.',
    email: 'E-mail', password: 'Mot de passe', signIn: 'Se connecter', wrongPin: 'Code incorrect.',
    notAdmin: 'Ce compte n’est pas encore administrateur. Dans Supabase → SQL Editor, exécutez : insert into admins (email) values (\'{email}\');',
    logout: 'Déconnexion', memberView: 'Vue membre',
    t_overview: 'Vue d’ensemble', t_reports: 'Signalements', t_suggestions: 'Idées', t_machines: 'Machines & QR', t_rooms: 'Salles',
    hl_issues: '{n} problèmes à traiter', hl_issue1: '1 problème à traiter', hl_none: 'Toutes les machines fonctionnent', hl_down1: '1 machine hors service', hl_downN: '{n} machines hors service',
    sub_cost: '{m} a coûté {c} en réparations sur 12 mois, plus que toute autre machine.',
    k_open: 'Problèmes ouverts', k_open_sub: 'le plus ancien : {t}', k_down: 'Hors service', k_fix: 'Délai moyen de réparation', k_fix_sub: '90 derniers jours',
    k_cost: 'Coût des réparations', k_cost_sub: '12 mois · {n} interventions', k_sat: 'Satisfaction des membres', k_sat_sub: '{n} avis', k_sug: 'Idées en attente', k_sug_sub: '{n} votes',
    allGood: 'Rien à réparer pour l’instant.', attention: 'À traiter maintenant', seeAll: 'Tout voir', feed: 'Activité',
    costByMachine: 'Coût des réparations par machine', last12m: '12 derniers mois', costTip: '{m} : {c} · {n} interventions',
    costNote: '{m} : {c} en {n} interventions, soit {p} % des dépenses de réparation. À comparer avec le prix d’une machine neuve.',
    perWeek: 'Signalements par semaine', last12w: '12 dernières semaines', weekTip: 'Semaine du {d} : {n} signalements',
    sentiment: 'Avis des membres par machine', mostLiked: 'Les plus appréciées', leastLiked: 'Les moins appréciées', likes: 'J’aime', dislikes: 'Pas fan',
    sentTip: '{m} : {l} j’aime, {d} pas fan ({p} % positifs)', byType: 'Problèmes par type', last90d: '90 derniers jours',
    topRequests: 'Idées les plus votées', scansTitle: 'Scans QR par machine', last30d: '30 derniers jours',
    scansNote: 'Un signal d’intérêt, pas un comptage d’utilisation. La moins scannée : {m} ({n}).',
    live: 'En direct', polling: 'Synchro toutes les 15 s', connecting: 'Connexion…', demoBadge: 'Mode démo',
    ev_report: 'Signalement', ev_fixed: 'Réparé', ev_sug: 'Nouvelle idée', ev_answer: 'Réponse', ev_like: 'J’aime', ev_dislike: 'Pas fan',
    f_todo: 'À traiter', f_progress: 'En cours', f_resolved: 'Réparés', f_all: 'Tous', searchPh: 'Chercher une machine ou un message…',
    when: 'Quand', machine: 'Machine', problem: 'Problème', message: 'Message', status: 'Statut', cost: 'Coût', actions: 'Actions',
    start: 'Prendre en charge', markFixed: 'Marquer réparé', reopen: 'Rouvrir', noReports: 'Aucun signalement ici.',
    quickFb: 'Avis rapide', waitBtn: 'J’ai dû attendre', waitDone: 'Noté, merci', waitToast: 'Merci ! Ça montre à la salle sur quelles machines on attend.', ideaBtn: 'Une idée pour la salle', alreadyN: 'Déjà signalé ({n})',
    waitTitle: 'Machines où l’on attend', waitHoursTitle: 'Quand on attend', waitNote: 'Appuis sur « J’ai dû attendre » sur la page machine, au plus un par téléphone, par machine et par heure.', waitNone: 'Aucune attente signalée pour l’instant.', waitPeak: 'Pic : {h}', waitHourTip: '{h} : {n} attentes', waits30: 'Attentes 30 j',
    cvTitle: 'Coût des réparations vs avis des membres', cvX: 'Avis des membres : j’aime − pas fan + 2 × attentes', cvY: 'Réparations, CHF', q_replace: 'À remplacer ?', q_worth: 'Vaut le coût', q_star: 'Star', q_low: 'Peu d’intérêt',
    cvTip: '{m} : {c} de réparations · avis {v} ({l} j’aime, {d} pas fan, {w} attentes)', cvInsight: '{m} a coûté {c} en réparations, mais les membres l’apprécient moins que la plupart des machines du groupe « {cat} ». Un remplacement est à envisager.', cvNone: 'Pas encore de machine de ce type.', cvAllGood: 'Aucune machine de ce groupe n’est à la fois coûteuse et peu appréciée.',
    cvNote: 'L’avis des membres n’est pas l’utilisation : il compare ce que les membres ont aimé et attendu sur les 12 derniers mois avec les autres machines du même type. Les lignes pointillées sont les médianes du groupe.', cvCats: 'Type de machine',
    cvFew: 'Trop peu de machines de ce type pour les comparer équitablement ({n} nécessaires). Les points montrent chaque machine ; survolez-les pour le détail.',
    cvNoteOld: 'L’avis des membres n’est pas l’utilisation. Tant que supabase/add_waits.sql n’a pas été exécuté, les j’aime comptent depuis le début et les attentes seulement sur 30 jours.',
    waitsOff: 'Les données d’attente sont désactivées : exécutez une fois supabase/add_waits.sql dans l’éditeur SQL de Supabase.', waitBroken: 'Hors service',
    howTitle: 'Comment l’utiliser', howDemo: 'Animation du mouvement', bodyFront: 'Avant', bodyBack: 'Arrière', musMain: 'Muscles principaux', musAlso: 'Travaille aussi', noMessage: 'Sans message', t_plan: 'Plan',
    planHint: 'Cliquez sur une machine pour la voir. Glissez-la pour la déplacer : le plan est enregistré pour toute l’équipe. « Ajouter une machine » en place une nouvelle, réelle ou juste pour voir si elle rentre.',
    planAdd: 'Ajouter une machine', pa_proj: 'Simulation', pa_real: 'Achetée', paModeL: 'Type d’ajout', pa_projD: 'Un projet : il n’apparaît que sur ce plan, pour voir si la machine rentre avant de l’acheter.', pa_realD: 'Une vraie machine : elle reçoit son QR code et apparaît partout dans l’app.',
    paType: 'Type de machine', paName: 'Nom (facultatif)', paCode: 'Son code sera {c}, avec son étiquette QR prête à imprimer.', paGo: 'Placer sur le plan', paGoReal: 'Ajouter et placer',
    projTag: 'PROJET', projLegend: 'Projet (simulation)', proj_ok: 'Ça rentre', proj_warn: 'Ça rentre, avec réserves', proj_crit: 'Ne rentre pas à cet endroit', projFind: 'Trouver une place libre', projReal: 'Ajouter pour de vrai', projDel: 'Retirer',
    projNote: 'Les projets ne sont visibles que par le staff, sur ce plan. « Ajouter pour de vrai » crée la machine avec son QR code, à cet endroit.', projAdded: 'Placé sur le plan. Glissez-le pour tester d’autres places.', projAddedTight: 'Pas de place libre assez grande : il est posé dans le coin, voyez la liste à droite.',
    projMoved: 'Déplacé sur une place libre.', projNoSpot: 'Pas de place libre assez grande dans cette salle.', projRemoved: 'Retiré du plan.', projTip: 'Projets', planQr: 'QR', planM_machines: 'Machines', planM_scans: 'Scans QR (30 j)', planM_repairs: 'Pannes (12 mois)',
    planRotate: 'Pivoter 90°', planReset: 'Revenir au plan d’origine', planResetDone: 'Plan d’origine rétabli.', planSwapped: 'Machines échangées.', planTips: 'Conseils de placement', planRoom: 'Salle', planEdit: 'Modifier', waitingD: 'en attente depuis {n} j', sameMachineN: '{n} ouverts sur cette machine', fixedWhen: 'Réparé {w}', answerBtn: 'Répondre', editAnswer: 'Modifier la réponse',
    closeReport: 'Clôturer ce signalement', repairCost: 'Coût de la réparation', staffNote: 'Note interne (facultatif)', save: 'Enregistrer', saved: 'Enregistré.',
    sugAdminLead: 'Les idées des membres arrivent ici, en privé. Soumettez les bonnes au vote ou proposez les vôtres. Une courte réponse publique fait continuer les membres à voter.',
    publicReply: 'Réponse publique', replyPh: 'Visible par tous les membres',
    printQr: 'Imprimer les QR codes', addMachine: 'Ajouter une machine', room: 'Salle', rating: 'Appréciée', scans30: 'Scans 30 j', repairs12: 'Interv. 12 m', cost12: 'Coût 12 m',
    openPage: 'Ouvrir la fiche', copyLink: 'Copier le lien', copied: 'Lien copié.',
    mCode: 'Code (facultatif)', mCodePh: 'créé à partir du nom', mName: 'Nom', mCat: 'Catégorie', codeTaken: 'Ce code existe déjà.',
    codeBad: 'Code : 2 à 24 caractères, minuscules, chiffres et tirets.', nameShort: 'Donnez un nom à la machine.', added: 'Machine ajoutée. Voici son QR code.',
    qrFor: 'Scannez avec votre téléphone pour ouvrir la fiche de la machine.', qrWarnLocal: 'Cette adresse n’est pas publique. Mettez le site en ligne (GitHub Pages) pour que les QR codes marchent sur les téléphones.',
    roomsLead: 'Notez ce que chaque salle peut accueillir. Servez-vous de ces contraintes pour répondre aux idées des membres (ex. « pas de place pour un 2e rack »).',
    area: 'Surface', freeArea: 'Surface libre', floorLoad: 'Charge au sol max', power: 'Circuits 16 A libres', ceiling: 'Hauteur sous plafond', notes: 'Contraintes',
    machinesN: '{n} machines', openN: '{n} problèmes ouverts',
    print: 'Imprimer', backDash: 'Retour au tableau de bord', printTip: 'Quatre étiquettes par page A4, au même design que les étiquettes de démo. Imprimez en « Taille réelle » avec les graphiques d’arrière-plan activés, puis découpez le long des pointillés (74 × 105 mm).',
    delMachine: 'Supprimer', delTitle: 'Supprimer {m} ?', delBody: 'Ses {r} signalements, {a} avis et {s} scans QR seront aussi supprimés, et son QR code ne marchera plus.', delDone: 'Machine supprimée.',
    qrPickAll: 'Toutes', qrPickNone: 'Aucune', qrN: '{n} étiquettes', qrN1: '{n} étiquette', qrP: '{n} pages', qrP1: '{n} page', qrNone: 'Choisissez au moins une machine à imprimer.', printOne: 'Imprimer son étiquette',
    printFail: 'Utilisez Ctrl+P (Cmd+P sur Mac) pour imprimer.',
    justNow: 'à l’instant', none: 'aucune', loading: 'Chargement…', loadErr: 'Impossible de charger les données.', loadSlow: 'C’est plus long que d’habitude. Vérifiez la connexion, puis réessayez.',
    retry: 'Réessayer', netErr: 'Envoi impossible. Vérifiez la connexion et réessayez.', notAllowed: 'Action refusée : reconnectez-vous en tant que staff.',
    newReport: 'Nouveau signalement', newSug: 'Nouvelle idée',
    demoNote: 'Mode démo : les données restent dans ce navigateur. Astuce : ouvrez la fiche d’une machine dans un autre onglet et envoyez un signalement, il apparaît ici en direct. Pour partager les données entre les téléphones et ce tableau, connectez Supabase (voir README).',
    resetDemo: 'Réinitialiser les données démo', resetConfirm: 'Cliquez encore pour confirmer', resetDone: 'Données démo réinitialisées.',
    dayShort: 'j', hourShort: 'h', pageHome: 'Idées', pageAdmin: 'Tableau de bord', pageQr: 'Étiquettes QR',
  },
};
const STICKER = { fr: 'Un souci ? Scannez pour le signaler.', en: 'Problem? Scan to report it.' };
let lang = LS.get('rs-lang');
if (lang !== 'fr' && lang !== 'en') lang = /^fr\b/i.test(navigator.language || '') ? 'fr' : 'en';
const t = (k, v) => { let s = I18N[lang][k] ?? I18N.en[k] ?? k; if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (v[x] ?? m)); return s; };
const T = (k, v) => esc(t(k, v));
const LOC = () => (lang === 'fr' ? 'fr-CH' : 'en-GB');
const num = (n, d = 0) => new Intl.NumberFormat(LOC(), { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
const chf = (n) => 'CHF ' + num(+n || 0);
const dShort = (d) => new Intl.DateTimeFormat(LOC(), { day: 'numeric', month: 'short' }).format(d);
function ago(iso) {
  const s = (Date.now() - ms(iso)) / 1000;
  if (s < 60) return t('justNow');
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto', style: 'short' });
  if (s < 3600) return rtf.format(-Math.round(s / 60), 'minute');
  if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
  if (s < 86400 * 60) return rtf.format(-Math.round(s / 86400), 'day');
  return new Intl.DateTimeFormat(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}
const dur = (h) => (h < 24 ? num(h, h < 10 ? 1 : 0) + ' ' + t('hourShort') : num(h / 24, 1) + ' ' + t('dayShort'));
const gymName = () => CFG.GYM_NAME || t('gymDefault');

/* ---------- icons ---------- */
const ic = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  plus: ic('<path d="M12 5v14M5 12h14"/>'), up: ic('<path d="M6 15l6-6 6 6"/>'), down: ic('<path d="M6 9l6 6 6-6"/>'),
  check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  wrench: ic('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
  thumbUp: ic('<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>'),
  thumbDown: ic('<path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/>'),
  power: ic('<path d="M18.36 6.64a9 9 0 1 1-12.73 0M12 2v10"/>'), nut: ic('<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><circle cx="12" cy="12" r="3"/>'),
  drop: ic('<path d="M12 2.7l5.66 5.66a8 8 0 1 1-11.31 0z"/>'), dots: ic('<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'),
  bulb: ic('<path d="M9 18h6M10 21.5h4M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.6V17h6v-1.1c0-.6.3-1.2.8-1.6A6.5 6.5 0 0 0 12 2.5z"/>'),
  qr: ic('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18v2h2M18 18h2v2"/>'),
  print: ic('<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>'),
  copy: ic('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  back: ic('<path d="M19 12H5M12 19l-7-7 7-7"/>'), book: ic('<path d="M4 19.5V5a2 2 0 0 1 2-2h14v15H6.5A2.5 2.5 0 0 0 4 20.5 2.5 2.5 0 0 0 6.5 23H20"/><path d="M8 7h8M8 11h6"/>'),
  trash: ic('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>'),
  play: ic('<circle cx="12" cy="12" r="9.5"/><path d="M10 8.5v7l5.5-3.5z"/>'), clock: ic('<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2.2"/>'),
  shield: ic('<path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M12 8v5M12 16.5v.01"/>'),
  lock: ic('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
  users: ic('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>'),
  bolt: ic('<path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12z"/>'), area: ic('<path d="M3 3h18v18H3zM3 10h8v11M11 10V3"/>'),
  rotate: ic('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'), alert: ic('<path d="M12 3.5l9 16.5H3z"/><path d="M12 10v4.5M12 17.2v.01"/>'), layers: ic('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'), ext: ic('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>'),
  out: ic('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'), alert: ic('<path d="M12 3.5L2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>'),
};
const TYPE_IC = { broken: I.power, part: I.nut, dirty: I.drop, other: I.dots };
const LOGO = '<svg class="logo" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect class="bg" width="32" height="32" rx="8"/><g fill="none" stroke="#fff" stroke-width="2.2"><rect x="7" y="7" width="8" height="8" rx="1.5"/><rect x="18" y="18" width="7" height="7" rx="1.5"/></g><g fill="#fff"><rect x="18" y="7" width="7" height="3" rx="1"/><rect x="18" y="12" width="3.5" height="3" rx="1"/><rect x="7" y="18" width="3" height="7" rx="1"/><rect x="12" y="18" width="3" height="3.5" rx="1"/></g></svg>';

/* ---------- data ---------- */
const D = { rooms: [], machines: [], reports: [], suggestions: [], sugScore: {}, myVote: {}, mScore: {}, myRating: {}, scans30: {}, recentRatings: [], waits30: {}, waitHours: Array(24).fill(0), waitsMissing: false, value12: null };
const ui = { boot: true, bootErr: '', homeTab: 'top', reportOpen: false, reportType: null, sent: null, suggestOpen: false, sugKind: 'equipment',
  repFilter: 'todo', repQuery: '', modal: null, formErr: '', loginErr: '', busy: false, resetArm: false, openSuggestOnHome: false, sugEdit: null, sugEditStatus: null, howOpen: false, planRoom: null, planMode: 'machines', planSel: null, planResetArm: false, dragging: false, qrSel: null };
const L = (o) => (o && typeof o === 'object' ? o[lang] : o || null);

/* Demo mode: the same tables as the database, kept in localStorage */
function seedDemo() {
  const now = Date.now(), r = SAMPLE.rng(7), iso = (min) => new Date(now - min * 60000).toISOString();
  const st = { v: 1, seed: uid(), lang, touched: false, rooms: [], machines: [], reports: [], suggestions: [], votes: [], ratings: [], scans: [], waits: seedWaits() };
  st.rooms = SAMPLE.rooms.map((x) => ({ ...x, name: L(x.name), notes: L(x.notes) }));
  for (const [id, name, category, room_id, likes, dislikes, scans] of SAMPLE.machines) {
    st.machines.push({ id, name: L(name), category, room_id });
    for (let i = 0; i < likes + dislikes; i++) st.ratings.push({ machine_id: id, device_id: `seed-${id}-${i}`, value: i < likes ? 1 : -1, created_at: iso(r() * 90 * 1440) });
    for (let i = 0; i < scans; i++) st.scans.push({ machine_id: id, created_at: iso(r() * 30 * 1440) });
  }
  for (const [machine_id, type, status, min, msg, note] of SAMPLE.openReports) {
    st.reports.push({ id: uid(), machine_id, type, message: L(msg), status, cost_chf: null, staff_note: L(note), device_id: 'seed', created_at: iso(min), resolved_at: null });
  }
  for (const [machine_id, type, days, fixH, cost, msg] of SAMPLE.fixedReports.concat(SAMPLE.quickFixes())) {
    const created = days * 1440;
    st.reports.push({ id: uid(), machine_id, type, message: L(msg), status: 'resolved', cost_chf: cost, staff_note: null, device_id: 'seed', created_at: iso(created), resolved_at: iso(Math.max(1, created - fixH * 60)) });
  }
  SAMPLE.suggestions.forEach(([kind, title, details, up, down, status, reply, days, priv], i) => {
    const id = SAMPLE.sugId(i), age = days * 1440;
    st.suggestions.push({ id, title: L(title), details: L(details), kind, status, published: !priv, reply: L(reply), device_id: 'seed', created_at: iso(age), answered_at: reply ? iso(age * 0.4) : null });
    for (let k = 0; k < up + down; k++) st.votes.push({ suggestion_id: id, device_id: `seed-${i}-${k}`, value: k < up ? 1 : -1, created_at: iso(r() * age) });
  });
  return st;
}
// "I had to wait" sample taps, placed on real clock hours (before work, lunch, after work)
function seedWaits() {
  const mid = new Date(); mid.setHours(0, 0, 0, 0);
  return SAMPLE.sampleWaits().map(([machine_id, d, h, m], i) => {
    const t = new Date(mid); t.setDate(t.getDate() - d); t.setHours(h, m, 0, 0);
    return { machine_id, device_id: `seed-w-${i}`, created_at: t.toISOString() };
  });
}
// Supabase/PostgREST answer when a table or view doesn't exist yet
const tableMissing = (e) => /PGRST205|42P01|does not exist|schema cache/i.test(`${(e && e.code) || ''} ${(e && e.message) || ''}`);
function waitStats(rows) { // rows: [{ machine_id, hour, n }] for the last 30 days
  D.waits30 = {}; D.waitHours = Array(24).fill(0);
  for (const x of rows) { D.waits30[x.machine_id] = (D.waits30[x.machine_id] || 0) + x.n; D.waitHours[x.hour] += x.n; }
}
function derive(st) {
  D.rooms = [...st.rooms].sort((a, b) => String(a.name).localeCompare(String(b.name))); D.machines = st.machines; D.suggestions = st.suggestions;
  D.reports = [...st.reports].sort((a, b) => ms(b.created_at) - ms(a.created_at));
  D.sugScore = {}; D.myVote = {}; D.mScore = {}; D.myRating = {}; D.scans30 = {};
  for (const v of st.votes) { const s = D.sugScore[v.suggestion_id] || (D.sugScore[v.suggestion_id] = { up: 0, down: 0 }); v.value > 0 ? s.up++ : s.down++; if (v.device_id === DEVICE) D.myVote[v.suggestion_id] = v.value; }
  for (const v of st.ratings) { const s = D.mScore[v.machine_id] || (D.mScore[v.machine_id] = { likes: 0, dislikes: 0 }); v.value > 0 ? s.likes++ : s.dislikes++; if (v.device_id === DEVICE) D.myRating[v.machine_id] = v.value; }
  const cut = Date.now() - 30 * DAY;
  for (const s of st.scans) if (ms(s.created_at) >= cut) D.scans30[s.machine_id] = (D.scans30[s.machine_id] || 0) + 1;
  const wr = {};
  for (const w of st.waits || []) if (ms(w.created_at) >= cut) { const h = new Date(w.created_at).getHours(), k = w.machine_id + '|' + h; (wr[k] || (wr[k] = { machine_id: w.machine_id, hour: h, n: 0 })).n++; }
  waitStats(Object.values(wr));
  const y = Date.now() - 365 * DAY; D.value12 = {}; D.waitsMissing = false;
  const v12 = (id) => D.value12[id] || (D.value12[id] = { likes: 0, dislikes: 0, waits: 0 });
  for (const r of st.ratings) if (!r.created_at || ms(r.created_at) >= y) r.value > 0 ? v12(r.machine_id).likes++ : v12(r.machine_id).dislikes++;
  for (const w of st.waits || []) if (ms(w.created_at) >= y) v12(w.machine_id).waits++;
  D.recentRatings = [...st.ratings].sort((a, b) => ms(b.created_at) - ms(a.created_at)).slice(0, 15);
  D.layout = { ...(st.layout || {}) };
  D.planned = [...(st.planned || [])];
}
const Demo = {
  KEY: 'rs-demo-v1', st: null, admin: false, state: 'demo',
  async init() {
    this.load();
    this.admin = SS.get('rs-admin') === '1';
    window.addEventListener('storage', (e) => {
      if (e.key !== this.KEY) return;
      const seed = this.st && this.st.seed;
      this.load();
      if (this.st.seed !== seed) { seen.reports = null; seen.sugs = null; }
      afterData(); render();
    });
  },
  load() {
    let st = null;
    try { st = JSON.parse(LS.get(this.KEY) || 'null'); } catch (e) { st = null; }
    if (!st || st.v !== 1) { st = seedDemo(); this.st = st; this.save(); } else this.st = st;
    if (!this.st.waits) { this.st.waits = seedWaits(); this.save(); } // demo saved before the wait button existed
    derive(this.st);
  },
  save() { LS.set(this.KEY, JSON.stringify(this.st)); },
  commit() { this.st.touched = true; this.save(); derive(this.st); },
  async refresh() { derive(this.st); return true; },
  async addReport(r) { this.st.reports.push({ id: uid(), ...r, status: 'open', cost_chf: null, staff_note: null, device_id: DEVICE, created_at: nowIso(), resolved_at: null }); this.commit(); },
  setMine(list, key, id, v) {
    const i = list.findIndex((x) => x[key] === id && x.device_id === DEVICE);
    if (i >= 0) list.splice(i, 1);
    if (v) list.push({ [key]: id, device_id: DEVICE, value: v, created_at: nowIso() });
    this.commit();
  },
  async setVote(id, v) { this.setMine(this.st.votes, 'suggestion_id', id, v); },
  async setRating(id, v) { this.setMine(this.st.ratings, 'machine_id', id, v); },
  async addSuggestion(s) {
    const id = uid();
    // A member's idea stays private (published: false) until staff put it to a vote; staff ideas go straight on the board.
    this.st.suggestions.push({ id, ...s, published: !!s.published, status: 'open', reply: null, device_id: DEVICE, created_at: nowIso(), answered_at: null });
    this.commit(); return id;
  },
  async addWait(id) {
    const recent = this.st.waits.some((w) => w.machine_id === id && w.device_id === DEVICE && Date.now() - ms(w.created_at) < HOUR);
    if (recent) return; // one per phone per machine per hour, like the database rule
    this.st.waits.push({ machine_id: id, device_id: DEVICE, created_at: nowIso() }); this.commit();
  },
  async logScan(id) { this.st.scans.push({ machine_id: id, created_at: nowIso() }); this.save(); derive(this.st); },
  async login({ pin }) { if (String(pin).trim() !== String(CFG.DEMO_PIN)) throw new Error(t('wrongPin')); SS.set('rs-admin', '1'); this.admin = true; },
  async logout() { SS.del('rs-admin'); this.admin = false; },
  patch(list, id, p) { const x = list.find((r) => r.id === id); if (!x) throw new Error(t('notAllowed')); Object.assign(x, p); this.commit(); },
  async updateReport(id, p) { this.patch(this.st.reports, id, p); },
  async updateSuggestion(id, p) { this.patch(this.st.suggestions, id, p); },
  async updateRoom(id, p) { this.patch(this.st.rooms, id, p); },
  async addMachine(m) { if (this.st.machines.some((x) => x.id === m.id)) throw new Error(t('codeTaken')); this.st.machines.push(m); this.commit(); },
  async moveMachines(list) { const l = this.st.layout || (this.st.layout = {}); for (const p of list) l[p.id] = { x: p.x, y: p.y, r: p.r }; this.commit(); },
  async deleteMachine(id) {
    const st = this.st, keep = (x) => x.machine_id !== id;
    st.machines = st.machines.filter((m) => m.id !== id); st.reports = st.reports.filter(keep); st.ratings = st.ratings.filter(keep); st.scans = st.scans.filter(keep); st.waits = (st.waits || []).filter(keep);
    if (st.layout) delete st.layout[id];
    this.commit();
  },
  async resetLayout(ids) { const l = this.st.layout || {}; for (const id of ids) delete l[id]; this.st.layout = l; this.commit(); },
  async addPlanned(p) { (this.st.planned || (this.st.planned = [])).push({ ...p, created_at: nowIso() }); this.commit(); },
  async movePlanned(list) { for (const n of list) { const p = (this.st.planned || []).find((x) => x.id === n.id); if (p) Object.assign(p, { x: n.x, y: n.y, rot: n.r }); } this.commit(); },
  async deletePlanned(id) { this.st.planned = (this.st.planned || []).filter((x) => x.id !== id); this.commit(); },
  async reset() { this.st = seedDemo(); this.save(); derive(this.st); seen.reports = null; seen.sugs = null; },
};

/* Live mode: Supabase (database + realtime + staff login) */
let lastSync = 0;
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); });
}
const Live = {
  sb: null, admin: false, email: '', state: 'connecting', started: false, sig: '',
  async init() {
    if (!this.sb) {
      if (!window.supabase) await loadScript('vendor/supabase.js');
      this.sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'rs-auth' } });
    }
    await this.checkAdmin();
    await this.refresh();
    if (!this.started) { this.started = true; this.subscribe(); startPolling(); }
  },
  async q(p) { const { data, error } = await p; if (error) throw new Error(error.message || 'Request failed'); return data; },
  async refresh() {
    const sb = this.sb;
    const staffOnly = (table, cols) => (this.admin ? this.sb.from(table).select(cols).then((r) => (r.error ? [] : r.data || []), () => []) : Promise.resolve([]));
    // Like staffOnly, but also says whether the table is missing (supabase/add_waits.sql not run yet)
    const probe = (table, cols) => (this.admin ? this.sb.from(table).select(cols).then((r) => (r.error ? { rows: [], missing: tableMissing(r.error) } : { rows: r.data || [], missing: false }), () => ({ rows: [], missing: false })) : Promise.resolve({ rows: [], missing: false }));
    const [rooms, machines, reports, suggestions, ss, msc, sc, myV, myR, recent, lay, plan, ws, mv] = await Promise.all([
      this.q(sb.from('rooms').select('*').order('name')),
      this.q(sb.from('machines').select('*').order('id')),
      this.q(sb.from('reports').select('*').order('created_at', { ascending: false }).limit(1000)),
      this.q(sb.from('suggestions').select('*').order('created_at', { ascending: false }).limit(500)),
      this.q(sb.from('suggestion_scores').select('*')),
      this.q(sb.from('machine_scores').select('*')),
      this.q(sb.from('scan_counts').select('*')),
      this.q(sb.from('votes').select('suggestion_id,value').eq('device_id', DEVICE)),
      this.q(sb.from('ratings').select('machine_id,value').eq('device_id', DEVICE)),
      this.q(sb.from('ratings').select('machine_id,value,created_at').order('created_at', { ascending: false }).limit(15)),
      staffOnly('machine_layout', 'machine_id,x,y,rot'),
      staffOnly('planned_machines', 'id,room_id,kind,name,x,y,rot,created_at'),
      probe('wait_stats', 'machine_id,hour,n'), // missing until supabase/add_waits.sql has been run
      probe('machine_value_12m', 'machine_id,likes,dislikes,waits'),
    ]);
    lastSync = Date.now();
    const sig = JSON.stringify([rooms, machines, reports, suggestions, ss, msc, sc, myV, myR, recent, lay, plan, ws, mv]);
    if (sig === this.sig) return false;
    this.sig = sig;
    waitStats(ws.rows.map((x) => ({ machine_id: x.machine_id, hour: +x.hour || 0, n: +x.n || 0 })));
    D.waitsMissing = ws.missing;
    D.value12 = mv.missing || !this.admin ? null : Object.fromEntries(mv.rows.map((x) => [x.machine_id, { likes: +x.likes || 0, dislikes: +x.dislikes || 0, waits: +x.waits || 0 }]));
    Object.assign(D, { rooms, machines, reports, suggestions, recentRatings: recent,
      sugScore: Object.fromEntries(ss.map((x) => [x.suggestion_id, { up: +x.up || 0, down: +x.down || 0 }])),
      mScore: Object.fromEntries(msc.map((x) => [x.machine_id, { likes: +x.likes || 0, dislikes: +x.dislikes || 0 }])),
      scans30: Object.fromEntries(sc.map((x) => [x.machine_id, +x.scans_30d || 0])),
      myVote: Object.fromEntries(myV.map((x) => [x.suggestion_id, x.value])),
      myRating: Object.fromEntries(myR.map((x) => [x.machine_id, x.value])),
      layout: Object.fromEntries(lay.map((x) => [x.machine_id, { x: +x.x, y: +x.y, r: +x.rot || 0 }])),
      planned: plan.map((x) => ({ ...x, x: +x.x, y: +x.y, rot: +x.rot || 0 })).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))) });
    return true;
  },
  subscribe() {
    try {
      const ch = this.sb.channel('rackscan-live');
      for (const table of ['reports', 'suggestions', 'votes', 'ratings', 'scans', 'machines', 'rooms']) ch.on('postgres_changes', { event: '*', schema: 'public', table }, () => scheduleRefresh());
      ch.subscribe((status) => {
        if (status === 'SUBSCRIBED') this.state = 'live';
        else if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(status)) this.state = 'poll';
        paintLive();
      });
      setTimeout(() => { if (this.state === 'connecting') { this.state = 'poll'; paintLive(); } }, 12000);
    } catch (e) { this.state = 'poll'; }
  },
  async checkAdmin() {
    const { data } = await this.sb.auth.getSession();
    const session = data && data.session;
    if (!session) { this.admin = false; return false; }
    this.email = (session.user && session.user.email) || '';
    const res = await this.sb.rpc('is_admin');
    this.admin = !res.error && res.data === true;
    return this.admin;
  },
  async login({ email, password }) {
    const { error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    if (!(await this.checkAdmin())) { await this.sb.auth.signOut(); throw new Error(t('notAdmin', { email })); }
  },
  async logout() { try { await this.sb.auth.signOut(); } catch (e) { /* already out */ } this.admin = false; },
  async addReport(r) { await this.q(this.sb.from('reports').insert({ ...r, device_id: DEVICE })); },
  async setMine(table, key, id, v) {
    if (v) await this.q(this.sb.from(table).upsert({ [key]: id, device_id: DEVICE, value: v }, { onConflict: key + ',device_id' }));
    else await this.q(this.sb.from(table).delete().eq(key, id).eq('device_id', DEVICE));
  },
  setVote(id, v) { return this.setMine('votes', 'suggestion_id', id, v); },
  setRating(id, v) { return this.setMine('ratings', 'machine_id', id, v); },
  async addSuggestion(s) { const id = uid(); await this.q(this.sb.from('suggestions').insert({ id, ...s, device_id: DEVICE })); return id; },
  async logScan(id) { await this.q(this.sb.from('scans').insert({ machine_id: id })); },
  async addWait(id) {
    const { error } = await this.sb.from('waits').insert({ machine_id: id, device_id: DEVICE });
    // "already" = this phone tapped in the last hour. A missing table (SQL not run yet) is ignored too:
    // the member still sees "Noted", and the dashboard shows staff a reminder to run supabase/add_waits.sql.
    if (error && !/already/i.test(error.message || '') && !tableMissing(error)) throw new Error(error.message);
  },
  async upd(table, id, p) { const d = await this.q(this.sb.from(table).update(p).eq('id', id).select('id')); if (!d || !d.length) throw new Error(t('notAllowed')); },
  updateReport(id, p) { return this.upd('reports', id, p); },
  updateSuggestion(id, p) { return this.upd('suggestions', id, p); },
  updateRoom(id, p) { return this.upd('rooms', id, p); },
  async addMachine(m) { await this.q(this.sb.from('machines').insert(m)); },
  async deleteMachine(id) { const d = await this.q(this.sb.from('machines').delete().eq('id', id).select('id')); if (!d || !d.length) throw new Error(t('notAllowed')); },
  async addPlanned(p) { await this.q(this.sb.from('planned_machines').insert(p)); },
  async movePlanned(list) { for (const n of list) await this.q(this.sb.from('planned_machines').update({ x: n.x, y: n.y, rot: n.r }).eq('id', n.id)); },
  async deletePlanned(id) { await this.q(this.sb.from('planned_machines').delete().eq('id', id)); },
  async moveMachines(list) { await this.q(this.sb.from('machine_layout').upsert(list.map((p) => ({ machine_id: p.id, x: p.x, y: p.y, rot: p.r, updated_at: nowIso() })), { onConflict: 'machine_id' })); },
  async resetLayout(ids) { if (ids.length) await this.q(this.sb.from('machine_layout').delete().in('machine_id', ids)); },
  async reset() { /* demo only */ },
};
const api = LIVE ? Live : Demo;

let pollTimer = null, rtTimer = null;
function startPolling() {
  clearInterval(pollTimer);
  pollTimer = setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    const age = Date.now() - lastSync;
    if (Live.state === 'live' ? age > 60000 : age > 14000) softRefresh();
  }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lastSync > 5000) softRefresh(); });
}
function scheduleRefresh() { clearTimeout(rtTimer); rtTimer = setTimeout(() => softRefresh(), 300); }
async function softRefresh(force) {
  let changed = false;
  try { changed = await api.refresh(); } catch (e) { return; }
  if (changed || force) { afterData(); render(); }
}

/* new reports / ideas arriving while staff watch the dashboard */
const seen = { reports: null, sugs: null };
function afterData() {
  const watching = route().view === 'admin' && api.admin;
  if (seen.reports && watching) {
    let n = 0;
    for (const r of D.reports) if (!seen.reports.has(r.id) && n++ < 3) toast(`<b>${T('newReport')}</b> · ${esc(mName(r.machine_id))} · ${T('type_' + r.type)}`);
    for (const s of D.suggestions) if (!seen.sugs.has(s.id) && n++ < 3) toast(`<b>${T('newSug')}</b> · ${esc(s.title)}`);
  }
  seen.reports = new Set(D.reports.map((r) => r.id));
  seen.sugs = new Set(D.suggestions.map((s) => s.id));
}

/* ---------- derived numbers ---------- */
const machineById = (id) => D.machines.find((m) => m.id === id);
const roomById = (id) => D.rooms.find((r) => r.id === id);
const mName = (id) => { const m = machineById(id); return m ? m.name : String(id).toUpperCase(); };
const openReps = (id) => D.reports.filter((r) => r.status !== 'resolved' && (!id || r.machine_id === id));
function machineState(id) { const o = openReps(id); return !o.length ? 'ok' : o.some((r) => r.type === 'broken') ? 'down' : 'issue'; }
const score = (id) => { const s = D.sugScore[id] || { up: 0, down: 0 }; return s.up - s.down; };
// Machine codes: "BP 02" -> "bp-02"; from a name: "Bench Press 2" -> "bp-02", "Rameur" -> "ram-01" (next free number)
const slugCode = (s) => norm(s).trim().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
function suggestCode(name) {
  const words = norm(name).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  const alpha = words.filter((w) => /^[a-z]/.test(w) && w.length > 1), nums = words.filter((w) => /^\d+$/.test(w));
  const prefix = (alpha.length >= 2 ? alpha.slice(0, 3).map((w) => w[0]).join('') : (alpha[0] || 'mach').slice(0, 3)) || 'm';
  let n = nums.length ? Math.min(parseInt(nums[nums.length - 1], 10), 9999) || 1 : 1;
  const code = (k) => `${prefix}-${String(k).padStart(2, '0')}`;
  for (let guard = 0; machineById(code(n)) && guard < 999; guard++) n++;
  return code(n);
}
function stats() {
  const now = Date.now(), open = openReps();
  const oldest = open.reduce((a, r) => (!a || ms(r.created_at) < ms(a) ? r.created_at : a), null);
  const downIds = [...new Set(open.filter((r) => r.type === 'broken').map((r) => r.machine_id))];
  const res = D.reports.filter((r) => r.status === 'resolved' && r.resolved_at);
  const res90 = res.filter((r) => now - ms(r.resolved_at) <= 90 * DAY);
  const avgFix = res90.length ? res90.reduce((a, r) => a + Math.max(0, ms(r.resolved_at) - ms(r.created_at)) / HOUR, 0) / res90.length : null;
  const res12 = res.filter((r) => now - ms(r.resolved_at) <= 365 * DAY);
  const cost12 = res12.reduce((a, r) => a + (+r.cost_chf || 0), 0);
  const byM = {};
  for (const r of res12) { const o = byM[r.machine_id] || (byM[r.machine_id] = { cost: 0, n: 0 }); o.cost += +r.cost_chf || 0; o.n++; }
  const costRank = Object.entries(byM).filter(([, o]) => o.cost > 0).sort((a, b) => b[1].cost - a[1].cost);
  let likes = 0, dislikes = 0;
  for (const k in D.mScore) { likes += D.mScore[k].likes; dislikes += D.mScore[k].dislikes; }
  const sugOpen = D.suggestions.filter((s) => s.status === 'open');
  const sugVotes = sugOpen.reduce((a, s) => { const x = D.sugScore[s.id] || { up: 0, down: 0 }; return a + x.up + x.down; }, 0);
  return { open, oldest, downIds, avgFix, cost12, fixes12: res12.length, byM, costRank, likes, dislikes,
    sat: likes + dislikes ? Math.round((100 * likes) / (likes + dislikes)) : null, sugOpen, sugVotes };
}

/* ---------- Floor plan: where machines stand, and where they could stand ---------- */
// Footprint per machine type in metres (along the wall, depth), and the types that need their own 16 A circuit.
const FOOT = { legpress: [2.3, 1.6], hacksquat: [2, 1.5], legext: [1.5, 1.2], legcurl: [1.6, 1.2], rack: [2.2, 1.5], smith: [2.2, 1.5], bench: [2.2, 1.6],
  pulldown: [1.5, 1.3], cable: [3.6, 1.1], pecdeck: [1.5, 1.4], treadmill: [2.1, 0.9], elliptical: [2, 0.8], airbike: [1.3, 0.7], rower: [2.4, 0.6],
  rig: [3.6, 1.4], skierg: [1, 1.4], kettlebell: [1.6, 0.5] };
const POWERED = new Set(['treadmill']);
// Types you can add from the plan: French name, English name, category, code prefix (a 4th treadmill becomes TM-04).
const KINDS = { legpress: ['Presse à cuisses', 'Leg press', 'strength', 'lp'], hacksquat: ['Hack squat', 'Hack squat', 'strength', 'hs'], legext: ['Leg extension', 'Leg extension', 'strength', 'le'],
  legcurl: ['Leg curl', 'Leg curl', 'strength', 'lc'], pulldown: ['Tirage vertical', 'Lat pulldown', 'strength', 'lpd'], pecdeck: ['Pec deck', 'Pec deck', 'strength', 'pd'],
  cable: ['Poulie vis-à-vis', 'Cable crossover', 'strength', 'cc'], smith: ['Smith machine', 'Smith machine', 'strength', 'sm'], rack: ['Rack à squat', 'Squat rack', 'free', 'sr'],
  bench: ['Banc de développé couché', 'Bench press', 'free', 'bp'], rig: ['Cage de traction', 'Pull-up rig', 'free', 'rig'], kettlebell: ['Rack à kettlebells', 'Kettlebell rack', 'free', 'kb'],
  treadmill: ['Tapis de course', 'Treadmill', 'cardio', 'tm'], elliptical: ['Vélo elliptique', 'Elliptical', 'cardio', 'el'], airbike: ['Air bike', 'Air bike', 'cardio', 'ab'],
  rower: ['Rameur', 'Rower', 'cardio', 'ro'], skierg: ['Ski erg', 'Ski erg', 'cardio', 'ski'] };
const kindName = (k) => (KINDS[k] ? KINDS[k][lang === 'fr' ? 0 : 1] : k);
function nextOfKind(k) {
  const pre = KINDS[k] ? KINDS[k][3] : 'm', code = (n) => `${pre}-${String(n).padStart(2, '0')}`;
  let n = 1;
  while (machineById(code(n)) && n < 999) n++;
  return { id: code(n), name: `${kindName(k)} ${n}` };
}
const PS = 40, PAD = 1; // SVG units per metre, margin around the room in metres
const r1 = (n) => Math.round(n * 10) / 10;
function planGeo(room) {
  const p = SAMPLE.plans && SAMPLE.plans[room.id];
  if (p) return { w: p.w, l: p.l, door: p.door, glass: p.glass || '', zones: (p.zones || []).map(([x, y, w, d, n]) => ({ x, y, w, d, name: L(n) })) };
  const a = Math.max(20, +room.area_m2 || 80), w = r1(Math.sqrt(a * 1.5));
  return { w, l: r1(a / w), door: 1, glass: '', zones: [] };
}
const placeAt = (it, x, y, r) => { it.r = r === 90 ? 90 : 0; it.w = it.r ? it.fd : it.fw; it.d = it.r ? it.fw : it.fd; it.x = x; it.y = y; return it; };
const hit = (a, b, gap = 0) => a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.d + gap && a.y + a.d + gap > b.y;
const clampIn = (geo, it) => { it.x = r1(Math.min(Math.max(0, it.x), geo.w - it.w)); it.y = r1(Math.min(Math.max(0, it.y), geo.l - it.d)); return it; };
// First spot (scanning from the top left) where a machine keeps `gap` metres from everything in `blocks`; null if there is none.
function findSpot(geo, blocks, it, gap = 0.5, rots = [0]) {
  for (const r of rots) {
    const o = placeAt({ ...it }, 0, 0, r);
    for (let y = 0.6; y + o.d <= geo.l - 0.4; y += 0.5) for (let x = 0.6; x + o.w <= geo.w - 0.4; x += 0.5) {
      if (!blocks.some((b) => hit({ x, y, w: o.w, d: o.d }, b, gap))) return { x, y, r };
    }
  }
  return null;
}
const freeSpot = (geo, items, it) => findSpot(geo, [...items, ...geo.zones], it) || { x: 0.6, y: 0.6, r: 0 };
const doorRect = (geo) => (geo.door == null ? null : { x: geo.door, y: geo.l - 1.1, w: 1.1, d: 1.1 });
// Where a planned machine could go: away from machines, other projects, marked areas and the door swing, 60 cm of passage.
function projSpot(geo, items, projs, it) {
  const blocks = [...items, ...projs.filter((x) => x !== it), ...geo.zones, doorRect(geo)].filter(Boolean);
  return findSpot(geo, blocks, it, 0.6, it.r ? [90, 0] : [0, 90]);
}
// Machines of a room with their place: saved by staff, else the sample layout, else the first free spot.
function planItems(room) {
  const geo = planGeo(room), items = [], later = [];
  for (const m of D.machines.filter((x) => x.room_id === room.id)) {
    const key = SKETCH ? SKETCH.keyFor(m) : null, [fw, fd] = FOOT[key] || [1.5, 1.2];
    const it = { m, key, fw, fd, x: 0, y: 0, w: fw, d: fd, r: 0 }, s = D.layout && D.layout[m.id], dft = SAMPLE.positions && SAMPLE.positions[m.id];
    if (s) items.push(clampIn(geo, placeAt(it, +s.x, +s.y, +s.r)));
    else if (dft) items.push(clampIn(geo, placeAt(it, dft[0], dft[1], dft[2])));
    else later.push(it);
  }
  for (const it of later) { const p = freeSpot(geo, items, it); items.push(placeAt(it, p.x, p.y, 0)); }
  const projs = (D.planned || []).filter((p) => p.room_id === room.id).map((p) => {
    const [fw, fd] = FOOT[p.kind] || [1.5, 1.2];
    return clampIn(geo, placeAt({ p, proj: true, m: { id: 'p:' + p.id, name: p.name }, key: p.kind, fw, fd }, +p.x, +p.y, +p.rot));
  });
  return { geo, items, projs };
}
const ctr = (it) => [it.x + it.w / 2, it.y + it.d / 2];
const gapM = (a, b) => { const [ax, ay] = ctr(a), [bx, by] = ctr(b); return Math.hypot(ax - bx, ay - by); };
const minGap = (list) => { let d = Infinity; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) d = Math.min(d, gapM(list[i], list[j])); return d; };
// The most scanned machines of the room, how close they stand, and the best single swap that spreads them out.
function planCrowd(geo, items) {
  const sc = (it) => D.scans30[it.m.id] || 0, movable = items.filter((it) => !POWERED.has(it.key)); // treadmills stay by their 16 A sockets
  const peak = Math.max(0, ...movable.map(sc)), top = movable.filter((it) => sc(it) > 0 && sc(it) >= peak / 2).sort((a, b) => sc(b) - sc(a)).slice(0, 3);
  if (top.length < 2) return null;
  const d0 = minGap(top);
  let best = null;
  for (const a of top) for (const b of items) {
    if (top.includes(b) || POWERED.has(b.key) || Math.abs(a.w - b.w) > 0.8 || Math.abs(a.d - b.d) > 0.8) continue;
    const [ax, ay] = ctr(a), [bx, by] = ctr(b);
    const a2 = clampIn(geo, { ...a, x: bx - a.w / 2, y: by - a.d / 2 }), b2 = clampIn(geo, { ...b, x: ax - b.w / 2, y: ay - b.d / 2 });
    if (hit(a2, b2) || items.some((o) => o !== a && o !== b && (hit(a2, o) || hit(b2, o)))) continue;
    const d1 = minGap(top.map((x) => (x === a ? a2 : x)));
    if (d1 > d0 + 1 && (!best || d1 > best.d1)) best = { a, b, a2, b2, d1 };
  }
  return { top, d0, best };
}
const andList = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (lang === 'fr' ? ' et ' : ' and ') + xs[xs.length - 1]);
const pl = (n, one, many) => `${num(n)} ${(lang === 'fr' ? n <= 1 : n === 1) ? one : many}`;
function planTips(room, geo, items, projs = []) {
  const fr = lang === 'fr', k = stats(), tips = [], nm = (it) => `<b>${esc(it.m.name)}</b>`, m1 = (d) => num(d, 1) + ' m';
  const crowd = planCrowd(geo, items);
  if (crowd && crowd.d0 < 4.5) {
    const who = andList(crowd.top.map(nm)), b = crowd.best;
    tips.push([I.users, fr ? 'Les machines stars sont collées' : 'Your busiest machines stand together',
      (fr ? `${who}, parmi les plus scannées de la salle, ne sont qu’à ${m1(crowd.d0)} les unes des autres : aux heures de pointe, tout le monde attend au même endroit.`
        : `${who}, among the most scanned in this room, are only ${m1(crowd.d0)} apart: at peak times everyone queues in the same spot.`)
      + (b ? `<span class="tip-do">${fr ? `Échanger ${nm(b.a)} et ${nm(b.b)} les éloignerait à ${m1(b.d1)}.` : `Swapping ${nm(b.a)} and ${nm(b.b)} would put them ${m1(b.d1)} apart.`}</span>
        <button type="button" class="btn btn-sm btn-primary" data-act="planSwap" data-a="${esc(b.a.m.id)}" data-b="${esc(b.b.m.id)}">${I.check}${fr ? 'Appliquer l’échange' : 'Apply the swap'}</button>` : ''), 'warn']);
  }
  const worst = items.map((it) => [it, k.byM[it.m.id]]).filter(([, c]) => c && c.n > 0).sort((x, y) => y[1].n - x[1].n || y[1].cost - x[1].cost)[0];
  if (worst) tips.push([I.wrench, fr ? 'Celle qui casse le plus' : 'Breaks down most',
    fr ? `${nm(worst[0])} : ${pl(worst[1].n, 'panne', 'pannes')} en 12 mois (${esc(chf(worst[1].cost))}).` : `${nm(worst[0])}: ${pl(worst[1].n, 'breakdown', 'breakdowns')} in 12 months (${esc(chf(worst[1].cost))}).`]);
  const used = items.filter((it) => POWERED.has(it.key)).length, free = +room.power_free || 0;
  if (used || room.power_free != null) {
    const what = used ? (fr ? ['tapis de course', 'tapis de course'] : ['more treadmill', 'more treadmills']) : (fr ? ['machine électrique', 'machines électriques'] : ['powered machine', 'powered machines']);
    tips.push([I.bolt, fr ? 'Prises 16 A' : '16 A circuits',
      fr ? `${pl(used, 'machine branchée', 'machines branchées')} · ${pl(free, 'circuit libre', 'circuits libres')}. ${free ? `De quoi brancher ${pl(free, what[0], what[1])} de plus.` : `Plus de place pour ${used ? 'un tapis de course' : 'une machine électrique'}.`}`
        : `${pl(used, 'machine plugged in', 'machines plugged in')} · ${pl(free, 'free circuit', 'free circuits')}. ${free ? `Room for ${pl(free, what[0], what[1])}.` : `No room for ${used ? 'another treadmill' : 'a powered machine'}.`}`]);
  }
  const ov = [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (hit(items[i], items[j], -0.05)) ov.push([items[i], items[j]]);
  for (const [a, b] of ov.slice(0, 2)) tips.push([I.alert || I.x, fr ? 'Chevauchement' : 'Overlap', fr ? `${nm(a)} et ${nm(b)} se chevauchent sur le plan.` : `${nm(a)} and ${nm(b)} overlap on the plan.`, 'crit']);
  if (projs.length) {
    const v = projs.map((pj) => projVerdict(projChecks(room, geo, items, projs, pj))), bad = projs.filter((_, i) => v[i] === 'crit');
    tips.push([I.layers, T('projTip'), (fr ? `${pl(projs.length, 'projet', 'projets')} sur ce plan : ${andList(projs.map((x) => `<b>${esc(x.m.name)}</b>`))}.` : `${pl(projs.length, 'planned machine', 'planned machines')} on this plan: ${andList(projs.map((x) => `<b>${esc(x.m.name)}</b>`))}.`)
      + (bad.length ? ` ${fr ? `${bad.length > 1 ? 'Ne rentrent pas' : 'Ne rentre pas'} tel quel : ${andList(bad.map((x) => `<b>${esc(x.m.name)}</b>`))}.` : `Not fitting as placed: ${andList(bad.map((x) => `<b>${esc(x.m.name)}</b>`))}.`}` : ` ${fr ? 'Tous rentrent.' : 'They all fit.'}`), bad.length ? 'crit' : '']);
  }
  const foot = items.reduce((a, it) => a + it.w * it.d, 0);
  tips.push([I.area, fr ? 'Surface' : 'Floor space', fr ? `Machines : ${num(foot)} m² sur ${num(+room.area_m2 || geo.w * geo.l)} m². Surface libre déclarée : ${num(+room.free_m2 || 0)} m².`
    : `Machines: ${num(foot)} m² of ${num(+room.area_m2 || geo.w * geo.l)} m². Declared free space: ${num(+room.free_m2 || 0)} m².`]);
  return tips;
}
const edgeGap = (a, b) => Math.hypot(Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w)), Math.max(0, b.y - (a.y + a.d), a.y - (b.y + b.d)));
// Would this planned machine work where it stands? Overlaps, the door, walking space, 16 A circuits, declared free floor space.
function projChecks(room, geo, items, projs, pj) {
  const fr = lang === 'fr', out = [], others = [...items, ...projs.filter((x) => x !== pj)], nm = (it) => `<b>${esc(it.m.name)}</b>`;
  const over = others.filter((o) => hit(pj, o, -0.05)), door = doorRect(geo), zones = geo.zones.filter((z) => hit(pj, z, -0.05));
  if (over.length) out.push(['crit', fr ? `Chevauche ${andList(over.slice(0, 3).map(nm))}.` : `Overlaps ${andList(over.slice(0, 3).map(nm))}.`, 1]);
  if (door && hit(pj, door, -0.05)) out.push(['crit', fr ? 'Bloque l’ouverture de la porte.' : 'Blocks the door from opening.', 1]);
  if (!over.length) {
    const near = others.map((o) => [o, edgeGap(pj, o)]).filter(([, g]) => g < 0.6).sort((a, b) => a[1] - b[1])[0], cm = (g) => `${Math.round(g * 100)} cm`;
    out.push(near ? ['warn', fr ? `Seulement ${cm(near[1])} avec ${nm(near[0])} : comptez 60 cm pour passer.` : `Only ${cm(near[1])} from ${nm(near[0])}: allow 60 cm to walk past.`, 1]
      : ['ok', fr ? 'Au moins 60 cm de passage tout autour.' : 'At least 60 cm of walking space all around.']);
  }
  if (zones.length) { const zs = andList(zones.map((z) => `<b>${esc(z.name)}</b>`)); out.push(['warn', fr ? `Empiète sur la zone ${zs}.` : `Cuts into the ${zs} area.`, 1]); }
  if (POWERED.has(pj.key)) {
    const free = room.power_free == null || room.power_free === '' ? null : +room.power_free, rank = projs.filter((x) => POWERED.has(x.key)).indexOf(pj) + 1;
    if (free == null) out.push(['warn', fr ? 'Il lui faut une prise 16 A : indiquez les circuits libres de la salle.' : 'It needs a 16 A circuit: enter the room’s free circuits.']);
    else if (rank > free) out.push(['crit', !free ? (fr ? 'Il lui faut une prise 16 A et la salle n’en a plus de libre : il faudra l’électricien.' : 'It needs a 16 A circuit and the room has none free: you would need an electrician.')
      : free === 1 ? (fr ? 'Il lui faut une prise 16 A, et le seul circuit libre est déjà pris par un autre projet.' : 'It needs a 16 A circuit, and the only free one is already taken by another project.')
        : (fr ? `Il lui faut une prise 16 A, et les ${free} circuits libres sont déjà pris par d’autres projets.` : `It needs a 16 A circuit, and all ${free} free circuits are taken by other projects.`)]);
    else out.push(['ok', fr ? `Prise 16 A : ${pl(free, 'circuit libre', 'circuits libres')} dans la salle, c’est bon.` : `16 A circuit: ${pl(free, 'free circuit', 'free circuits')} in the room, fine.`]);
  }
  const free = room.free_m2 == null || room.free_m2 === '' ? null : +room.free_m2, mine = pj.w * pj.d, all = projs.reduce((a, x) => a + x.w * x.d, 0);
  if (free != null) {
    const ok = all <= free, many = projs.length > 1;
    out.push([ok ? 'ok' : 'warn', !free ? (fr ? `La salle est déclarée sans surface libre, et ${many ? `les ${projs.length} projets prennent` : 'ce projet prend'} ${num(many ? all : mine, 1)} m².` : `The room is declared with no free space, and ${many ? `the ${projs.length} projects take` : 'this one takes'} ${num(many ? all : mine, 1)} m².`)
      : many ? (fr ? `Les ${projs.length} projets prennent ${num(all, 1)} m² sur ${num(free)} m² de surface libre déclarée.` : `The ${projs.length} projects take ${num(all, 1)} m² of the ${num(free)} m² declared free.`)
        : (fr ? `Prend ${num(mine, 1)} m² sur ${num(free)} m² de surface libre déclarée.` : `Takes ${num(mine, 1)} m² of the ${num(free)} m² declared free.`)]);
  }
  return out;
}
const projVerdict = (checks) => (checks.some((c) => c[0] === 'crit') ? 'crit' : checks.some((c) => c[0] === 'warn') ? 'warn' : 'ok');
function planSvg(room, geo, items, projs = []) {
  const mode = ui.planMode, k = stats(), X = (v) => (PAD + v) * PS, W = (geo.w + 2 * PAD) * PS, H = (geo.l + 2 * PAD) * PS;
  const val = (id) => (mode === 'scans' ? D.scans30[id] || 0 : mode === 'repairs' ? (k.byM[id] ? k.byM[id].n : 0) : 0);
  const max = Math.max(1, ...items.map((it) => val(it.m.id))), bin = (v) => Math.min(4, Math.floor((v / max) * 5));
  const open = new Set(openReps().map((r) => r.machine_id)), down = new Set(k.downIds), ov = new Set();
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (hit(items[i], items[j], -0.05)) { ov.add(items[i].m.id); ov.add(items[j].m.id); }
  for (const pj of projs) if (projVerdict(projChecks(room, geo, items, projs, pj)) === 'crit') ov.add(pj.m.id);
  const ts = W / 760, fit = (txt, room_, want) => Math.min(want, (room_ * 0.9) / (Math.max(3, txt.length) * 0.56));
  let s = `<svg class="plan" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(room.name)}" style="--ts:${ts.toFixed(3)}"><defs><pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" style="fill:var(--bg)"/><rect width="3" height="12" style="fill:var(--line)"/></pattern></defs>`;
  s += `<rect class="floor" x="${X(0)}" y="${X(0)}" width="${geo.w * PS}" height="${geo.l * PS}"/>`;
  for (let i = 1; i < geo.w; i++) s += `<line class="${i % 5 ? 'g1' : 'g5'}" x1="${X(i)}" y1="${X(0)}" x2="${X(i)}" y2="${X(geo.l)}"/>`;
  for (let i = 1; i < geo.l; i++) s += `<line class="${i % 5 ? 'g1' : 'g5'}" x1="${X(0)}" y1="${X(i)}" x2="${X(geo.w)}" y2="${X(i)}"/>`;
  for (const z of geo.zones) s += `<rect class="zone" x="${X(z.x)}" y="${X(z.y)}" width="${z.w * PS}" height="${z.d * PS}" rx="8"/><text class="zl" style="font-size:${(13 * ts).toFixed(1)}px" x="${X(z.x + z.w / 2)}" y="${X(z.y + z.d / 2)}">${esc(z.name)}</text>`;
  s += `<rect class="walls" x="${X(0)}" y="${X(0)}" width="${geo.w * PS}" height="${geo.l * PS}"/>`;
  if (geo.glass) {
    const g = { N: [0, 0, geo.w, 0], S: [0, geo.l, geo.w, geo.l], E: [geo.w, 0, geo.w, geo.l], W: [0, 0, 0, geo.l] }[geo.glass];
    if (g) s += `<line class="glass" x1="${X(g[0])}" y1="${X(g[1])}" x2="${X(g[2])}" y2="${X(g[3])}"/><line class="glass2" x1="${X(g[0])}" y1="${X(g[1])}" x2="${X(g[2])}" y2="${X(g[3])}"/>`;
  }
  if (geo.door != null) {
    const dx = X(geo.door), y = X(geo.l), dw = 1.1 * PS;
    s += `<line class="doorgap" x1="${dx}" y1="${y}" x2="${dx + dw}" y2="${y}"/><path class="door" d="M${dx} ${y} V${y - dw} A${dw} ${dw} 0 0 1 ${dx + dw} ${y}"/>`;
  }
  s += `<text class="dim" style="font-size:${(12 * ts).toFixed(1)}px" x="${X(geo.w / 2)}" y="${X(0) - 9 * ts}">${num(geo.w, 1)} m</text><text class="dim" style="font-size:${(12 * ts).toFixed(1)}px" transform="translate(${X(0) - 9 * ts} ${X(geo.l / 2)}) rotate(-90)">${num(geo.l, 1)} m</text>`;
  for (const it of [...items, ...projs]) {
    const pj = !!it.proj, id = it.m.id, w = it.w * PS, h = it.d * PS, b = mode === 'machines' || pj ? -1 : bin(val(id)), tall = it.d > it.w * 1.25;
    const pic = (mode === 'machines' || pj) && SKETCH && it.w >= 1.4 && it.d >= 1.0 ? (pj ? SKETCH.all[it.key] || '' : SKETCH.svgFor(it.m)) : '', st = pj ? '' : down.has(id) ? 'down' : open.has(id) ? 'issue' : '';
    const code = pj ? t('projTag') : id.toUpperCase(), v = num(val(id)), long = tall ? h : w, short = tall ? w : h;
    const fc = fit(code, long, 12.5 * ts), fv = fit(v, long, 17 * ts), two = b >= 0 && short >= (fc + fv) * 1.05;
    const rot = (x, y) => (tall ? ` transform="translate(${x} ${y}) rotate(-90)" x="0" y="0"` : ` x="${x}" y="${y}"`);
    const lab = b < 0 ? `<text style="font-size:${fc.toFixed(1)}px"${pic ? ` x="${w / 2}" y="${h - fc * 0.85}"` : rot(w / 2, h / 2)}>${esc(code)}</text>`
      : two ? (tall ? `<text style="font-size:${fc.toFixed(1)}px" class="sub"${rot(w / 2 - fv * 0.55, h / 2)}>${esc(code)}</text><text style="font-size:${fv.toFixed(1)}px"${rot(w / 2 + fc * 0.6, h / 2)}>${v}</text>`
        : `<text style="font-size:${fc.toFixed(1)}px" class="sub" x="${w / 2}" y="${h / 2 - fv * 0.55}">${esc(code)}</text><text style="font-size:${fv.toFixed(1)}px" x="${w / 2}" y="${h / 2 + fc * 0.6}">${v}</text>`)
      : `<text style="font-size:${fv.toFixed(1)}px"${rot(w / 2, h / 2)}>${v}</text>`;
    const aria = `${esc(it.m.name)}${pj ? ' · ' + T('projTag') : b >= 0 ? ' · ' + v : ''}`;
    s += `<g class="pm${pj ? ' proj' : ''}${ui.planSel === id ? ' sel' : ''}${ov.has(id) ? ' ov' : ''}${b >= 0 ? ' hm' + b : ''}" id="${pj ? 'pp-' + esc(it.p.id) : 'pm-' + esc(id)}" data-id="${esc(id)}" transform="translate(${X(it.x)} ${X(it.y)})" tabindex="0" role="button" aria-label="${aria}">
      <title>${aria}</title><rect class="tile" width="${w}" height="${h}" rx="${(5 * ts).toFixed(1)}"/>
      ${pic ? pic.replace('<svg class="sk"', `<svg class="sk" x="4" y="4" width="${w - 8}" height="${Math.max(10, h - fc * 1.7 - 4)}" preserveAspectRatio="xMidYMid meet"`) : ''}${lab}
      ${st ? `<circle class="sdot ${st}" cx="${w - 6 * ts}" cy="${6 * ts}" r="${(4.5 * ts).toFixed(1)}"/>` : ''}</g>`;
  }
  return s + '</svg>';
}
function projCard(room, geo, items, projs, pj) {
  const checks = projChecks(room, geo, items, projs, pj), v = projVerdict(checks), ic = { ok: I.check, warn: I.alert || I.x, crit: I.x }, pic = SKETCH && SKETCH.all[pj.key];
  return `<section class="card plan-sel plan-proj">${pic ? `<div class="tk-pic">${pic}<span class="code ptag">${T('projTag')}</span></div>` : ''}
    <h3>${esc(pj.p.name)}</h3><div class="plan-chips"><span class="chip ${{ ok: 'good', warn: 'serious', crit: 'crit' }[v]} verdict">${T('proj_' + v)}</span><span class="muted small">${esc(kindName(pj.key))} · ${num(pj.w, 1)} × ${num(pj.d, 1)} m</span></div>
    <ul class="checks">${checks.map(([c, txt]) => `<li class="${c}">${ic[c]}<span>${txt}</span></li>`).join('')}</ul>
    <div class="row"><button type="button" class="btn btn-sm" data-act="planRotate" data-id="${esc(pj.m.id)}">${I.rotate}${T('planRotate')}</button>${checks.some((c) => c[2] && c[0] !== 'ok') ? `<button type="button" class="btn btn-sm" data-act="projFind" data-id="${esc(pj.p.id)}">${I.area}${T('projFind')}</button>` : ''}</div>
    <div class="row"><button type="button" class="btn btn-sm btn-primary" data-act="projReal" data-id="${esc(pj.p.id)}">${I.check}${T('projReal')}</button><button type="button" class="btn btn-sm" data-act="projDel" data-id="${esc(pj.p.id)}">${I.trash}${T('projDel')}</button></div>
    <p class="muted small pnote">${T('projNote')}</p></section>`;
}
function planSide(room, geo, items, projs = []) {
  const sel = items.find((it) => it.m.id === ui.planSel), pj = projs.find((it) => it.m.id === ui.planSel), k = stats();
  let h = '';
  if (pj) h += projCard(room, geo, items, projs, pj);
  else if (sel) {
    const m = sel.m, c = k.byM[m.id], sc = D.mScore[m.id] || { likes: 0, dislikes: 0 }, n = sc.likes + sc.dislikes, svg = SKETCH ? SKETCH.svgFor(m) : '';
    h += `<section class="card plan-sel">${svg ? `<div class="tk-pic">${svg}<span class="code">${esc(m.id.toUpperCase())}</span></div>` : ''}
      <h3>${esc(m.name)}</h3><div class="plan-chips">${mChip(machineState(m.id))}<span class="muted small">${num(sel.w, 1)} × ${num(sel.d, 1)} m</span></div>
      <dl class="kv"><div><dt>${T('scans30')}</dt><dd>${num(D.scans30[m.id] || 0)}</dd></div><div><dt>${T('rating')}</dt><dd>${n ? Math.round((100 * sc.likes) / n) + (lang === 'fr' ? ' %' : '%') : '—'}</dd></div>
      <div><dt>${T('repairs12')}</dt><dd>${c ? c.n : 0}</dd></div><div><dt>${T('cost12')}</dt><dd>${esc(chf(c ? c.cost : 0))}</dd></div></dl>
      <div class="row"><button type="button" class="btn btn-sm" data-act="planRotate" data-id="${esc(m.id)}">${I.rotate}${T('planRotate')}</button><button type="button" class="btn btn-sm" data-act="showQr" data-id="${esc(m.id)}">${I.qr}${T('planQr')}</button><a class="btn btn-sm" href="#m-${esc(m.id)}">${I.ext}${T('openPage')}</a></div></section>`;
  } else h += `<section class="card plan-hint">${I.layers}<p>${T('planHint')}</p></section>`;
  h += `<section class="card"><h2 class="plan-h">${T('planTips')}</h2><ul class="tips">${planTips(room, geo, items, projs).map(([ic, title, body, cls]) => `<li class="${cls || ''}">${ic}<div><b>${title}</b><p>${body}</p></div></li>`).join('')}</ul></section>`;
  const f = (v, u) => (v == null || v === '' ? '—' : num(+v, u === 'm' ? 1 : 0) + (u ? ' ' + u : ''));
  h += `<section class="card"><div class="plan-h2"><h2 class="plan-h">${T('planRoom')}</h2><a class="small" href="#admin-rooms">${T('planEdit')}</a></div>
    <dl class="kv"><div><dt>${T('area')}</dt><dd>${f(room.area_m2, 'm²')}</dd></div><div><dt>${T('freeArea')}</dt><dd>${f(room.free_m2, 'm²')}</dd></div>
    <div><dt>${T('floorLoad')}</dt><dd>${f(room.floor_load, 'kg/m²')}</dd></div><div><dt>${T('power')}</dt><dd>${f(room.power_free, '')}</dd></div><div><dt>${T('ceiling')}</dt><dd>${f(room.ceiling_m, 'm')}</dd></div></dl>
    ${room.notes ? `<p class="muted small">${esc(room.notes)}</p>` : ''}</section>`;
  return h;
}
function viewPlan() {
  if (!D.rooms.length) return `<div class="card"><p class="empty">${T('noReports')}</p></div>`;
  const count = (r) => D.machines.filter((m) => m.room_id === r.id).length;
  if (!D.rooms.some((r) => r.id === ui.planRoom)) ui.planRoom = [...D.rooms].sort((a, b) => count(b) - count(a))[0].id;
  const room = roomById(ui.planRoom), { geo, items, projs } = planItems(room), mode = ui.planMode, k = stats();
  if (ui.planSel && !items.some((it) => it.m.id === ui.planSel) && !projs.some((it) => it.m.id === ui.planSel)) ui.planSel = null;
  const val = (id) => (mode === 'scans' ? D.scans30[id] || 0 : k.byM[id] ? k.byM[id].n : 0), max = Math.max(1, ...items.map((it) => val(it.m.id)));
  return `<div class="plan-top"><div class="tabs" role="tablist" aria-label="${T('planRoom')}">${D.rooms.map((r) => `<button type="button" role="tab" aria-selected="${r.id === room.id}" data-act="planRoom" data-v="${esc(r.id)}">${esc(r.name)}<span class="count">${count(r)}</span></button>`).join('')}</div>
    <div class="seg3" role="radiogroup">${['machines', 'scans', 'repairs'].map((m) => `<button type="button" role="radio" aria-checked="${mode === m}" data-act="planMode" data-v="${m}">${T('planM_' + m)}</button>`).join('')}</div></div>
  <div class="plan-grid"><div><div class="plan-card">${planSvg(room, geo, items, projs)}
    ${mode === 'machines' ? `<p class="plan-key"><span><i class="sdot down"></i>${T('mst_down')}</span><span><i class="sdot issue"></i>${T('mst_issue')}</span>${projs.length ? `<span><i class="pkey"></i>${T('projLegend')}</span>` : ''}</p>`
      : `<div class="plan-key"><span>${T('planM_' + mode)}</span><span class="ramp">${[0, 1, 2, 3, 4].map((i) => `<i class="hm${i}"></i>`).join('')}</span><span class="muted">0 – ${num(max)}</span></div>`}</div>
    <div class="row plan-foot"><button type="button" class="btn btn-sm btn-primary" data-act="planAdd">${I.plus}${T('planAdd')}</button><button type="button" class="btn btn-sm" data-act="planReset">${I.rotate}${ui.planResetArm ? T('resetConfirm') : T('planReset')}</button></div></div>
    <aside class="plan-side">${planSide(room, geo, items, projs)}</aside></div>`;
}
async function planSave(list, okMsg) {
  const prev = D.layout || {};
  D.layout = { ...prev };
  for (const p of list) D.layout[p.id] = { x: p.x, y: p.y, r: p.r };
  render();
  if (!(await adminDo(() => api.moveMachines(list), okMsg))) { D.layout = prev; render(); }
}
async function projSave(list, okMsg) {
  const prev = D.planned || [];
  D.planned = prev.map((p) => { const n = list.find((x) => x.id === p.id); return n ? { ...p, x: n.x, y: n.y, rot: n.r } : p; });
  render();
  if (!(await adminDo(() => api.movePlanned(list), okMsg))) { D.planned = prev; render(); }
}
const placeSave = (it, x, y, r, okMsg) => (it.proj ? projSave([{ id: it.p.id, x, y, r }], okMsg) : planSave([{ id: it.m.id, x, y, r }], okMsg));
const planAll = (room) => { const o = planItems(room); return { ...o, all: [...o.items, ...o.projs] }; };
// Drag a machine on the plan (mouse, pen or finger); a click without moving just selects it.
function planPointer(e) {
  const g = e.target.closest && e.target.closest('svg.plan .pm');
  if (!g || e.button > 0 || ui.busy) return;
  const room = roomById(ui.planRoom), { geo, all } = planAll(room), it = all.find((x) => x.m.id === g.dataset.id), svg = g.ownerSVGElement;
  if (!it || !svg) return;
  e.preventDefault();
  const inv = svg.getScreenCTM().inverse(), at = (ev) => new DOMPoint(ev.clientX, ev.clientY).matrixTransform(inv), p0 = at(e), d = { moved: false, x: it.x, y: it.y };
  ui.dragging = true;
  const move = (ev) => {
    const p = at(ev);
    if (!d.moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 5) return;
    d.moved = true;
    d.x = r1(Math.min(Math.max(0, it.x + (p.x - p0.x) / PS), geo.w - it.w)); d.y = r1(Math.min(Math.max(0, it.y + (p.y - p0.y) / PS), geo.l - it.d));
    g.setAttribute('transform', `translate(${(PAD + d.x) * PS} ${(PAD + d.y) * PS})`); g.classList.add('drag');
  };
  const up = () => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    ui.dragging = false; ui.planSel = it.m.id;
    if (d.moved && (d.x !== it.x || d.y !== it.y)) placeSave(it, d.x, d.y, it.r); else render();
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}
// Keyboard: Enter selects, arrows move by 10 cm (50 cm with Shift).
function planKey(e) {
  const g = e.target.closest && e.target.closest('svg.plan .pm');
  if (!g) return;
  const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!dir && e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  const { geo, all } = planAll(roomById(ui.planRoom)), it = all.find((x) => x.m.id === g.dataset.id);
  if (!it) return;
  ui.planSel = it.m.id;
  if (!dir) { render(); return; }
  const step = e.shiftKey ? 0.5 : 0.1, c = clampIn(geo, { ...it, x: it.x + dir[0] * step, y: it.y + dir[1] * step });
  placeSave(it, c.x, c.y, it.r);
}

/* ---------- QR codes ---------- */
const inFrame = () => { try { return window.top !== window.self; } catch (e) { return true; } };
const baseUrl = () => (CFG.PUBLIC_URL || location.origin + location.pathname).replace(/#.*$/, '');
const qrUrl = (id) => baseUrl() + '#q-' + id;
const urlIsLocal = () => !CFG.PUBLIC_URL && (location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.)/.test(location.hostname) || inFrame());
function qrSvg(text, ecc = 'M') {
  if (typeof window.qrcode !== 'function') return '';
  const q = window.qrcode(0, ecc); q.addData(text); q.make();
  const n = q.getModuleCount(), pad = 4, v = n + pad * 2;
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n;) {
      if (!q.isDark(r, c)) { c++; continue; }
      let e = c; while (e < n && q.isDark(r, e)) e++;
      d += `M${c + pad} ${r + pad}h${e - c}v1h-${e - c}z`; c = e;
    }
  }
  return `<svg class="qr" viewBox="0 0 ${v} ${v}" role="img" aria-label="QR code" shape-rendering="crispEdges"><rect width="${v}" height="${v}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

/* ---------- shared pieces ---------- */
const langToggle = () => `<div class="lang" role="group" aria-label="Language">${['fr', 'en'].map((l) => `<button type="button" class="${l === lang ? 'on' : ''}" data-act="lang" data-v="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join('')}</div>`;
const brand = (href) => `<a class="brand" href="${href}">${LOGO}<span><b>${esc(CFG.APP_NAME)}</b><small>${esc(gymName())}</small></span></a>`;
const SUG_CLS = { open: '', planned: 'info', done: 'good', not_possible: '' };
// On the board = members can see and vote on it. A database without the published column yet shows everything, as before.
const onBoard = (s) => s.published !== false;
const sugChip = (s) => `<span class="chip ${SUG_CLS[s] || ''}">${T('sst_' + s)}</span>`;
const kindChip = (k) => `<span class="chip plain">${T('kind_' + k)}</span>`;
const REP_CLS = { open: 'serious', progress: 'warn', resolved: 'good' };
const repChip = (s) => `<span class="chip ${REP_CLS[s]}">${T('rst_' + s)}</span>`;
const M_CLS = { ok: 'good', issue: 'warn', down: 'crit' };
const mChip = (st) => `<span class="chip ${M_CLS[st]}">${T('mst_' + st)}</span>`;
function liveBadge() {
  if (!LIVE) return `<span class="live demo"><i></i>${T('demoBadge')}</span>`;
  const st = Live.state;
  return `<span class="live ${st}"><i></i>${T(st === 'live' ? 'live' : st === 'poll' ? 'polling' : 'connecting')}</span>`;
}
function paintLive() { document.querySelectorAll('[data-live]').forEach((el) => { el.innerHTML = liveBadge(); }); }

/* ---------- member pages ---------- */
function sugList(tab) {
  const a = D.suggestions.filter(onBoard);
  if (tab === 'new') return a.sort((x, y) => ms(y.created_at) - ms(x.created_at));
  if (tab === 'answered') return a.filter((s) => s.status !== 'open').sort((x, y) => ms(y.answered_at || y.created_at) - ms(x.answered_at || x.created_at));
  return a.filter((s) => s.status === 'open' || s.status === 'planned').sort((x, y) => score(y.id) - score(x.id) || ms(y.created_at) - ms(x.created_at));
}
function sugCard(s) {
  const sc = D.sugScore[s.id] || { up: 0, down: 0 }, my = D.myVote[s.id] || 0, id = esc(s.id);
  return `<li class="sug">
    <div class="vote" role="group" aria-label="${esc(s.title)}">
      <button type="button" class="vbtn up ${my === 1 ? 'on' : ''}" data-act="vote" data-id="${id}" data-v="1" aria-pressed="${my === 1}" aria-label="${T('upvote')}">${I.up}</button>
      <b class="score">${score(s.id)}</b>
      <button type="button" class="vbtn down ${my === -1 ? 'on' : ''}" data-act="vote" data-id="${id}" data-v="-1" aria-pressed="${my === -1}" aria-label="${T('downvote')}">${I.down}</button>
    </div>
    <div>
      <div class="sug-meta">${kindChip(s.kind)}${s.status !== 'open' ? sugChip(s.status) : ''}<span class="muted">${esc(ago(s.created_at))} · ${T('upDown', { u: sc.up, d: sc.down })}</span></div>
      <h3>${esc(s.title)}</h3>
      ${s.details ? `<p>${esc(s.details)}</p>` : ''}
      ${s.reply ? `<div class="reply"><b>${T('gymReply')}</b>${esc(s.reply)}</div>` : ''}
    </div>
  </li>`;
}
function machineDirectory() {
  const groups = D.rooms.map((r) => [r.name, D.machines.filter((m) => m.room_id === r.id)]);
  const lost = D.machines.filter((m) => !roomById(m.room_id));
  if (lost.length) groups.push(['—', lost]);
  return groups.filter((g) => g[1].length).map(([name, list]) => `<div class="room"><h3>${esc(name)}</h3><ul class="mlist">${list.map((m) => `<li><a href="#m-${esc(m.id)}"><span class="code">${esc(m.id.toUpperCase())}</span><span class="mname">${esc(m.name)}</span>${mChip(machineState(m.id))}</a></li>`).join('')}</ul></div>`).join('');
}
const memberFoot = () => `<footer class="foot"><p>${T('privacy')}</p><p><a href="#admin">${T('staffLink')}</a>${CFG.GYM_NAME ? '' : ' · ' + T('sample')}</p></footer>`;
function viewHome() {
  const list = sugList(ui.homeTab);
  return `<div class="band"><header class="top">${brand('#home')}${langToggle()}</header>
    <section class="band-in">
      <h1>${T('homeTitle')}</h1><p class="lead">${T('homeLead')}</p>
      <button type="button" class="btn btn-primary btn-big" data-act="openSuggest">${I.plus}<span>${T('suggestBtn')}</span></button>
      <p class="hint">${I.qr}<span>${T('scanHint')}</span></p>
    </section></div>
  <main class="wrap">
    <div class="sec-head"><h2>${T('boardTitle')}</h2><span class="sample">${T('sample')}</span></div>
    <div class="tabs" role="tablist">${['top', 'new', 'answered'].map((k) => `<button type="button" role="tab" aria-selected="${ui.homeTab === k}" data-act="homeTab" data-v="${k}">${T('tab_' + k)}</button>`).join('')}</div>
    <ol class="sugs">${list.length ? list.map(sugCard).join('') : `<li class="empty">${T('noSug')}</li>`}</ol>
    <div class="sec-head"><h2>${T('machinesTitle')}</h2></div>
    ${machineDirectory()}
    ${memberFoot()}
  </main>
  ${ui.suggestOpen ? suggestSheet() : ''}`;
}
function knownIssues(id) {
  const open = openReps(id);
  if (!open.length) return '';
  return `<div class="known"><h3>${T('knownIssues')}</h3><ul>${open.map((r) => `<li>${TYPE_IC[r.type]}<span><b>${T('type_' + r.type)}</b> · ${esc(ago(r.created_at))}</span>${repChip(r.status)}</li>`).join('')}</ul></div>`;
}
// Report form, in a sheet over the machine page (with what members already reported)
function reportSheet(id) {
  return `<div class="modal" data-act="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="rp-h">
    <form data-form="report" data-id="${esc(id)}" novalidate>
      <div class="sheet-head"><h2 id="rp-h">${T('whatWrong')}</h2><button type="button" class="icon-btn" data-act="closeReport" aria-label="${T('close')}">${I.x}</button></div>
      ${knownIssues(id)}
      <div class="types" role="radiogroup" aria-labelledby="rp-h">${['broken', 'part', 'dirty', 'other'].map((k) => `<button type="button" role="radio" class="type" aria-checked="${ui.reportType === k}" data-act="pickType" data-v="${k}">${TYPE_IC[k]}<span>${T('type_' + k)}</span></button>`).join('')}</div>
      <label class="lbl" for="rp-msg">${T('msgLabel')}</label>
      <textarea id="rp-msg" name="message" maxlength="280" rows="3" placeholder="${T('msgPh')}"></textarea>
      ${ui.formErr ? `<p class="err" role="alert">${esc(ui.formErr)}</p>` : ''}
      <div class="row"><button type="button" class="btn" data-act="closeReport">${T('cancel')}</button><button type="submit" class="btn btn-primary grow"${ui.busy ? ' disabled' : ''}>${T('sendReport')}</button></div>
    </form></div></div>`;
}
const waitedRecently = (id) => Date.now() - (+LS.get('rs-wait-' + id) || 0) < HOUR;
function viewMachine(id) {
  const m = machineById(id);
  const head = `<header class="top">${brand('#home')}${langToggle()}</header>`;
  if (!m) return `${head}<main class="wrap"><section class="plate"><h1>${T('unknownMachine')}</h1><p class="muted">${T('unknownSub')}</p><a class="btn" href="#home">${I.back}${T('backHome')}</a></section></main>`;
  const room = roomById(m.room_id), st = machineState(id);
  const sc = D.mScore[id] || { likes: 0, dislikes: 0 }, my = D.myRating[id] || 0, waited = waitedRecently(id), down = st === 'down';
  const svg = SKETCH ? SKETCH.svgFor(m) : '', nOpen = openReps(id).length, guide = !!howGuide(m);
  const hero = svg
    ? `<div class="mhero${heroAnim ? ' scan' : ''}${st === 'down' ? ' down' : ''}" aria-hidden="true">${svg}<i class="vf"></i>${st === 'down' ? `<div class="tape">${Array(5).fill(T('mst_down')).join(' &nbsp;·&nbsp; ')}</div>` : ''}</div>`
    : st === 'down' ? '<div class="hazard" aria-hidden="true"></div>' : '';
  return `${head}<main class="wrap mpage">
    <section class="plate${svg ? ' has-hero' : ''}">
      ${hero}
      <div class="plate-top"><span class="code">${esc(id.toUpperCase())}</span><span>${esc(room ? room.name : '')}${room ? ' · ' : ''}${T('cat_' + m.category)}</span></div>
      <h1>${esc(m.name)}</h1>
      ${mChip(st)}
    </section>
    ${ui.sent === id ? `<div class="thanks">${I.check}<div><h2>${T('reportThanks')}</h2><p>${T('reportThanksSub')}</p></div></div>` : ''}
    <section class="quick" aria-labelledby="qk-h">
      <h2 class="quick-h" id="qk-h">${T('quickFb')}</h2>
      <div class="quick-btns">
        <button type="button" class="btn qbtn like${my === 1 ? ' on' : ''}" data-act="rate" data-id="${esc(id)}" data-v="1" aria-pressed="${my === 1}">${I.thumbUp}<span>${T('like')}</span><b>${num(sc.likes)}</b></button>
        <button type="button" class="btn qbtn dis${my === -1 ? ' on' : ''}" data-act="rate" data-id="${esc(id)}" data-v="-1" aria-pressed="${my === -1}">${I.thumbDown}<span>${T('dislike')}</span><b>${num(sc.dislikes)}</b></button>
        ${down // out of order: a wait here isn't demand, so the button is off until the repair is done
          ? `<button type="button" class="btn qbtn wait off" disabled>${I.clock}<span>${T('waitBroken')}</span><b aria-hidden="true">&nbsp;</b></button>`
          : `<button type="button" class="btn qbtn wait${waited ? ' on' : ''}" data-act="wait" data-id="${esc(id)}" aria-pressed="${waited}">${waited ? I.check : I.clock}<span>${T(waited ? 'waitDone' : 'waitBtn')}</span><b aria-hidden="true">&nbsp;</b></button>`}
      </div>
    </section>
    <section class="acts3">
      <button type="button" class="btn btn-primary btn-big act-rep" data-act="openReport">${I.wrench}<span>${T('reportBtn')}${nOpen ? `<small>${T('alreadyN', { n: nOpen })}</small>` : ''}</span></button>
      <div class="acts2${guide ? '' : ' one'}">
        ${guide ? `<button type="button" class="btn act-tile" data-act="openHow">${I.play}<span>${T('howTitle')}</span></button>` : ''}
        <button type="button" class="btn act-tile" data-act="openIdea">${I.bulb}<span>${T('ideaBtn')}</span></button>
      </div>
    </section>
    <p class="privacy">${T('privacy')}${CFG.GYM_NAME ? '' : ' · ' + T('sample')}</p>
  </main>
  ${ui.reportOpen ? reportSheet(id) : ui.howOpen && guide ? howSheet(m) : ui.suggestOpen ? suggestSheet() : ''}`;
}
// "How to use it": a full sheet with the animated demo (where there is one),
// the front/back muscle chart, the steps and one safety tip.
function howGuide(m) { const key = SKETCH && SKETCH.keyFor(m); return key && GUIDES && GUIDES[key] ? { key, g: GUIDES[key] } : null; }
function howSheet(m) {
  const { key, g } = howGuide(m);
  const L2 = (o) => o[lang] || o.en, anim = MOVES && MOVES.has(key);
  const names = (ids) => (BODY ? BODY.names(ids, lang) : []);
  const chart = BODY && g.map ? `<div class="how-mus">${BODY.chart(g.map, [T('bodyFront'), T('bodyBack')])}<div class="how-leg">
      <p><span class="sw m1"></span>${T('musMain')}<b>${esc(names(g.map.p).join(', '))}</b></p>
      ${g.map.s.length ? `<p><span class="sw m2"></span>${T('musAlso')}<b>${esc(names(g.map.s).join(', '))}</b></p>` : ''}</div></div>` : '';
  return `<div class="modal" data-act="backdrop"><div class="sheet how-sheet" role="dialog" aria-modal="true" aria-labelledby="hw-h">
    <div class="sheet-head"><h2 id="hw-h">${T('howTitle')} <span class="muted">· ${esc(m.name)}</span></h2><button type="button" class="icon-btn" data-act="closeHow" aria-label="${T('close')}">${I.x}</button></div>
    <div class="how-b">${anim ? `<div class="how-anim">${MOVES.svg(key, T('howDemo'))}</div>` : ''}${chart}
      <ol>${L2(g.steps).map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p class="how-tip">${I.shield}<span>${esc(L2(g.tip))}</span></p></div>
  </div></div>`;
}
function suggestSheet() {
  const staff = ui.suggestStaff;
  return `<div class="modal" data-act="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sg-h">
    <form data-form="suggest" novalidate>
      <div class="sheet-head"><h2 id="sg-h">${T(staff ? 'proposeTitle' : 'suggestTitle')}</h2><button type="button" class="icon-btn" data-act="closeSheet" aria-label="${T('close')}">${I.x}</button></div>
      <p class="sheet-note">${staff ? I.check : I.lock}<span>${T(staff ? 'proposeNote' : 'sugPrivate')}</span></p>
      <label class="lbl" for="sg-title">${T('fTitle')}</label>
      <input id="sg-title" name="title" maxlength="80" autocomplete="off" placeholder="${T('fTitlePh')}">
      <div id="sg-similar"></div>
      <div class="lbl" id="sg-kind">${T('fKind')}</div>
      <div class="seg" role="radiogroup" aria-labelledby="sg-kind">${['equipment', 'improvement'].map((k) => `<button type="button" role="radio" aria-checked="${ui.sugKind === k}" data-act="sugKind" data-v="${k}">${T('kind_' + k)}</button>`).join('')}</div>
      <label class="lbl" for="sg-details">${T('fDetails')}</label>
      <textarea id="sg-details" name="details" maxlength="280" rows="3"></textarea>
      ${ui.formErr ? `<p class="err" role="alert">${esc(ui.formErr)}</p>` : ''}
      <div class="row"><button type="button" class="btn" data-act="closeSheet">${T('cancel')}</button><button type="submit" class="btn btn-primary grow"${ui.busy ? ' disabled' : ''}>${T('send')}</button></div>
    </form></div></div>`;
}
const STOP = new Set('plus pour avec dans sans sous moins tres bien autre autres comme leur leurs nous vous elle elles cette ces des les une more with from that this have some less than into also much very what when would could should there their about other machine machines salle'.split(' '));
function findSimilar(q) {
  const words = norm(q).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w));
  if (!words.length) return [];
  return D.suggestions.filter(onBoard).map((s) => {
    const hay = norm(s.title + ' ' + (s.details || ''));
    return [words.filter((w) => hay.includes(w.slice(0, Math.max(4, w.length - 2)))).length, s];
  }).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0] || score(b[1].id) - score(a[1].id)).slice(0, 3).map((x) => x[1]);
}
function updateSimilar(q) {
  const box = document.getElementById('sg-similar');
  if (!box) return;
  const list = q.trim().length >= 3 && !ui.suggestStaff ? findSimilar(q) : [];
  box.innerHTML = list.length ? `<div class="similar"><p>${T('similarHead')}</p>${list.map((s) => `<button type="button" class="sim" data-act="voteSimilar" data-id="${esc(s.id)}"><span>${esc(s.title)}</span><b>${I.up}${score(s.id)}</b></button>`).join('')}</div>` : '';
}

/* ---------- staff dashboard ---------- */
function viewLogin() {
  return `<div class="login"><div class="login-in">
    ${brand('#home')}
    <form class="card" data-form="login" novalidate>
      <h1>${T('login')}</h1><p class="muted">${T('loginSub')}</p>
      ${LIVE ? `<label class="lbl" for="lg-email">${T('email')}</label><input id="lg-email" name="email" type="email" autocomplete="username">
        <label class="lbl" for="lg-pass">${T('password')}</label><input id="lg-pass" name="password" type="password" autocomplete="current-password">`
        : `<label class="lbl" for="lg-pin">${T('pin')}</label><input id="lg-pin" name="pin" inputmode="numeric" autocomplete="off" placeholder="••••"><p class="muted small">${T('demoPin', { pin: CFG.DEMO_PIN })}</p>`}
      ${ui.loginErr ? `<p class="err" role="alert">${esc(ui.loginErr)}</p>` : ''}
      <div class="row"><button type="submit" class="btn btn-primary btn-big"${ui.busy ? ' disabled' : ''}>${T('signIn')}</button></div>
    </form>
    <div class="login-foot">${langToggle()}<a href="#home">${T('memberView')}</a></div>
  </div></div>`;
}
function adminTop() {
  return `<header class="atop">${brand('#admin')}<span data-live>${liveBadge()}</span><span class="sp"></span>
    <a class="alink" href="#home" aria-label="${T('memberView')}">${I.ext}<span>${T('memberView')}</span></a>${langToggle()}
    <button type="button" class="alink" data-act="logout" aria-label="${T('logout')}">${I.out}<span>${T('logout')}</span></button></header>`;
}
function adminTabs(tab) {
  const tabs = [['overview', ''], ['reports', openReps().length], ['suggestions', D.suggestions.filter((s) => s.status === 'open').length], ['machines', D.machines.length], ['plan', ''], ['rooms', D.rooms.length]];
  return `<nav class="atabs" aria-label="${T('pageAdmin')}">${tabs.map(([k, n]) => `<a href="#admin${k === 'overview' ? '' : '-' + k}" class="${tab === k ? 'on' : ''}"${tab === k ? ' aria-current="page"' : ''}>${T('t_' + k)}${n !== '' ? `<span class="count">${n}</span>` : ''}</a>`).join('')}</nav>`;
}
function viewAdmin(tab) {
  if (!api.admin) return viewLogin();
  const body = tab === 'reports' ? viewReports() : tab === 'suggestions' ? viewSugAdmin() : tab === 'machines' ? viewMachinesAdmin() : tab === 'plan' ? viewPlan() : tab === 'rooms' ? viewRooms() : viewOverview();
  return `${adminTop()}<main class="dash">${adminTabs(tab)}${body}</main>${modalHtml()}${ui.suggestOpen ? suggestSheet() : ''}`;
}
const tile = (lab, val, sub, cls = '') => `<div class="tile ${cls}"><span class="lab">${esc(lab)}</span><span class="val">${esc(val)}</span><span class="sub">${esc(sub)}</span></div>`;
const barRow = (label, frac, val, tip) => `<div class="brow" tabindex="0" data-tip="${esc(tip)}"><span class="bl">${esc(label)}</span><span class="track"><span class="bar" style="width:${Math.max(0.5, frac * 100).toFixed(1)}%"></span></span><span class="bv">${esc(val)}</span></div>`;
function viewOverview() {
  const k = stats();
  const nOpen = k.open.length, nDown = k.downIds.length;
  let h1 = nOpen ? t(nOpen === 1 ? 'hl_issue1' : 'hl_issues', { n: nOpen }) : t('hl_none');
  if (nDown) h1 += ' · ' + t(nDown === 1 ? 'hl_down1' : 'hl_downN', { n: nDown });
  const top = k.costRank[0];
  return `<section class="ov-head"><div><h1>${esc(h1)}</h1>${top ? `<p class="lead">${T('sub_cost', { m: mName(top[0]), c: chf(top[1].cost) })}</p>` : ''}</div>${LIVE ? '' : `<span class="sample">${T('sample')}</span>`}</section>
  <section class="kpis">
    ${tile(t('k_open'), String(nOpen), k.oldest ? t('k_open_sub', { t: ago(k.oldest) }) : '—', 'hero')}
    ${tile(t('k_down'), String(nDown), nDown ? k.downIds.map(mName).join(', ') : t('none'))}
    ${tile(t('k_fix'), k.avgFix == null ? '—' : dur(k.avgFix), t('k_fix_sub'))}
    ${tile(t('k_cost'), chf(k.cost12), t('k_cost_sub', { n: k.fixes12 }))}
    ${tile(t('k_sat'), k.sat == null ? '—' : num(k.sat) + (lang === 'fr' ? ' %' : '%'), t('k_sat_sub', { n: num(k.likes + k.dislikes) }))}
    ${tile(t('k_sug'), String(k.sugOpen.length), t('k_sug_sub', { n: num(k.sugVotes) }))}
  </section>
  <section class="grid2">
    <div class="card"><div class="card-h"><h2>${T('attention')}</h2><a href="#admin-reports">${T('seeAll')}</a></div>${attentionList()}</div>
    <div class="card"><div class="card-h"><h2>${T('feed')}</h2><span data-live>${liveBadge()}</span></div>${feedList()}</div>
  </section>
  <section class="grid2">
    <div class="card"><div class="card-h"><h2>${T('costByMachine')}</h2><span class="muted small">${T('last12m')}</span></div>${costBars(k)}</div>
    <div class="card"><div class="card-h"><h2>${T('perWeek')}</h2><span class="muted small">${T('last12w')}</span></div>${weekCols()}</div>
  </section>
  <section class="grid2">
    <div class="card"><div class="card-h"><h2>${T('sentiment')}</h2></div>${sentiment()}</div>
    <div class="card"><div class="card-h"><h2>${T('byType')}</h2><span class="muted small">${T('last90d')}</span></div>${typeBars()}</div>
  </section>
  <section class="grid2">
    <div class="card"><div class="card-h"><h2>${T('topRequests')}</h2><a href="#admin-suggestions">${T('seeAll')}</a></div>${topRequests()}</div>
    <div class="card"><div class="card-h"><h2>${T('scansTitle')}</h2><span class="muted small">${T('last30d')}</span></div>${scanBars()}</div>
  </section>
  <section class="grid2">
    <div class="card"><div class="card-h"><h2>${T('waitTitle')}</h2><span class="muted small">${T('last30d')}</span></div>${waitBars()}</div>
    <div class="card"><div class="card-h"><h2>${T('waitHoursTitle')}</h2><span class="muted small">${T('last30d')}</span></div>${waitHourCols()}</div>
  </section>
  <section class="card"><div class="card-h"><h2>${T('cvTitle')}</h2><span class="muted small">${T('last12m')}</span></div>${costValue(k)}</section>
  ${LIVE ? '' : `<div class="demo-note"><p>${T('demoNote')}</p><button type="button" class="btn btn-sm" data-act="resetDemo">${T(ui.resetArm ? 'resetConfirm' : 'resetDemo')}</button></div>`}`;
}
function repActions(r, primary) {
  const id = esc(r.id);
  return `<div class="acts">${r.status === 'open' ? `<button type="button" class="btn btn-sm" data-act="startRep" data-id="${id}">${T('start')}</button>` : ''}${r.status !== 'resolved'
    ? `<button type="button" class="btn btn-sm ${primary ? 'btn-primary' : ''}" data-act="fixRep" data-id="${id}">${I.check}${T('markFixed')}</button>`
    : `<button type="button" class="btn btn-sm" data-act="reopenRep" data-id="${id}">${T('reopen')}</button>`}</div>`;
}
function attentionList() {
  const open = openReps().sort((a, b) => (b.type === 'broken') - (a.type === 'broken') || ms(a.created_at) - ms(b.created_at));
  if (!open.length) return `<p class="empty">${I.check}${T('allGood')}</p>`;
  return `<ul class="att">${open.slice(0, 6).map((r) => {
    const m = machineById(r.machine_id), room = m && roomById(m.room_id);
    return `<li class="${r.type === 'broken' ? 'down' : ''}">
      <div class="att-top"><span class="code">${esc(r.machine_id.toUpperCase())}</span><b>${esc(mName(r.machine_id))}</b>${repChip(r.status)}</div>
      <div class="att-meta">${TYPE_IC[r.type]}<span>${T('type_' + r.type)} · ${esc(ago(r.created_at))}${room ? ' · ' + esc(room.name) : ''}</span></div>
      ${r.message ? `<p class="att-msg">“${esc(r.message)}”</p>` : ''}${r.staff_note ? `<p class="att-note">${esc(r.staff_note)}</p>` : ''}
      ${repActions(r, true)}</li>`;
  }).join('')}</ul>${open.length > 6 ? `<a class="more" href="#admin-reports">${T('seeAll')} (${open.length})</a>` : ''}`;
}
function feedList() {
  const ev = [];
  for (const r of D.reports) {
    ev.push({ at: r.created_at, k: 'r', h: `<b>${T('ev_report')}</b> · ${esc(mName(r.machine_id))}, ${esc(t('type_' + r.type).toLowerCase())}` });
    if (r.status === 'resolved' && r.resolved_at) ev.push({ at: r.resolved_at, k: 'f', h: `<b>${T('ev_fixed')}</b> · ${esc(mName(r.machine_id))}${+r.cost_chf > 0 ? ', ' + esc(chf(r.cost_chf)) : ''}` });
  }
  for (const s of D.suggestions) {
    ev.push({ at: s.created_at, k: 's', h: `<b>${T('ev_sug')}</b> · ${esc(s.title)}` });
    if (s.answered_at && s.status !== 'open') ev.push({ at: s.answered_at, k: 'a', h: `<b>${T('ev_answer')}</b> · ${esc(s.title)}, ${esc(t('sst_' + s.status).toLowerCase())}` });
  }
  for (const x of D.recentRatings) ev.push({ at: x.created_at, k: x.value > 0 ? 'l' : 'd', h: `<b>${T(x.value > 0 ? 'ev_like' : 'ev_dislike')}</b> · ${esc(mName(x.machine_id))}` });
  ev.sort((a, b) => ms(b.at) - ms(a.at));
  const icon = { r: I.alert, f: I.check, s: I.bulb, a: I.bulb, l: I.thumbUp, d: I.thumbDown };
  return `<ul class="feed">${ev.slice(0, 11).map((e) => `<li><span class="ic ${e.k}">${icon[e.k]}</span><span>${e.h}</span><time datetime="${esc(e.at)}">${esc(ago(e.at))}</time></li>`).join('')}</ul>`;
}
function costBars(k) {
  const rows = k.costRank.slice(0, 8);
  if (!rows.length) return `<p class="empty">—</p>`;
  const max = rows[0][1].cost, top = rows[0];
  return `<div class="bars">${rows.map(([id, o]) => barRow(mName(id), o.cost / max, chf(o.cost), t('costTip', { m: mName(id), c: chf(o.cost), n: o.n }))).join('')}</div>
    <p class="insight">${I.alert}<span>${T('costNote', { m: mName(top[0]), c: chf(top[1].cost), n: top[1].n, p: Math.round((100 * top[1].cost) / (k.cost12 || 1)) })}</span></p>`;
}
const startOfWeek = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const niceMax = (m) => { for (const s of [2, 4, 6, 8, 10, 12, 16, 20, 30, 40, 50, 60, 80, 100]) if (m <= s) return s; return Math.ceil(m / 50) * 50; };
function weekCols() {
  const start = startOfWeek(new Date()), weeks = [];
  for (let i = 11; i >= 0; i--) { const s = new Date(start); s.setDate(s.getDate() - 7 * i); weeks.push({ s, n: 0 }); }
  for (const r of D.reports) {
    const x = ms(r.created_at);
    for (let i = 11; i >= 0; i--) if (x >= weeks[i].s.getTime()) { weeks[i].n++; break; }
  }
  const max = Math.max(...weeks.map((w) => w.n)), top = niceMax(Math.max(1, max)), last = 11;
  return `<div class="cc">
    <div class="cc-y" aria-hidden="true"><span style="bottom:100%">${top}</span><span style="bottom:50%">${top / 2}</span><span style="bottom:0">0</span></div>
    <div class="cc-plot"><span class="gl" style="top:0"></span><span class="gl" style="top:50%"></span>
      <div class="cc-cols">${weeks.map((w, i) => { const lab = t('weekTip', { d: dShort(w.s), n: w.n }); return `<button type="button" class="ccol" data-tip="${esc(lab)}" aria-label="${esc(lab)}"><span class="ccb" style="height:${((100 * w.n) / top).toFixed(1)}%">${(i === last || (w.n === max && max > 0)) ? `<b>${w.n}</b>` : ''}</span></button>`; }).join('')}</div>
    </div>
    <div class="cc-x" aria-hidden="true">${weeks.map((w, i) => `<span>${i % 3 === 2 ? esc(dShort(w.s)) : ''}</span>`).join('')}</div>
  </div>`;
}
function sentiment() {
  const rows = D.machines.map((m) => { const s = D.mScore[m.id] || { likes: 0, dislikes: 0 }, n = s.likes + s.dislikes; return { m, likes: s.likes, dislikes: s.dislikes, n, p: n ? s.likes / n : 0 }; })
    .filter((r) => r.n >= 5).sort((a, b) => b.p - a.p || b.n - a.n);
  if (!rows.length) return `<p class="empty">—</p>`;
  const split = rows.length > 8, pick = split ? [...rows.slice(0, 4), ...rows.slice(-4)] : rows;
  const max = Math.max(1, ...pick.map((r) => Math.max(r.likes, r.dislikes)));
  const row = (r) => `<div class="drow" tabindex="0" data-tip="${esc(t('sentTip', { m: r.m.name, l: r.likes, d: r.dislikes, p: Math.round(r.p * 100) }))}"><span class="dl">${esc(r.m.name)}</span><span class="dneg"><i style="width:${((100 * r.dislikes) / max).toFixed(1)}%"></i></span><span class="dpos"><i style="width:${((100 * r.likes) / max).toFixed(1)}%"></i></span><span class="dp">${Math.round(r.p * 100)}%</span></div>`;
  return `<div class="legend"><span><i class="sw pos"></i>${T('likes')}</span><span><i class="sw neg"></i>${T('dislikes')}</span></div>
    <div class="dv">${split ? `<div class="dv-h">${T('mostLiked')}</div>${pick.slice(0, 4).map(row).join('')}<div class="dv-h">${T('leastLiked')}</div>${pick.slice(4).map(row).join('')}` : pick.map(row).join('')}</div>`;
}
function typeBars() {
  const cut = Date.now() - 90 * DAY, c = { broken: 0, part: 0, dirty: 0, other: 0 };
  for (const r of D.reports) if (ms(r.created_at) >= cut && c[r.type] != null) c[r.type]++;
  const max = Math.max(1, ...Object.values(c));
  return `<div class="bars">${Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => barRow(t('type_' + k), n / max, String(n), `${t('type_' + k)} · ${n}`)).join('')}</div>`;
}
function topRequests() {
  const list = D.suggestions.filter((s) => onBoard(s) && (s.status === 'open' || s.status === 'planned')).sort((a, b) => score(b.id) - score(a.id)).slice(0, 5);
  if (!list.length) return `<p class="empty">—</p>`;
  return `<ol class="req">${list.map((s, i) => { const sc = D.sugScore[s.id] || { up: 0, down: 0 }; return `<li><span class="rk">${i + 1}</span><span class="rt"><b>${esc(s.title)}</b><span class="muted small">${T('upDown', { u: sc.up, d: sc.down })}</span></span>${sugChip(s.status)}</li>`; }).join('')}</ol>`;
}
function scanBars() {
  const rows = D.machines.map((m) => [m, D.scans30[m.id] || 0]).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return '';
  const max = Math.max(1, rows[0][1]), least = rows[rows.length - 1];
  return `<div class="bars">${rows.slice(0, 8).map(([m, n]) => barRow(m.name, n / max, num(n), `${m.name} · ${n}`)).join('')}</div>
    <p class="muted small note">${T('scansNote', { m: least[0].name, n: least[1] })}</p>`;
}
// Repair cost (12 months) against member value, one machine type at a time.
// Value = likes − dislikes + 2 × waits (30 days). Medians split the four corners.
const CV_MIN = 5;
const median = (a) => { const b = [...a].sort((x, y) => x - y), h = b.length >> 1; return b.length ? (b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2) : 0; };
function costValue(k) {
  const cats = ['cardio', 'strength', 'free'].filter((c) => D.machines.some((m) => m.category === c));
  const cat = cats.includes(ui.cvCat) ? ui.cvCat : cats[0];
  const tabs = `<div class="tabs" role="tablist" aria-label="${T('cvCats')}">${cats.map((c) => `<button type="button" role="tab" aria-selected="${c === cat}" data-act="cvCat" data-v="${c}">${T('cat_' + c)}</button>`).join('')}</div>`;
  // Likes, dislikes and waits over the same 12 months as repair costs (older databases: likes since the start, waits 30 days)
  const pts = D.machines.filter((m) => m.category === cat).map((m) => {
    const v = D.value12 ? D.value12[m.id] || { likes: 0, dislikes: 0, waits: 0 } : { ...(D.mScore[m.id] || { likes: 0, dislikes: 0 }), waits: D.waits30[m.id] || 0 };
    const c = k.byM[m.id];
    return { m, l: v.likes, d: v.dislikes, w: v.waits, v: v.likes - v.dislikes + 2 * v.waits, cost: c ? c.cost : 0 };
  });
  const few = pts.length < CV_MIN; // too few machines of this type to call one "low" fairly
  if (!pts.length) return tabs + `<p class="empty">${T('cvNone')}</p>`;
  const mv = median(pts.map((p) => p.v)), mc = median(pts.map((p) => p.cost));
  let x0 = Math.min(...pts.map((p) => p.v)), x1 = Math.max(...pts.map((p) => p.v));
  const pad = Math.max(4, (x1 - x0) * 0.12); x0 -= pad; x1 += pad;
  const top = niceMax(Math.max(100, ...pts.map((p) => p.cost)) * 1.15); // headroom so no dot sits on the top edge
  const X = (v) => ((100 * (v - x0)) / (x1 - x0)).toFixed(2), Y = (c) => ((100 * c) / top).toFixed(2);
  const bad = few ? [] : pts.filter((p) => p.cost > 0 && p.cost > mc && p.v < mv).sort((a, b) => b.cost - a.cost);
  const dot = (p) => { const tip = t('cvTip', { m: p.m.name, c: chf(p.cost), v: p.v, l: p.l, d: p.d, w: p.w }), hot = bad.includes(p);
    return `<button type="button" class="cv-pt${hot ? ' hot' : ''}" style="left:${X(p.v)}%;bottom:${Y(p.cost)}%" data-tip="${esc(tip)}" aria-label="${esc(tip)}"><i></i>${hot ? `<span class="cv-lab${+X(p.v) > 70 ? ' left' : ''}">${esc(p.m.name)}</span>` : ''}</button>`; };
  return `${tabs}
  <div class="cv">
    <div class="cv-y" aria-hidden="true"><span style="bottom:100%">${chf(top)}</span><span style="bottom:50%">${chf(top / 2)}</span><span style="bottom:0">0</span></div>
    <div class="cv-plot">
      <span class="gl" style="top:0"></span><span class="gl" style="top:50%"></span>
      ${few ? '' : `<span class="cv-med v" style="left:${X(mv)}%"></span><span class="cv-med h" style="bottom:${Y(mc)}%"></span>
      <span class="cv-q tl">${T('q_replace')}</span><span class="cv-q tr">${T('q_worth')}</span><span class="cv-q bl">${T('q_low')}</span><span class="cv-q br">${T('q_star')}</span>`}
      ${pts.map(dot).join('')}
    </div>
    <div class="cv-x muted small">${T('cvX')} →</div>
    <div class="cv-yt muted small">${T('cvY')} ↑</div>
  </div>
  ${few ? `<p class="insight">${I.alert}<span>${t('cvFew', { n: CV_MIN })}</span></p>` : bad.length ? bad.slice(0, 2).map((p) => `<p class="insight">${I.alert}<span>${esc(t('cvInsight', { m: p.m.name, c: chf(p.cost), cat: T('cat_' + cat) }))}</span></p>`).join('') : `<p class="muted small note">${T('cvAllGood')}</p>`}
  <p class="muted small note">${T(D.value12 ? 'cvNote' : 'cvNoteOld')}</p>`;
}
// "I had to wait" taps: which machines, and at what time of day
const waitsOff = () => `<p class="insight">${I.alert}<span>${T('waitsOff')}</span></p>`;
function waitBars() {
  if (D.waitsMissing) return waitsOff();
  const rows = D.machines.map((m) => [m, D.waits30[m.id] || 0]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return `<p class="empty">${T('waitNone')}</p>`;
  const max = rows[0][1];
  return `<div class="bars">${rows.slice(0, 8).map(([m, n]) => barRow(m.name, n / max, num(n), `${m.name} · ${n}`)).join('')}</div>
    <p class="muted small note">${T('waitNote')}</p>`;
}
function waitHourCols() {
  if (D.waitsMissing) return waitsOff();
  const hh = D.waitHours, total = hh.reduce((a, b) => a + b, 0);
  if (!total) return `<p class="empty">${T('waitNone')}</p>`;
  const from = 5, to = 23, hours = [];
  for (let h = from; h <= to; h++) hours.push(h);
  const max = Math.max(...hours.map((h) => hh[h])), top = niceMax(Math.max(1, max)), peak = hours.reduce((a, h) => (hh[h] > hh[a] ? h : a), from);
  const lbl = (h) => `${String(h).padStart(2, '0')}:00`;
  return `<div class="cc" style="--n:${hours.length}">
    <div class="cc-y" aria-hidden="true"><span style="bottom:100%">${top}</span><span style="bottom:50%">${top / 2}</span><span style="bottom:0">0</span></div>
    <div class="cc-plot"><span class="gl" style="top:0"></span><span class="gl" style="top:50%"></span>
      <div class="cc-cols">${hours.map((h) => { const tip = t('waitHourTip', { h: lbl(h), n: hh[h] }); return `<button type="button" class="ccol" data-tip="${esc(tip)}" aria-label="${esc(tip)}"><span class="ccb" style="height:${((100 * hh[h]) / top).toFixed(1)}%">${h === peak ? `<b>${hh[h]}</b>` : ''}</span></button>`; }).join('')}</div>
    </div>
    <div class="cc-x" aria-hidden="true">${hours.map((h) => `<span>${h % 3 === 0 ? lbl(h).slice(0, 2) + 'h' : ''}</span>`).join('')}</div>
  </div>
  <p class="muted small note">${T('waitPeak', { h: lbl(peak) + '–' + lbl(peak + 1) })}</p>`;
}
function viewReports() {
  const counts = { todo: openReps().length, progress: D.reports.filter((r) => r.status === 'progress').length, resolved: D.reports.filter((r) => r.status === 'resolved').length, all: D.reports.length };
  const q = norm(ui.repQuery.trim()), f = ui.repFilter;
  const rows = D.reports.filter((r) => (f === 'all' ? true : f === 'todo' ? r.status !== 'resolved' : r.status === f))
    .filter((r) => !q || norm([mName(r.machine_id), r.machine_id, r.message, r.staff_note].join(' ')).includes(q)).slice(0, 200);
  const openBy = {};
  for (const r of openReps()) openBy[r.machine_id] = (openBy[r.machine_id] || 0) + 1;
  return `<div class="toolbar"><div class="tabs" role="tablist">${['todo', 'progress', 'resolved', 'all'].map((k) => `<button type="button" role="tab" aria-selected="${f === k}" data-act="repFilter" data-v="${k}">${T('f_' + k)}<span class="count">${counts[k]}</span></button>`).join('')}</div>
    <input id="rep-q" class="search" type="search" placeholder="${T('searchPh')}" aria-label="${T('searchPh')}" value="${esc(ui.repQuery)}"></div>
  ${rows.length ? `<div class="tickets">${rows.map((r) => ticket(r, openBy)).join('')}</div>` : `<div class="card"><p class="empty">${T('noReports')}</p></div>`}`;
}
const STEPS = ['open', 'progress', 'resolved'];
// One report as a ticket: machine drawing, issue, member's words, progress, actions.
function ticket(r, openBy) {
  const m = machineById(r.machine_id), room = m && roomById(m.room_id), done = r.status === 'resolved', down = r.type === 'broken' && !done;
  const svg = SKETCH && m ? SKETCH.svgFor(m) : '', cur = STEPS.indexOf(r.status);
  const days = Math.floor((Date.now() - ms(r.created_at)) / 86400000), same = done ? 0 : openBy[r.machine_id] || 0;
  return `<article class="tk${down ? ' down' : ''}${done ? ' done' : ''}">
    <div class="tk-pic">${svg || `<span class="tk-ph">${TYPE_IC[r.type]}</span>`}<span class="code">${esc(r.machine_id.toUpperCase())}</span></div>
    <div class="tk-body">
      <div class="tk-meta"><span class="tk-type t-${esc(r.type)}">${TYPE_IC[r.type]}${T('type_' + r.type)}</span><span class="muted">${esc(ago(r.created_at))}</span>${!done && days >= 2 ? `<span class="tk-old">${T('waitingD', { n: days })}</span>` : ''}${same > 1 ? `<span class="chip plain">${T('sameMachineN', { n: same })}</span>` : ''}</div>
      <h3 class="tk-name">${esc(mName(r.machine_id))}${room ? ` <span>${esc(room.name)}</span>` : ''}</h3>
      ${r.message ? `<p class="tk-msg">${esc(r.message)}</p>` : `<p class="tk-msg none">${T('noMessage')}</p>`}
      ${r.staff_note ? `<p class="tk-note">${I.wrench}<span>${esc(r.staff_note)}</span></p>` : ''}
    </div>
    <div class="tk-side">
      <ol class="steps s-${esc(r.status)}" aria-label="${T('status')}">${STEPS.map((k, i) => `<li class="${i < cur ? 'past' : i === cur ? 'now' : ''}"${i === cur ? ' aria-current="step"' : ''}>${T('rst_' + k)}</li>`).join('')}</ol>
      ${done ? `<p class="tk-cost"><b>${r.cost_chf != null ? esc(chf(r.cost_chf)) : '—'}</b>${r.resolved_at ? `<span>${T('fixedWhen', { w: ago(r.resolved_at) })}</span>` : ''}</p>` : ''}
      ${repActions(r, r.status === 'progress')}
    </div>
  </article>`;
}
function viewSugAdmin() {
  // New private ideas first (newest on top), then open ideas on the board by votes, then answered ones.
  const rank = (s) => (s.status !== 'open' ? 2 : onBoard(s) ? 1 : 0);
  const list = [...D.suggestions].sort((a, b) => rank(a) - rank(b) || (rank(a) === 0 ? ms(b.created_at) - ms(a.created_at) : score(b.id) - score(a.id)));
  return `<div class="toolbar"><p class="muted lead-s">${T('sugAdminLead')}</p><button type="button" class="btn btn-primary" data-act="proposeIdea">${I.plus}${T('proposeBtn')}</button></div><div class="ia">${list.map((s) => {
    const sc = D.sugScore[s.id] || { up: 0, down: 0 }, id = esc(s.id), n = sc.up + sc.down, pct = n ? Math.round((100 * sc.up) / n) : 0;
    const editing = ui.sugEdit === s.id, st = editing ? ui.sugEditStatus || s.status : s.status;
    return `<article class="ia-item${editing ? ' editing' : ''}">
      <div class="ia-score" title="${T('upDown', { u: sc.up, d: sc.down })}"><b>${score(s.id)}</b><span class="ia-bar" aria-hidden="true"><i style="width:${pct}%"></i></span><small>${T('upN', { n: sc.up })}<br>${T('downN', { n: sc.down })}</small></div>
      <div class="ia-main">
        <div class="sug-meta">${onBoard(s) ? `<span class="chip info">${T('onBoard')}</span>` : `<span class="chip warn">${T('privateIdea')}</span>`}${kindChip(s.kind)}${sugChip(s.status)}<span class="muted">${esc(ago(s.created_at))}</span></div>
        <h3>${esc(s.title)}</h3>${s.details ? `<p>${esc(s.details)}</p>` : ''}
        ${editing ? `<form class="ia-edit" data-form="sugAdmin" data-id="${id}">
          <div class="pills" role="radiogroup" aria-label="${T('status')}">${['open', 'planned', 'done', 'not_possible'].map((k) => `<button type="button" role="radio" aria-checked="${st === k}" class="pill ${SUG_CLS[k] || ''}" data-act="sugPick" data-v="${k}">${T('sst_' + k)}</button>`).join('')}</div>
          <input type="hidden" name="status" value="${esc(st)}">
          <label class="sr" for="sa-rp-${id}">${T('publicReply')}</label>
          <input id="sa-rp-${id}" name="reply" maxlength="280" placeholder="${T('replyPh')}" value="${esc(s.reply || '')}">
          <div class="row"><button type="button" class="btn" data-act="sugCancel">${T('cancel')}</button><button type="submit" class="btn btn-primary grow"${ui.busy ? ' disabled' : ''}>${I.check}${T('save')}</button></div>
        </form>` : s.reply ? `<div class="ia-reply"><b>${T('gymReply')}</b>${esc(s.reply)}</div>` : ''}
      </div>
      ${editing ? '' : `<div class="ia-foot">${onBoard(s) ? '' : `<button type="button" class="btn btn-sm btn-primary" data-act="sugPublish" data-id="${id}" data-v="1"${ui.busy ? ' disabled' : ''}>${T('publishBtn')}</button>`}<button type="button" class="btn btn-sm${s.reply || !onBoard(s) ? '' : ' btn-primary'}" data-act="sugEdit" data-id="${id}">${s.reply ? T('editAnswer') : T('answerBtn')}</button>${onBoard(s) ? `<button type="button" class="btn btn-sm btn-quiet" data-act="sugPublish" data-id="${id}" data-v="0"${ui.busy ? ' disabled' : ''}>${T('unpublishBtn')}</button>` : ''}</div>`}</article>`;
  }).join('')}</div>`;
}
function viewMachinesAdmin() {
  const k = stats();
  const rows = [...D.machines].sort((a, b) => String(a.room_id).localeCompare(String(b.room_id)) || a.id.localeCompare(b.id));
  return `<div class="toolbar"><div class="row" style="margin:0"><button type="button" class="btn btn-primary" data-act="printAll">${I.print}${T('printQr')}</button><button type="button" class="btn" data-act="addMachine">${I.plus}${T('addMachine')}</button></div></div>
  <div class="card flush"><table class="tbl stack"><thead><tr><th>${T('machine')}</th><th>${T('room')}</th><th>${T('status')}</th><th class="num">${T('rating')}</th><th class="num">${T('scans30')}</th><th class="num">${T('waits30')}</th><th class="num">${T('repairs12')}</th><th class="num">${T('cost12')}</th><th><span class="sr">QR</span></th></tr></thead><tbody>${rows.map((m) => {
    const s = D.mScore[m.id] || { likes: 0, dislikes: 0 }, n = s.likes + s.dislikes, c = k.byM[m.id], room = roomById(m.room_id), id = esc(m.id);
    return `<tr><td><span class="code">${esc(m.id.toUpperCase())}</span> <b>${esc(m.name)}</b></td><td>${esc(room ? room.name : '—')}</td><td>${mChip(machineState(m.id))}</td><td class="num">${n ? Math.round((100 * s.likes) / n) + '%' : '—'} <span class="muted small">(${n})</span></td><td class="num">${num(D.scans30[m.id] || 0)}</td><td class="num">${num(D.waits30[m.id] || 0)}</td><td class="num">${c ? c.n : 0}</td><td class="num">${esc(chf(c ? c.cost : 0))}</td><td><div class="acts"><button type="button" class="btn btn-sm" data-act="showQr" data-id="${id}">${I.qr}QR</button><a class="btn btn-sm" href="#m-${id}">${T('openPage')}</a><button type="button" class="btn btn-sm btn-icon" data-act="askDelMachine" data-id="${id}" aria-label="${T('delMachine')} ${esc(m.name)}" title="${T('delMachine')}">${I.trash}</button></div></td></tr>`;
  }).join('')}</tbody></table></div>`;
}
const FIELD = { area: ['area_m2', 'm²', 1], freeArea: ['free_m2', 'm²', 1], floorLoad: ['floor_load', 'kg/m²', 10], power: ['power_free', '', 1], ceiling: ['ceiling_m', 'm', 0.1] };
function viewRooms() {
  return `<p class="muted lead-s">${T('roomsLead')}</p><div class="rooms">${D.rooms.map((r) => {
    const list = D.machines.filter((m) => m.room_id === r.id), op = openReps().filter((x) => list.some((m) => m.id === x.machine_id)).length, rid = esc(r.id);
    return `<form class="card" data-form="room" data-id="${rid}">
      <div class="card-h"><h2>${esc(r.name)}</h2><span class="muted small">${T('machinesN', { n: list.length })}${op ? ' · ' + T('openN', { n: op }) : ''}</span></div>
      <div class="cons">${Object.entries(FIELD).map(([key, [col, unit, step]]) => `<label for="rm-${rid}-${key}">${T(key)}<span class="unit"><input id="rm-${rid}-${key}" name="${key}" type="number" inputmode="decimal" min="0" step="${step}" value="${esc(r[col] ?? '')}"><span>${unit}</span></span></label>`).join('')}</div>
      <label class="lbl" for="rm-${rid}-notes">${T('notes')}</label>
      <textarea id="rm-${rid}-notes" name="notes" rows="3" maxlength="400">${esc(r.notes || '')}</textarea>
      <div class="chips">${list.map((m) => `<a class="chip plain" href="#m-${esc(m.id)}">${esc(m.name)}</a>`).join('')}</div>
      <div class="row"><button type="submit" class="btn btn-primary">${T('save')}</button></div>
    </form>`;
  }).join('')}</div>`;
}
function modalHtml() {
  const md = ui.modal;
  if (!md) return '';
  const shell = (title, inner) => `<div class="modal" data-act="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="md-h"><div class="sheet-head"><h2 id="md-h">${title}</h2><button type="button" class="icon-btn" data-act="closeModal" aria-label="${T('close')}">${I.x}</button></div>${inner}</div></div>`;
  if (md.kind === 'fix') {
    const r = D.reports.find((x) => x.id === md.id);
    if (!r) return '';
    return shell(T('closeReport'), `<form data-form="fix" data-id="${esc(r.id)}" novalidate>
      <p class="muted">${esc(mName(r.machine_id))} · ${T('type_' + r.type)} · ${esc(ago(r.created_at))}</p>${r.message ? `<p>“${esc(r.message)}”</p>` : ''}
      <label class="lbl" for="fx-cost">${T('repairCost')}</label><span class="unit"><input id="fx-cost" name="cost" type="number" inputmode="decimal" min="0" step="5" placeholder="0"><span>CHF</span></span>
      <label class="lbl" for="fx-note">${T('staffNote')}</label><textarea id="fx-note" name="note" rows="2" maxlength="280">${esc(r.staff_note || '')}</textarea>
      <div class="row"><button type="button" class="btn" data-act="closeModal">${T('cancel')}</button><button type="submit" class="btn btn-primary grow"${ui.busy ? ' disabled' : ''}>${I.check}${T('markFixed')}</button></div></form>`);
  }
  if (md.kind === 'qr') {
    const m = machineById(md.id);
    if (!m) return '';
    const url = qrUrl(m.id);
    return shell(`<span class="code">${esc(m.id.toUpperCase())}</span> ${esc(m.name)}`, `<p class="muted">${T('qrFor')}</p><div class="qr-big">${qrSvg(url)}</div><p class="qr-url"><code>${esc(url)}</code></p>
      ${urlIsLocal() ? `<p class="warnbox">${T('qrWarnLocal')}</p>` : ''}
      <div class="row"><button type="button" class="btn" data-act="copyLink" data-url="${esc(url)}">${I.copy}${T('copyLink')}</button><button type="button" class="btn" data-act="printOne" data-id="${esc(m.id)}">${I.print}${T('printOne')}</button><a class="btn btn-primary grow" href="#m-${esc(m.id)}">${I.ext}${T('openPage')}</a></div>`);
  }
  if (md.kind === 'planAdd') {
    const room = roomById(ui.planRoom);
    if (!room) return '';
    const real = md.mode === 'real', nx = nextOfKind(md.type), dim = (k) => (FOOT[k] || [1.5, 1.2]).map((v) => num(v, 1)).join(' × ') + ' m';
    return shell(`${T('planAdd')} · ${esc(room.name)}`, `<form data-form="planAdd" novalidate>
      <div class="seg3 pa-mode" role="radiogroup" aria-label="${T('paModeL')}">${['proj', 'real'].map((v) => `<button type="button" role="radio" aria-checked="${md.mode === v}" data-act="paMode" data-v="${v}">${v === 'proj' ? I.layers : I.check}${T('pa_' + v)}</button>`).join('')}</div>
      <p class="muted small pa-help">${T('pa_' + md.mode + 'D')}</p>
      <fieldset class="pa-kinds"><legend class="lbl">${T('paType')}</legend><div class="kgrid">${Object.keys(KINDS).map((k) => `<label class="kopt"><input type="radio" id="pa-k-${k}" name="kind" value="${k}" data-act="paType"${k === md.type ? ' checked' : ''}><span class="kpic">${SKETCH && SKETCH.all[k] ? SKETCH.all[k] : ''}</span><span class="kname">${esc(kindName(k))}</span><span class="kdim">${dim(k)}${POWERED.has(k) ? ' · 16 A' : ''}</span></label>`).join('')}</div></fieldset>
      <label class="lbl" for="pa-name">${T('paName')}</label><input id="pa-name" name="name" maxlength="60" autocomplete="off" placeholder="${esc(nx.name)}">
      ${real ? `<p class="muted small pa-code">${T('paCode', { c: nx.id.toUpperCase() })}</p>` : ''}
      ${ui.formErr ? `<p class="err" role="alert">${esc(ui.formErr)}</p>` : ''}
      <div class="row"><button type="button" class="btn" data-act="closeModal">${T('cancel')}</button><button type="submit" class="btn btn-primary grow"${ui.busy ? ' disabled' : ''}>${I.plus}${T(real ? 'paGoReal' : 'paGo')}</button></div></form>`);
  }
  if (md.kind === 'delMachine') {
    const m = machineById(md.id);
    if (!m) return '';
    const cnt = (list) => list.filter((x) => x.machine_id === m.id).length, sc = D.mScore[m.id] || { likes: 0, dislikes: 0 };
    return shell(T('delTitle', { m: m.name }), `<p><span class="code">${esc(m.id.toUpperCase())}</span> ${esc(m.name)}</p><p class="muted">${T('delBody', { r: cnt(D.reports), a: sc.likes + sc.dislikes, s: D.scans30[m.id] || 0 })}</p>
      <div class="row"><button type="button" class="btn" data-act="closeModal">${T('cancel')}</button><button type="button" class="btn btn-danger grow" data-act="doDelMachine" data-id="${esc(m.id)}"${ui.busy ? ' disabled' : ''}>${I.trash}${T('delMachine')}</button></div>`);
  }
  if (md.kind === 'addMachine') {
    return shell(T('addMachine'), `<form data-form="addMachine" novalidate>
      <label class="lbl" for="am-name">${T('mName')}</label><input id="am-name" name="name" maxlength="60" autocomplete="off">
      <label class="lbl" for="am-code">${T('mCode')}</label><input id="am-code" name="code" maxlength="24" autocomplete="off" autocapitalize="off" placeholder="${T('mCodePh')}">
      <label class="lbl" for="am-cat">${T('mCat')}</label><select id="am-cat" name="category">${['strength', 'free', 'cardio'].map((c) => `<option value="${c}">${T('cat_' + c)}</option>`).join('')}</select>
      <label class="lbl" for="am-room">${T('room')}</label><select id="am-room" name="room">${D.rooms.map((r) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('')}</select>
      ${ui.formErr ? `<p class="err" role="alert">${esc(ui.formErr)}</p>` : ''}
      <div class="row"><button type="button" class="btn" data-act="closeModal">${T('cancel')}</button><button type="submit" class="btn btn-primary grow"${ui.busy ? ' disabled' : ''}>${T('addMachine')}</button></div></form>`);
  }
  return '';
}
// Printable stickers, same design as the demo ones: colour header ("Scanne-moi"), QR in a viewfinder,
// machine code and name, three actions, hazard stripe. Four 74 × 105 mm stickers per A4 page, with cut guides.
const STK = { red: ['#D7261E', '#FFFFFF'], blue: ['#1F57C3', '#FFFFFF'], yellow: ['#F2B705', '#16181B'], green: ['#1B8F3A', '#FFFFFF'] };
const STK_ID = { 'lp-01': 'red', 'sr-01': 'blue', 'tm-01': 'yellow', 'lpd-01': 'green' }, STK_CAT = { strength: 'red', free: 'blue', cardio: 'yellow' };
const stkIc = (d) => `<svg viewBox="0 0 24 24" class="stk-ic" aria-hidden="true">${d}</svg>`;
function sticker(m) {
  const [col, ink] = STK[STK_ID[m.id] || STK_CAT[m.category] || 'green'], dark = ink !== '#FFFFFF', bg = dark ? '#FFFFFF' : '#16181B', fg = dark ? '#16181B' : '#FFFFFF';
  const logo = `<svg viewBox="0 0 32 32" class="stk-logo"><rect width="32" height="32" rx="8" fill="${bg}"/><g fill="none" stroke="${fg}" stroke-width="2.4"><rect x="7" y="7" width="8" height="8" rx="1.5"/><rect x="18" y="18" width="7" height="7" rx="1.5"/></g><g fill="${fg}"><rect x="18" y="7" width="7" height="3" rx="1"/><rect x="18" y="12" width="3.5" height="3" rx="1"/><rect x="7" y="18" width="3" height="7" rx="1"/><rect x="12" y="18" width="3" height="3.5" rx="1"/></g></svg>`;
  const plate = `<svg class="stk-plate" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="${ink}"><circle cx="50" cy="50" r="47" stroke-width="5"/><circle cx="50" cy="50" r="36" stroke-width="1.5"/><circle cx="50" cy="50" r="13" stroke-width="5"/><circle cx="50" cy="50" r="5" stroke-width="2"/></g></svg>`;
  return `<section class="stk" style="--plate:${col};--ink:${ink}">
    <header class="stk-head">${plate}<div class="stk-brand">${logo}<span>${esc(CFG.APP_NAME)}</span></div>
      <p class="stk-kicker">Un souci&nbsp;? · Une idée&nbsp;?</p><h2 class="stk-cta">Scanne-moi</h2><p class="stk-en">Scan me · problem or idea?</p></header>
    <div class="stk-frame"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><div class="stk-card">${qrSvg(qrUrl(m.id), 'H')}</div></div>
    <div class="stk-name"><span class="stk-code">${esc(m.id.toUpperCase())}</span><h3>${esc(m.name)}</h3></div>
    <ul class="stk-acts"><li>${stkIc(I.wrench.replace(/^<svg[^>]*>|<\/svg>$/g, ''))}<span><b>Signaler</b>Report</span></li><li>${stkIc(I.thumbUp.replace(/^<svg[^>]*>|<\/svg>$/g, ''))}<span><b>Noter</b>Rate</span></li><li>${stkIc(I.bulb.replace(/^<svg[^>]*>|<\/svg>$/g, ''))}<span><b>Proposer</b>Suggest</span></li></ul>
    <div class="stk-stripes" aria-hidden="true"></div></section>`;
}
function viewQrSheet() {
  const all = [...D.machines].sort((a, b) => String(a.room_id).localeCompare(String(b.room_id)) || a.id.localeCompare(b.id));
  const sel = ui.qrSel, list = all.filter((m) => !sel || sel.has(m.id)), pages = [];
  for (let i = 0; i < list.length; i += 4) pages.push(list.slice(i, i + 4));
  const n = list.length, cnt = `${T(n === 1 ? 'qrN1' : 'qrN', { n })} · ${T(pages.length === 1 ? 'qrP1' : 'qrP', { n: pages.length })}`;
  return `<header class="atop noprint">${brand('#admin')}<span class="sp"></span><a class="alink" href="#admin-machines">${I.back}<span>${T('backDash')}</span></a>${langToggle()}</header>
  <main class="qr-sheet">
    <div class="qr-intro noprint"><h1>${T('printQr')}</h1><p class="muted">${T('printTip')}</p>${urlIsLocal() ? `<p class="warnbox">${T('qrWarnLocal')}</p>` : ''}
      <div class="qpicks">${all.map((m) => `<label class="qpick"><input type="checkbox" data-act="qrPick" data-id="${esc(m.id)}"${!sel || sel.has(m.id) ? ' checked' : ''}><span class="code">${esc(m.id.toUpperCase())}</span>${esc(m.name)}</label>`).join('')}</div>
      <div class="row"><button type="button" class="btn btn-sm" data-act="qrPickAll">${T('qrPickAll')}</button><button type="button" class="btn btn-sm" data-act="qrPickNone">${T('qrPickNone')}</button>
        <span class="qcount muted">${n ? cnt : T('qrNone')}</span><span class="sp"></span><button type="button" class="btn btn-primary" data-act="print"${n ? '' : ' disabled'}>${I.print}${T('print')}</button></div></div>
    <div class="qpages">${pages.map((pg) => `<div class="qpage"><div class="qgrid">${pg.map(sticker).join('')}</div><p class="qnote">Découper le long des pointillés · Cut along the dashed lines · 74 × 105 mm</p></div>`).join('')}</div>
  </main>`;
}
function viewBoot() {
  if (ui.bootErr) return `<div class="boot"><div class="card"><h2>${T('loadErr')}</h2><p class="muted small">${esc(ui.bootErr)}</p><button type="button" class="btn btn-primary" data-act="retry">${T('retry')}</button></div></div>`;
  return `<div class="boot">${LOGO}<span>${T('loading')}</span></div>`;
}

/* ---------- routing and rendering ---------- */
function route() {
  const h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
  if (h.startsWith('m-')) return { view: 'machine', id: h.slice(2), key: h };
  if (h.startsWith('q-')) return { view: 'machine', id: h.slice(2), key: 'm-' + h.slice(2), scan: true };
  if (h === 'admin' || h.startsWith('admin-')) return { view: 'admin', tab: h.slice(6) || 'overview', key: h };
  if (h === 'qr-sheet') return { view: 'qr', key: h };
  return { view: 'home', key: 'home' };
}
let lastKey = '';
let heroAnim = false; // play the scan reveal only when the machine page is first opened, not on data refreshes
function keepInputs(fn) {
  const vals = {};
  app.querySelectorAll('input[id],textarea[id],select[id]').forEach((el) => { vals[el.id] = el.value; });
  const ae = document.activeElement, aid = ae && ae.id && app.contains(ae) ? ae.id : null;
  let s0 = null, s1 = null;
  try { s0 = ae.selectionStart; s1 = ae.selectionEnd; } catch (e) { /* not a text field */ }
  fn();
  for (const id in vals) { const el = document.getElementById(id); if (el && el.value !== vals[id]) el.value = vals[id]; }
  if (aid) { const el = document.getElementById(aid); if (el) { try { el.focus({ preventScroll: true }); if (s0 != null && el.setSelectionRange) el.setSelectionRange(s0, s1); } catch (e) { /* ignore */ } } }
}
function render() {
  if (ui.dragging) return; // a machine is being dragged on the floor plan: draw again when it is dropped
  const r = route();
  heroAnim = !ui.boot && r.key !== lastKey;
  const html = ui.boot ? viewBoot() : r.view === 'machine' ? viewMachine(r.id) : r.view === 'admin' ? viewAdmin(r.tab) : r.view === 'qr' ? viewQrSheet() : viewHome();
  if (r.key === lastKey) keepInputs(() => { app.innerHTML = html; });
  else { app.innerHTML = html; window.scrollTo(0, 0); }
  lastKey = ui.boot ? '' : r.key;
  document.documentElement.lang = lang;
  document.body.classList.toggle('lock', !!app.querySelector('.modal'));
  syncSheetHistory();
  if (MOVES) MOVES.kick(); // animated demos on the page start (or keep) playing
  const m = r.view === 'machine' && machineById(r.id);
  document.title = `${m ? m.name : t(r.view === 'admin' ? 'pageAdmin' : r.view === 'qr' ? 'pageQr' : 'pageHome')} · ${CFG.APP_NAME}`;
  const sg = document.getElementById('sg-title');
  if (sg && sg.value) updateSimilar(sg.value);
  const an = document.getElementById('am-name');
  if (an && an.value.trim().length >= 2) document.getElementById('am-code').placeholder = suggestCode(an.value);
}
// The phone's Back button closes an open sheet (report form, how-to, idea, admin dialogs)
// instead of leaving the page: opening a sheet adds one history step on the same address.
let sheetHref = null;
function syncSheetHistory() {
  const open = !!app.querySelector('.modal');
  if (open && !sheetHref) { try { history.pushState({ rsSheet: 1 }, '', location.href); sheetHref = location.href; } catch (e) { /* old browser: Back just leaves */ } }
  else if (!open && sheetHref) {
    const same = sheetHref === location.href; sheetHref = null;
    if (same) history.back(); // closed with ✕ or Cancel: drop the extra step so Back still works normally
  }
}
window.addEventListener('popstate', () => { if (sheetHref && app.querySelector('.modal')) { sheetHref = null; closeSheets(); } });
function onRoute() {
  const r = route();
  if (r.scan && !ui.boot) {
    const k = 'rs-scan-' + r.id;
    if (!SS.get(k) && machineById(r.id)) { SS.set(k, '1'); api.logScan(r.id).catch(() => {}); }
    try { history.replaceState(null, '', '#m-' + r.id); } catch (e) { /* keep #q- */ }
  }
  if (r.key !== lastKey) {
    Object.assign(ui, { reportOpen: false, reportType: null, sent: null, modal: null, formErr: '', suggestOpen: false, howOpen: false, busy: false });
    if (r.view === 'home' && ui.openSuggestOnHome) { ui.suggestOpen = true; ui.suggestStaff = false; ui.openSuggestOnHome = false; }
  }
  render();
  if (ui.suggestOpen) focusLater('#sg-title');
}
const focusLater = (sel) => setTimeout(() => { const el = app.querySelector(sel); if (el) el.focus(); }, 30);
function toast(html, kind = '') {
  const box = document.getElementById('toasts'), el = document.createElement('div');
  el.className = 'toast ' + kind; el.innerHTML = html; box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), 5000);
}

/* ---------- actions ---------- */
async function doVote(id, v, force) {
  const cur = D.myVote[id] || 0, next = force ? v : cur === v ? 0 : v;
  if (next === cur) return;
  const s = D.sugScore[id] || (D.sugScore[id] = { up: 0, down: 0 });
  if (cur === 1) s.up--; if (cur === -1) s.down--; if (next === 1) s.up++; if (next === -1) s.down++;
  if (next) D.myVote[id] = next; else delete D.myVote[id];
  render();
  try { await api.setVote(id, next); } catch (e) { toast(T('netErr'), 'err'); }
  softRefresh(true);
}
async function doRate(id, v) {
  const cur = D.myRating[id] || 0, next = cur === v ? 0 : v;
  const s = D.mScore[id] || (D.mScore[id] = { likes: 0, dislikes: 0 });
  if (cur === 1) s.likes--; if (cur === -1) s.dislikes--; if (next === 1) s.likes++; if (next === -1) s.dislikes++;
  if (next) D.myRating[id] = next; else delete D.myRating[id];
  render();
  try { await api.setRating(id, next); } catch (e) { toast(T('netErr'), 'err'); }
  softRefresh(true);
}
// "I had to wait": one tap, remembered on this phone for an hour (the database refuses repeats too)
async function doWait(id) {
  if (waitedRecently(id) || machineState(id) === 'down') return;
  LS.set('rs-wait-' + id, String(Date.now())); render();
  toast(T('waitToast'));
  try { await api.addWait(id); } catch (e) { LS.del('rs-wait-' + id); toast(T('netErr'), 'err'); render(); }
  softRefresh(true);
}
function closeSheets() { Object.assign(ui, { suggestOpen: false, reportOpen: false, reportType: null, howOpen: false, modal: null, formErr: '' }); render(); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && app.querySelector('.modal')) closeSheets(); });
async function adminDo(fn, okMsg) {
  ui.busy = true;
  try { await fn(); await softRefresh(true); if (okMsg) toast(esc(okMsg)); return true; }
  catch (e) { toast(esc((e && e.message) || t('netErr')), 'err'); return false; }
  finally { ui.busy = false; render(); }
}
const ACT = {
  lang: (el) => {
    lang = el.dataset.v; LS.set('rs-lang', lang);
    if (!LIVE && Demo.st && !Demo.st.touched && Demo.st.lang !== lang) { Demo.reset(); afterData(); }
    render();
  },
  homeTab: (el) => { ui.homeTab = el.dataset.v; render(); },
  openSuggest: () => { ui.suggestOpen = true; ui.suggestStaff = false; ui.formErr = ''; render(); focusLater('#sg-title'); },
  proposeIdea: () => { ui.suggestOpen = true; ui.suggestStaff = true; ui.formErr = ''; render(); focusLater('#sg-title'); },
  sugPublish: (el) => { const on = el.dataset.v === '1'; adminDo(() => api.updateSuggestion(el.dataset.id, { published: on }), t(on ? 'publishedMsg' : 'unpublishedMsg')); },
  closeSheet: () => { ui.suggestOpen = false; ui.formErr = ''; render(); },
  backdrop: (el, e) => { if (e.target === el) closeSheets(); },
  sugKind: (el) => { ui.sugKind = el.dataset.v; render(); },
  vote: (el) => doVote(el.dataset.id, +el.dataset.v),
  voteSimilar: (el) => { ui.suggestOpen = false; ui.homeTab = 'top'; doVote(el.dataset.id, 1, true); toast(T('voteCounted')); },
  openReport: () => { ui.reportOpen = true; ui.reportType = null; ui.formErr = ''; render(); },
  closeReport: () => { ui.reportOpen = false; ui.reportType = null; ui.formErr = ''; render(); },
  pickType: (el) => { ui.reportType = el.dataset.v; ui.formErr = ''; render(); },
  rate: (el) => doRate(el.dataset.id, +el.dataset.v),
  ideaFromMachine: () => { ui.openSuggestOnHome = true; location.hash = '#home'; },
  logout: async () => { await api.logout(); render(); },
  startRep: (el) => adminDo(() => api.updateReport(el.dataset.id, { status: 'progress' })),
  fixRep: (el) => { ui.modal = { kind: 'fix', id: el.dataset.id }; render(); focusLater('#fx-cost'); },
  reopenRep: (el) => adminDo(() => api.updateReport(el.dataset.id, { status: 'open', resolved_at: null })),
  closeModal: () => { ui.modal = null; ui.formErr = ''; render(); },
  repFilter: (el) => { ui.repFilter = el.dataset.v; render(); },
  sugEdit: (el) => { const sg = D.suggestions.find((x) => x.id === el.dataset.id); ui.sugEdit = el.dataset.id; ui.sugEditStatus = sg ? sg.status : 'open'; render(); focusLater('#sa-rp-' + el.dataset.id); },
  sugCancel: () => { ui.sugEdit = null; render(); },
  openHow: () => { ui.howOpen = true; render(); },
  cvCat: (el) => { ui.cvCat = el.dataset.v; render(); },
  closeHow: () => { ui.howOpen = false; render(); },
  openIdea: () => { ui.suggestOpen = true; ui.suggestStaff = false; ui.formErr = ''; render(); focusLater('#sg-title'); },
  wait: (el) => doWait(el.dataset.id),
  planRoom: (el) => { ui.planRoom = el.dataset.v; ui.planSel = null; ui.planResetArm = false; render(); },
  planMode: (el) => { ui.planMode = el.dataset.v; render(); },
  planRotate: (el) => {
    const { geo, all } = planAll(roomById(ui.planRoom)), it = all.find((x) => x.m.id === el.dataset.id);
    if (!it) return;
    const [cx, cy] = ctr(it), n = clampIn(geo, (() => { const o = placeAt({ ...it }, 0, 0, it.r ? 0 : 90); o.x = cx - o.w / 2; o.y = cy - o.d / 2; return o; })());
    placeSave(it, n.x, n.y, n.r);
  },
  planSwap: (el) => {
    const { geo, items } = planItems(roomById(ui.planRoom)), c = planCrowd(geo, items), b = c && c.best;
    if (!b || b.a.m.id !== el.dataset.a || b.b.m.id !== el.dataset.b) { render(); return; }
    ui.planSel = b.a.m.id;
    planSave([{ id: b.a.m.id, x: b.a2.x, y: b.a2.y, r: b.a2.r }, { id: b.b.m.id, x: b.b2.x, y: b.b2.y, r: b.b2.r }], t('planSwapped'));
  },
  planReset: async () => {
    if (!ui.planResetArm) { ui.planResetArm = true; render(); setTimeout(() => { if (ui.planResetArm) { ui.planResetArm = false; render(); } }, 4000); return; }
    ui.planResetArm = false;
    const ids = D.machines.filter((m) => m.room_id === ui.planRoom).map((m) => m.id), prev = D.layout || {};
    D.layout = Object.fromEntries(Object.entries(prev).filter(([id]) => !ids.includes(id))); render();
    if (!(await adminDo(() => api.resetLayout(ids), t('planResetDone')))) { D.layout = prev; render(); }
  },
  sugPick: (el) => { ui.sugEditStatus = el.dataset.v; render(); },
  planAdd: () => {
    const room = roomById(ui.planRoom), have = {};
    for (const it of room ? planItems(room).items : []) if (KINDS[it.key]) have[it.key] = (have[it.key] || 0) + 1;
    const type = Object.keys(have).sort((a, b) => have[b] - have[a])[0] || 'treadmill';
    ui.modal = { kind: 'planAdd', mode: 'proj', type }; ui.formErr = ''; render();
    const el = document.getElementById('pa-k-' + type), box = el && el.closest('.kopt');
    if (box) box.scrollIntoView({ block: 'nearest' });
  },
  paMode: (el) => { if (ui.modal) ui.modal.mode = el.dataset.v; render(); },
  paType: (el) => { if (ui.modal && KINDS[el.value]) ui.modal.type = el.value; render(); },
  projFind: (el) => {
    const { geo, items, projs } = planItems(roomById(ui.planRoom)), pj = projs.find((x) => x.p.id === el.dataset.id);
    if (!pj) return;
    const sp = projSpot(geo, items, projs, pj);
    if (!sp) { toast(T('projNoSpot'), 'err'); return; }
    ui.planSel = pj.m.id; projSave([{ id: pj.p.id, x: sp.x, y: sp.y, r: sp.r }], t('projMoved'));
  },
  projReal: async (el) => {
    const p = (D.planned || []).find((x) => x.id === el.dataset.id);
    if (!p) return;
    const nx = nextOfKind(p.kind), id = nx.id, name = p.name.replace(/ \d+$/, '') === kindName(p.kind) ? nx.name : p.name;
    const ok = await adminDo(async () => {
      await api.addMachine({ id, name, category: KINDS[p.kind] ? KINDS[p.kind][2] : 'strength', room_id: p.room_id });
      await api.moveMachines([{ id, x: +p.x, y: +p.y, r: +p.rot || 0 }]);
      await api.deletePlanned(p.id);
    }, t('added'));
    if (ok) { ui.planSel = id; ui.modal = { kind: 'qr', id }; render(); }
  },
  projDel: async (el) => {
    const id = el.dataset.id, prev = D.planned || [];
    D.planned = prev.filter((x) => x.id !== id); ui.planSel = null; render();
    if (!(await adminDo(() => api.deletePlanned(id), t('projRemoved')))) { D.planned = prev; render(); }
  },
  showQr: (el) => { ui.modal = { kind: 'qr', id: el.dataset.id }; render(); },
  addMachine: () => { ui.modal = { kind: 'addMachine' }; ui.formErr = ''; render(); focusLater('#am-name'); },
  copyLink: async (el) => { const u = el.dataset.url; try { await navigator.clipboard.writeText(u); toast(T('copied')); } catch (e) { toast(esc(u)); } },
  print: () => { try { window.print(); } catch (e) { toast(T('printFail')); } },
  printAll: () => { ui.qrSel = null; location.hash = '#qr-sheet'; },
  printOne: (el) => { ui.qrSel = new Set([el.dataset.id]); ui.modal = null; location.hash = '#qr-sheet'; },
  qrPick: (el) => { const s0 = ui.qrSel ? new Set(ui.qrSel) : new Set(D.machines.map((m) => m.id)); s0.has(el.dataset.id) ? s0.delete(el.dataset.id) : s0.add(el.dataset.id); ui.qrSel = s0; render(); },
  qrPickAll: () => { ui.qrSel = null; render(); },
  qrPickNone: () => { ui.qrSel = new Set(); render(); },
  askDelMachine: (el) => { ui.modal = { kind: 'delMachine', id: el.dataset.id }; render(); },
  doDelMachine: async (el) => { const id = el.dataset.id; if (await adminDo(() => api.deleteMachine(id), t('delDone'))) { ui.modal = null; if (ui.planSel === id) ui.planSel = null; if (ui.qrSel) ui.qrSel.delete(id); render(); } },
  resetDemo: async () => {
    if (!ui.resetArm) { ui.resetArm = true; render(); setTimeout(() => { if (ui.resetArm) { ui.resetArm = false; render(); } }, 4000); return; }
    ui.resetArm = false; await Demo.reset(); afterData(); render(); toast(T('resetDone'));
  },
  retry: () => boot(),
};
const FORMS = {
  async report(f) {
    if (!ui.reportType) { ui.formErr = t('pickType'); render(); return; }
    const message = f.elements.message.value.trim().slice(0, 280) || null;
    ui.busy = true; render();
    try {
      await api.addReport({ machine_id: f.dataset.id, type: ui.reportType, message });
      Object.assign(ui, { sent: f.dataset.id, reportOpen: false, reportType: null, formErr: '' });
      await softRefresh(true);
    } catch (e) { ui.formErr = t('netErr'); }
    ui.busy = false; render();
  },
  async suggest(f) {
    const title = f.elements.title.value.trim(), details = f.elements.details.value.trim();
    if (title.length < 3) { ui.formErr = t('titleShort'); render(); focusLater('#sg-title'); return; }
    ui.busy = true; render();
    try {
      const staff = ui.suggestStaff && api.admin;
      const id = await api.addSuggestion({ title: title.slice(0, 80), details: details.slice(0, 280) || null, kind: ui.sugKind, ...(staff ? { published: true } : {}) });
      if (seen.sugs && id) seen.sugs.add(id); // no "new idea" alert for your own idea
      Object.assign(ui, { suggestOpen: false, suggestStaff: false, formErr: '' });
      await softRefresh(true); toast(T(staff ? 'proposeThanks' : 'sugThanks'));
    } catch (e) { ui.formErr = t('netErr'); }
    ui.busy = false; render();
  },
  async login(f) {
    const creds = LIVE ? { email: f.elements.email.value.trim(), password: f.elements.password.value } : { pin: f.elements.pin.value };
    ui.busy = true; ui.loginErr = ''; render();
    try { await api.login(creds); seen.reports = null; await softRefresh(true); } catch (e) { ui.loginErr = (e && e.message) || String(e); }
    ui.busy = false; render();
  },
  async fix(f) {
    const raw = f.elements.cost.value.trim().replace(',', '.'), cost = raw === '' ? 0 : Math.round(Math.max(0, parseFloat(raw) || 0) * 100) / 100;
    const note = f.elements.note.value.trim().slice(0, 280) || null;
    if (await adminDo(() => api.updateReport(f.dataset.id, { status: 'resolved', cost_chf: cost, staff_note: note, resolved_at: nowIso() }))) { ui.modal = null; render(); }
  },
  async sugAdmin(f) {
    const id = f.dataset.id, status = f.elements.status.value, reply = f.elements.reply.value.trim().slice(0, 280) || null;
    const s = D.suggestions.find((x) => x.id === id), p = { status, reply };
    if (s && (s.status !== status || (s.reply || null) !== reply)) p.answered_at = status === 'open' && !reply ? null : nowIso();
    if (await adminDo(() => api.updateSuggestion(id, p), t('saved'))) { ui.sugEdit = null; render(); }
  },
  async room(f) {
    const p = {};
    for (const [key, [col]] of Object.entries(FIELD)) { const v = parseFloat(f.elements[key].value.replace(',', '.')); p[col] = Number.isFinite(v) ? v : null; }
    p.notes = f.elements.notes.value.trim().slice(0, 400);
    await adminDo(() => api.updateRoom(f.dataset.id, p), t('saved'));
  },
  async planAdd(f) {
    const md = ui.modal, room = roomById(ui.planRoom), kind = md && md.type;
    if (!room || !KINDS[kind]) return;
    const typed = f.elements.name.value.trim().slice(0, 60), nx = nextOfKind(kind), name = typed.length >= 2 ? typed : nx.name;
    const { geo, items, projs } = planItems(room), [fw, fd] = FOOT[kind] || [1.5, 1.2], twin = items.find((x) => x.key === kind), it = placeAt({ fw, fd }, 0, 0, twin ? twin.r : 0);
    const sp = projSpot(geo, items, projs, it), at = sp || { x: 0.3, y: 0.3, r: 0 };
    if (md.mode === 'real') {
      const id = nx.id;
      const ok = await adminDo(async () => { await api.addMachine({ id, name, category: KINDS[kind][2], room_id: room.id }); await api.moveMachines([{ id, x: at.x, y: at.y, r: at.r }]); }, t('added'));
      if (ok) { ui.planSel = id; ui.modal = { kind: 'qr', id }; render(); }
      return;
    }
    const p = { id: uid(), room_id: room.id, kind, name, x: at.x, y: at.y, rot: at.r };
    if (await adminDo(() => api.addPlanned(p), t(sp ? 'projAdded' : 'projAddedTight'))) { ui.planSel = 'p:' + p.id; ui.modal = null; render(); }
  },
  async addMachine(f) {
    const name = f.elements.name.value.trim();
    let id = slugCode(f.elements.code.value);
    if (!id && name.length >= 2) id = suggestCode(name); // code left empty: make one from the name
    ui.formErr = name.length < 2 ? t('nameShort') : !/^[a-z0-9-]{2,24}$/.test(id) ? t('codeBad') : machineById(id) ? t('codeTaken') : '';
    if (ui.formErr) { render(); return; }
    if (await adminDo(() => api.addMachine({ id, name: name.slice(0, 60), category: f.elements.category.value, room_id: f.elements.room.value || null }), t('added'))) { ui.modal = { kind: 'qr', id }; render(); }
  },
};

/* ---------- events ---------- */
app.addEventListener('click', (e) => {
  // Submit buttons are handled here too, so forms work even where a sandbox blocks form submission
  // (pressing Enter in a field also arrives as a click on the form's submit button).
  const sb = e.target.closest('button[type=submit]');
  const form = sb && sb.closest('form[data-form]');
  if (form && app.contains(form)) {
    e.preventDefault();
    if (!sb.disabled && !ui.busy && FORMS[form.dataset.form]) FORMS[form.dataset.form](form);
    return;
  }
  const el = e.target.closest('[data-act]');
  if (!el || !app.contains(el)) return;
  const fn = ACT[el.dataset.act];
  if (!fn) return;
  if (el.dataset.act !== 'backdrop' || e.target === el) e.preventDefault();
  fn(el, e);
});
app.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  if (FORMS[f.dataset.form] && !ui.busy) FORMS[f.dataset.form](f);
});
app.addEventListener('pointerdown', planPointer);
app.addEventListener('keydown', planKey);
app.addEventListener('input', (e) => {
  if (e.target.id === 'sg-title') updateSimilar(e.target.value);
  if (e.target.id === 'am-name') { const c = document.getElementById('am-code'); if (c) c.placeholder = e.target.value.trim().length >= 2 ? suggestCode(e.target.value) : t('mCodePh'); }
  if (e.target.id === 'rep-q') { ui.repQuery = e.target.value; render(); }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (ui.modal || ui.suggestOpen) { ui.modal = null; ui.suggestOpen = false; ui.formErr = ''; render(); }
});
const tip = document.getElementById('tip');
function showTip(el) {
  tip.textContent = el.getAttribute('data-tip'); tip.hidden = false;
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px';
  tip.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + 'px';
}
document.addEventListener('mouseover', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el); else tip.hidden = true; });
document.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el); });
document.addEventListener('focusout', () => { tip.hidden = true; });
window.addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
window.addEventListener('hashchange', onRoute);
setInterval(() => { // keep "5 min ago" labels fresh without disturbing someone typing
  const ae = document.activeElement;
  if (!ui.boot && !ui.modal && !ui.suggestOpen && !(ae && app.contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName))) render();
}, 60000);

async function boot() {
  ui.boot = true; ui.bootErr = ''; render();
  const slow = setTimeout(() => { if (ui.boot && !ui.bootErr) { ui.bootErr = t('loadSlow'); render(); } }, 10000);
  try { await api.init(); ui.boot = false; ui.bootErr = ''; afterData(); }
  catch (e) { ui.bootErr = (e && e.message) || String(e); }
  clearTimeout(slow);
  if (ui.boot) { render(); return; }
  lastKey = '';
  onRoute();
}
boot();
})();
