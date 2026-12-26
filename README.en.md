<h1 align="center">🌀 Liko-HSC — Hypnotic Slave Club</h1>
<h3 align="center">Immersive hypnosis visuals and sounds</h3>

<p align="center"><a href="README.md">繁體中文</a> · <b>English</b></p>

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.2-purple.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)
![BondageClub](https://img.shields.io/badge/BondageClub-Compatible-pink.svg)
![Languages](https://img.shields.io/badge/i18n-11%20languages-blue.svg)

</div>

A Bondage Club UserScript that plays immersive hypnosis visuals and sounds on `[Voice]` messages or custom trigger words. Accumulated hypnosis reaching 100% puts you into a **hypnotic state**, and others you allow can edit your hypnosis texts from your profile.

---

## ✨ Features

### 🔊 Voice Hypnosis
Triggered by `[Voice]` messages or custom trigger words from anyone in chat or whispers; the whitelist controls remote editing permissions.

- **Visuals**: pink flash, hypnotic spiral, concentric waves, screen distortion, vignette, floating text, breath particles, fading-in messages, and a **climax effect** (screen shatter, flash and shake; on real orgasm only or on every trigger).
- **Character**: expression switching (up to 10 sets, 4 built in, editable) and status emotes.
- **Sound**: four sound categories (off by default), using presets or your own files. The button at the top right of the settings page sets HSC's own volume (50% by default, independent of BC) or mutes it.
- Intensity 0.1–3.0, optional centred headshot mode, and arousal / hypnosis gain per trigger.

### 🕯 Daily Interference
Light hypnosis effects on a timer (every 1–99 minutes) without any trigger word: smoke, breath, floating text, ghost figure, figure blur, sound, fading-in messages and chat log blur, each toggleable.

### 🌀 Hypnotic State
- **Hypnosis level 0–100**: voice and daily effects add to it; it drops by 1 every 12 seconds; 100% puts you under.
- **Timed wake-up**: 15–99 minutes (or disabled, leaving only the wake word). Triggers while under can extend it by 10–990 seconds. Others saying a wake word wakes you, and `/hsc wake` always works.
- **Effects** (each toggleable): world blur and tint, forehead talisman, face and name censoring, a watching crowd, others' chat or whispers as floating text, smoke over messages, vague join/leave notices, hypnotic orgasm.
- **Speech interception**: while under, your speech first shows a "thinking" action, then randomly says nothing, says it late, is replaced with a hypnotic response, or turns into a masturbation activity. Allowed phrases are never intercepted.
- **Visible to others**: a progress orb, talisman and countdown above your head.

### ✍ Remote Editing
Open the HSC button on another player's profile to add or remove their hypnosis texts, status messages, trigger words, wake words, responses and allowed phrases, according to their permissions (self only / whitelist / everyone, per category).

### ⚙ Settings & Panel
- **BC Preferences → HSC** for all settings; `/hsc show` opens a quick panel in chat.
- Settings sync with your BC account and can be exported or imported as JSON (excluding language, volume and uploaded sounds). People you allow (your owner by default) can also export and import your settings from your profile. Uploaded sounds stay in browser IndexedDB.
- The whitelist accepts member numbers and `$owner`, `$lover` (including [AFC](https://github.com/awdrrawd/BC-AFC) lovers), `$friend`, `$white`.

### 🌐 Languages
Traditional Chinese, Simplified Chinese, English, Japanese, Korean, German, French, Spanish, Vietnamese, Russian and Ukrainian. Follows the game language by default.

---

## 💬 Commands

| Command | Description |
|---|---|
| `/hsc help` | Show help |
| `/hsc setting` | Open the settings page |
| `/hsc show` | Show the chat room panel |
| `/hsc test [text]` | Trigger a voice effect now |
| `/hsc climax` | Test the climax effect |
| `/hsc wake` | Wake up immediately |

---

## 📦 Installation

| Method | Steps |
|---|---|
| **Tampermonkey / Violentmonkey** | Install **[loader.user.js](https://awdrrawd.github.io/BC-HSC/loader.user.js)**; it always loads the latest build from GitHub Pages |
| **Browser console** | In BC, press F12 → Console and paste the line below ([bcModSdk](https://github.com/Jomshir98/bondage-club-mod-sdk) is built into BC since R128) |
| **Bookmarklet** | Use the bookmarklet below |

```javascript
import(`https://awdrrawd.github.io/BC-HSC/assets/main.js?v=${Date.now()}`);
```

**Bookmarklet**: Create a bookmark and paste the whole line below into its URL field. Click it once BC is open (click again after a reload).

```javascript
javascript:(function(){import('https://awdrrawd.github.io/BC-HSC/assets/main.js?v='+Date.now());})();
```

Optional compatibility: BCX, LSCG, [AFC](https://github.com/awdrrawd/BC-AFC), WCE.

---

## 🌐 Help Translate

To fix or add translations, edit them in the **[HSC Translation Studio](https://awdrrawd.github.io/BC-HSC/Translation/)** and open a PR:

1. Pick the target language and edit (keep placeholders such as `{v}` and `{0}`).
2. Click “Copy file content”.
3. Click “Open PR on GitHub”, select all in the GitHub editor, paste, then **Propose changes** → **Create pull request** (GitHub forks the repo for you if needed).

A brand-new language also needs registering in `src/expansion/i18n.js` (`T_LANGS`, `HSC_LANGS`, name and flag) and in `Translation/index.html` (`HSC_LANGS`).

---

## 🛠️ Development & Local Testing

Sources are ES modules in `src/`, bundled by Vite into a tiny `dist/assets/main.js` entry and `app.js`. Pushing to `main` runs the checks and deploys to Pages.

### Requirements
Node.js `^20.19.0` or `>=22.12.0` (CI uses Node 24), Git, and a browser with Tampermonkey or Violentmonkey.

### Test in game

```bash
git clone https://github.com/awdrrawd/BC-HSC.git
cd BC-HSC
npm ci
npm run dev
```

`npm ci` installs exactly what `package-lock.json` lists. `npm run dev` copies assets and dictionaries, builds once, then runs `vite build --watch` and a preview server on `http://localhost:5174` (on Windows you can run `run_dev.bat`).

1. Keep `npm run dev` running.
2. Open `http://localhost:5174/loader.local.user.js` to install the local loader, and **disable the release loader** (if both run, only the first one takes effect).
3. Reload the BC tab. Allow local network access if the browser asks.
4. `[HSC] ✅ 初始化完成` in the console means it is running; `window.Liko.HSC.diag()` shows ignored error counts.

Notes:
- Changes under `src/` rebuild automatically; just reload BC. Changes under `Translation/` or `Assets/` need `npm run dev` restarted.
- Images and sounds are **loaded from the `main` branch on jsDelivr first**; local asset edits are only used if the CDN fails. Dictionaries come from the local server.

### Before committing

```bash
npm run lint        # ESLint, zero warnings allowed
npm test            # error handling, storage safety, lifecycle, settings, expressions, security, BC compat, translations
npm run build       # writes dist/ (not committed)
npm run check       # all three (what PR CI runs)
npm run check:i18n  # verify the shared i18n engine copy
```

### Compare against BC sources

```bash
# macOS / Linux
BC_SOURCE_DIR=/path/to/BondageClub npm run check:bc
```
```powershell
# Windows PowerShell
$env:BC_SOURCE_DIR="C:\path\to\BondageClub"; npm run check:bc
```

### Translation tool locally

Run `npm run dev` and open `http://localhost:5174/Translation/index.html`.

---

The plugin version comes from `package.json`; loader versions are independent and change only when loading changes.

Public API: `window.Liko.HSC` (`trigger`, `test`, `runDepth`, `command`, `hypno`, `isForced`, `wake`, `getConfig`, `save`, `reload`, `exportSettings`, `importSettings`, `expressions.getState`…).

## 📚 Documentation

Maintainer notes (Chinese) are in **[docs/](docs/README.md)**; see also the [interactive architecture map](https://awdrrawd.github.io/BC-HSC/docs/hsc-architecture.html).

## 📄 License

MIT License © Likolisu. Please include a link to the source or keep the copyright notice when reusing code.

🐾 Made with 🐾 by **Likolisu**
