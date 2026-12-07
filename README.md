# AptiSchedule: Bank + SSC exam prep

An offline study app for **IBPS RRB PO/Clerk, IBPS PO/Clerk, SBI PO/Clerk, SSC CGL and SSC CHSL**.

**Online:** https://bharathkumar43.github.io/AptiSchedule/ . Sign in with your email (or Google, if enabled) and your progress is saved to your account on any device.

**Offline:** double-click `index.html` (Chrome or Edge). You don't need to install anything. Progress is saved in that browser only (no sign-in).

## Deploying (GitHub Pages + Supabase)
The site is static. **GitHub Pages** hosts the pages for free, and **Supabase** (free plan) provides sign-in and stores each user's progress.

1. **GitHub Pages:** in the repo, go to Settings → Pages → Build and deployment → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save. Every `git push` updates the site within about a minute.
2. **Supabase project:** at https://supabase.com, sign in (GitHub login works) → **New project**. Pick a name, set a database password, choose region *South Asia (Mumbai)*, and wait about 2 minutes.
3. **Database:** open **SQL Editor** → New query, paste the contents of `supabase/schema.sql`, and click **Run**. This creates the `progress` table with Row Level Security, so each user can access only their own row.
4. **Auth URLs:** go to Authentication → **URL Configuration**. Set Site URL to `https://bharathkumar43.github.io/AptiSchedule/` and add the same URL under Redirect URLs.
5. **Email sign-in:** go to Authentication → Sign In / Providers → **Email** (enabled by default).
   - Supabase's built-in mailer sends only a few emails per hour.
   - For easy sign-ups, turn **Confirm email** off, or add your own SMTP under Authentication → Emails.
   - Password-reset emails use the same mailer.
6. **Keys:** go to Project Settings → **API** and copy the *Project URL* and the *anon / public* key into `js/supabase-config.js`, then commit and push. Never use the `service_role` key.
7. **Optional, Google sign-in:**
   - Create an OAuth client in Google Cloud Console, with redirect URI `https://<your-project>.supabase.co/auth/v1/callback`.
   - Enter it under Authentication → Providers → Google.
   - Set `google: true` in `js/supabase-config.js`.

How it works:
- Progress is saved on the device right away and sent to Supabase a few seconds later. It works offline and syncs when the connection is back.
- When you return to the tab, the app picks up anything newer that you saved on another device.
- Progress saved in a browser before signing in can be copied into a new account on first sign-in.
- Signing out removes that account's copy from the browser.
- Without a config, or when opened as a local file, the app runs in this-browser-only mode.

Free-plan notes:
- A project with no activity for 7 days is paused. Restore it from the Supabase dashboard; the data is kept.
- The plan allows up to 50,000 monthly users and a 500 MB database, which is plenty here.
## Tabs
| Tab | What it does |
|---|---|
| Today | Today's study slots, your streak, mistakes due for review, a quick **My weak topics** box (type a topic name to add it, ✕ to remove it), and what your last mock said you are good at and need to improve |
| Exams & Pattern | Every stage, section, question count, marks, timing and negative marking; eligibility; selection process; links to the sources and official sites |
| Syllabus | The full topic list (76 topics), filterable by exam. Mark each topic Not started / Learning / Done, and tick it as **weak** |
| Schedule | A 16-week plan (Foundation → Advanced → Mock phase) at 4.5 hrs/day with bank and SSC weighted equally. Weak topics get 2 extra days each. Includes a typical exam calendar |
| Practice | Practise any topic, drill your weak topics, or review the mistake notebook (wrong answers come back after 1, 3, 7 and 14 days) |
| Mock Tests | Full mocks with the **exact exam timing**: same question count, same duration, the same per-section timers where the exam has them (e.g. SBI PO Prelims 20+20+20 min, IBPS PO Mains 50/45/35/45 min) or one composite timer where it doesn't (SSC Tier 1 60 min). Sectional mocks exist only where the exam times sections separately, and use that real time. An instructions screen shows the timing before the clock starts. Custom tests (your own timing) are kept for practice |
| My Progress | Accuracy by subject and topic, an all-time **good at / need to improve** report, mock score trend, the weak-topic picker, your own questions, and backup/restore |

## Performance report
After every mock and every practice set you get a report:
- **✅ You are good at:** topics at 75%+ accuracy.
- **⚠️ You need to improve:** topics under 60%, each with a one-click **+ Add to weak topics** button, what to revise, and a practise link.
- Getting there (60–74%), accurate but slow (against the exam's pace per question), and mostly skipped topics.
- A weak topic you now score well on gets a **Remove from weak** button.
- In mocks, every section also gets a verdict covering accuracy, attempt rate and speed against the real exam pace.

Weak topics you add get extra schedule days, appear in the weak-topic drill, and feed the "Only my weak topics" custom test.
| Don't Miss | Things that are easy to forget: language test, descriptive paper, CIBIL score, typing test, normalisation, documents |

## Questions
- About 455 hand-written questions across English, Reasoning (with puzzle/seating sets), Quant (DI, P&C, algebra, geometry, trigonometry), GK/GS, Banking and Computer.
- **Unlimited generated questions** for 21 topics, such as simplification, approximation, series, quadratic comparison, arithmetic word problems, inequality, coding, direction and ranking.
- Current affairs change daily, so there are no built-in questions for them. Add your own under **My Progress → My questions**.

## Keeping exam patterns current
Patterns are in `data/exams.js` (last checked December 2026). Stages marked **⚠ verify** are where coaching sites disagreed. Always check the official notification (ibps.in, sbi.co.in/careers, ssc.gov.in) and update the numbers there if they change.

## Adding questions in bulk
Add rows to any `data/q_*.js` file:
`['topic_id', 'Question?', ['opt1','opt2','opt3','opt4'], correctIndex, 'explanation', level]`
The topic IDs are in `data/syllabus.js`.

## Self-tests
Open `tests.html`, or run `node tests/run-node.js`. They check every question and run each generator 1,000 times, re-computing the answers independently. They also check that every mock can be filled with the exam's exact question count, that each full mock's total time equals the real exam duration, that each sectional mock uses its real section time, and that weak topics get extra schedule days.

## Backup
Progress lives in this browser's local storage. Use **My Progress → Export backup** regularly, and import the file on another computer.
