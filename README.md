# Little Steps

**Managing your baby's life from first breath to first step and beyond.**

A private planner and guide for both parents — from the first positive test to the toddler years. Two phones share one plan **directly**, with no accounts, no cloud and no servers. Data lives only on the phones you choose.

## What's inside

| Tab | What it does |
| --- | --- |
| **Today** | Pregnancy week and day, baby's size, days to go (or baby's age once born), next visit, today's feeds and diapers, tools |
| **Guide** | Short, plain steps for both parents: first steps, checkups and tests, warning signs, labor, diapers, feeding, safe sleep, bathing, soothing, when to call the doctor, car seats, mom's recovery, dad/partner tips, milestones, solids, babyproofing, teeth. Searchable. |
| **Visits** | Prenatal, postpartum and well-baby checkups. One tap adds the usual schedule as "to book" reminders; mark them booked, add questions to ask, notes, add to the phone's calendar |
| **Places** | Map of the OB, hospital, pediatrician, pharmacy and more, with call and directions buttons; contacts (grandparents, babysitter…); emergency numbers |
| **Log** | Feeds (bottle, breast with timer, solids), diapers, sleep timer, pumping, medicine, temperature, growth, notes |

**Pregnancy & birth tools:** It's time (Google Maps directions from where you are to your chosen hospital, call and text buttons), contraction timer, kick counter, birth plan builder (share or print), baby name list both parents rate, hospital bag.

**Baby tools:** growth chart on WHO percentile curves, shots & health record, new foods and allergen tracker, breast milk stash with storage times, Firsts memory book with photos (photos sync phone to phone too), milestones, medicine timer showing when the next dose is allowed.

**Family tools:** shared to-dos, mom's health log (blood pressure alerts, symptoms, mood), babysitter card to share, baby essentials by age, after-birth paperwork with due dates, babyproofing, emergency numbers.

**Comfort & privacy:** PIN lock, dim red night mode, backup reminders, feeding and medicine reminders (Android app). Tip jar in Settings (PayPal, Cash App).

**Up to 6 children:** twins, triplets, or siblings added over the years. Each child has a name, color, due or birth date, gender (Boy or Girl — can be added before the due date and changed only once), their own log, milestones and checkups; switch between them with the chips at the top. Twins with the same due date share mom's visits and can be marked born together.

**Shop links:** checklist items you might buy (car seat, diapers, bottles, babyproofing gear…) have an Amazon Shop link with the Associates tag. Any item a parent adds gets one too, and a pasted Amazon product link is tagged automatically. All Amazon links go through `www/js/shop.js`; the tag lives in `www/js/config.js`. As an Amazon Associate I earn from qualifying purchases.

**How-to tour:** a 12-step walkthrough opens the first time the app starts; re-open it from Settings → How to use the app, or the Guide tab.

**Tools:** contraction timer with a 5-1-1 check, kick counter, hospital bag and before-baby checklists, CDC milestone checklists, emergency numbers.

## How the two phones sync (no servers)

1. Both phones on the **same Wi-Fi**, or one phone connected to the other's **hotspot**.
2. Phone A: **Sync → Start**. It shows a QR code.
3. Phone B: **Sync → Join**, scans A's code, then shows its own code.
4. Phone A scans B's code. The phones connect directly (encrypted WebRTC, local network only — no STUN/TURN servers are configured) and merge everything. Newest edit wins; deletions carry over.

No common Wi-Fi? **Send sync file** over AirDrop / Nearby Share / Quick Share and open it on the other phone with **Load sync file**.

The only things that touch the internet: map pictures (OpenStreetMap sees which map area is on screen, never your data), the optional "Find address on map" lookup, and links you tap (directions, CDC). The map can be turned off in Settings.

## Install

- **Android:** download [LittleSteps.apk](https://github.com/jbecher728/Little-Steps/releases/latest/download/LittleSteps.apk) on the phone and open it.
- **iPhone:** open **https://jbecher728.github.io/Little-Steps/** in Safari → Share → **Add to Home Screen**. It works offline after the first visit.

## Builds

- `.github/workflows/android.yml` builds the APK with Capacitor and publishes it as a GitHub Release on every push to `main` that changes the app.
- `.github/workflows/pages.yml` publishes `www/` to GitHub Pages. One-time setup: **Settings → Pages → Source: GitHub Actions**. (Pages on a private repo needs a paid GitHub plan.)

Run locally: `npm run serve` then open http://localhost:8080 (camera sync needs HTTPS or localhost).

## Project layout

```
www/             the app (plain HTML/CSS/JS modules, no build step)
  js/config.js   app name — rename here, in index.html and manifest.webmanifest
  js/content.js  guide text, week sizes, checkup schedules, milestones, checklists
  js/store.js    on-device data + merge rules
  js/sync.js     QR + direct WebRTC sync, sync files
  vendor/        Leaflet, QR generator, jsQR, Capacitor bridge (bundled)
assets/          Android icon and splash sources
native/bridge.js source for www/vendor/capacitor-bridge.js (npm run bridge)
```

## Medical note

General education based on ACOG, AAP and CDC guidance — **not medical advice**. Always follow your own doctor, midwife or pediatrician. In an emergency call 911.
