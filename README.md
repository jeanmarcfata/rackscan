# RackScan MVP

A QR code on each gym machine opens a one-screen page: three one-tap reactions (**like**, **not for me**, **had to wait**) and three buttons (**report a problem**, **how to use it**, **idea for the gym**). Members also **vote on the gym's ideas**: staff put ideas to a vote, and a member's own idea goes privately to the staff. Staff get a **live dashboard**: open issues, repair cost per machine, member ratings, room constraints and printable QR stickers. All data is fictional sample data for a "Demo Gym".

| Page | Address |
|---|---|
| Ideas board (ideas up for a vote) + machine list | `/` |
| A machine page (what a QR code opens) | `/#m-lp-01` (QR codes use `#q-lp-01`, which also counts the scan) |
| Staff dashboard | `/#admin` (demo PIN **1234**) |
| Printable QR stickers | `/#qr-sheet` |

## What's in the folder

- `index.html`, `app.js`, `sample-data.js`: the app (plain HTML/JS, no build step)
- `config.js`: **the only file you edit**
- `fonts/`, `vendor/`: fonts and libraries, bundled so nothing loads from third parties
- `supabase/setup_fr.sql` / `setup_en.sql`: the database for live mode (French or English sample texts)
- `tools/make-sql.js`: rebuilds the SQL files if you change `sample-data.js` (`node tools/make-sql.js`)

## 1 · Put it online with GitHub Pages (free, ~5 min)

1. On github.com: **New repository** → name `rackscan` → **Public** → Create repository.
2. Click **uploading an existing file**, drag in **everything inside this folder** (files and folders), then **Commit changes**.
3. **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → **Save**.
4. After about a minute the site is live at `https://YOUR-USERNAME.github.io/rackscan/`.

At this point it runs in **demo mode**: sample data, and every browser keeps its own copy. It's fine for clicking through, but a report sent from a phone will **not** appear on your laptop. Step 2 makes the data shared.

## 2 · Go live with Supabase (free, ~10 min)

1. supabase.com → sign in with GitHub → **New project** → name `rackscan`, pick a database password, region **Central EU (Zurich)** or the closest → Create, then wait about 2 minutes.
2. **SQL Editor → New query** → paste the whole of `supabase/setup_fr.sql` (or `setup_en.sql`) → on **line 14**, replace `staff@example.com` with your e-mail → **Run**. If Supabase warns about a destructive operation, confirm: it only drops RackScan's own tables. It should end with *Success*.
3. **Authentication → Users → Add user → Create new user** → the same e-mail + a password → tick **Auto Confirm User** → Create.
4. Copy the **Project URL** and the **publishable key** (`sb_publishable_…`, or the older "anon public" key). The **Connect** button in the top bar shows both, as does **Project Settings → API Keys**.
5. On GitHub, open `config.js` → pencil icon → paste them into `SUPABASE_URL` and `SUPABASE_ANON_KEY` → **Commit**. Wait a minute and reload the site.

The dashboard login now asks for e-mail + password, and the badge says **Live**. To add your teammate, create their user (step 3) and run `insert into admins (email) values ('their@email.com');` in the SQL Editor.

## 3 · Print the QR codes

Dashboard → **Machines & QR → Print QR stickers** (or open `#qr-sheet`) → Ctrl/Cmd+P. The codes point to the address the site is open on, so print **after** step 1. Each machine also has a **QR** button that shows a large code on screen, which is handy for scanning during a demo.

## 60-second demo

1. Laptop: open `#admin` and log in. Phone: scan the code from **Machines & QR → QR**.
2. Phone: **Report a problem** → *Missing or damaged part* → "the safety pin is missing" → Send.
3. Laptop: a notification pops up, and the report appears under *Activity* and *Needs attention*. Click **Mark fixed**, enter CHF 40, and the repair-cost chart updates.
4. Phone: **Send an idea to the gym**. It doesn't appear on the board. Laptop: **Ideas** → it's at the top, marked *Private* → **Put to a vote**. Phone: it's now on the board; upvote it. Laptop: set *Planned* + write an answer. The member now sees the gym's answer on the board.

Demo mode trick: in **one browser with two tabs** (machine page in one, dashboard in the other), live updates work without Supabase.

## Good to know

- **Anonymous members.** A random ID stored in the phone's browser limits each person to one vote (clearing the browser resets it). RackScan's tables store no names, e-mails or IP addresses.
- **Security.** The publishable key is meant to be public. The rules in the SQL file decide what anyone can do: members can only add reports, ideas, ratings, waits and votes; they see only the ideas staff put on the board, and vote only on those. Only e-mails listed in the `admins` table can change statuses, costs, machines or rooms.
- **Live updates** use Supabase Realtime. If it's unavailable, the dashboard re-syncs every 15 s (the badge shows *Sync every 15 s*).
- **"Had to wait" button (added Dec 2026).** If your Supabase project was set up before this, run `supabase/add_waits.sql` once in the SQL Editor. It adds the new table and keeps all your data. Until then, members still see "Noted, thanks" (the tap isn't saved), the dashboard shows a reminder instead of the waiting charts, and the cost-vs-value chart uses older data (likes since the start, waits 30 days). Each phone counts once per machine per hour, and only staff can read the totals.
- **Ideas board (added Dec 2026).** Staff propose ideas or put a member's idea to a vote; members see and vote only on those. A member's own idea reaches only the staff. If your Supabase project was set up before this, run `supabase/add_ideas_board.sql` once in the SQL Editor: it keeps all your data, and ideas already posted stay on the board.
- **Free projects pause** after a week without activity. Open the Supabase dashboard and click **Restore** the morning of a demo.
- **Re-running the SQL** resets all data to the sample data. Staff e-mails are kept.
- **Change the name** with `APP_NAME` / `GYM_NAME` in `config.js`. Change the sample machines and texts in `sample-data.js`.
- **Run locally:** `python3 -m http.server` in this folder, then open http://localhost:8000.
