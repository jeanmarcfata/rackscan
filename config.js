/* RackScan settings: the only file you need to edit.
   Leave SUPABASE_URL empty to run in DEMO MODE (sample data kept in each browser).
   Fill in SUPABASE_URL and SUPABASE_ANON_KEY to go LIVE (shared data, live dashboard).
   See README.md for the 10-minute setup. */
window.RACKSCAN_CONFIG = {
  APP_NAME: 'RackScan',
  GYM_NAME: '',             // e.g. 'Fitness Lausanne' (empty = "Demo Gym")
  SUPABASE_URL: 'https://utflktptehyjkzzglisb.supabase.co',         // e.g. 'https://abcdefghijkl.supabase.co'
  SUPABASE_ANON_KEY: 'sb_publishable_TRke9WeZqd-nw4-vx6R__w_iGXYwNNX',    // Supabase → Project Settings → API Keys → publishable (or anon public) key
  PUBLIC_URL: '',           // optional: address used inside QR codes (empty = this site's address)
  DEMO_PIN: '1234'          // staff PIN, demo mode only
};
