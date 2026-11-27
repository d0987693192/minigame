# Vườn Tài Lộc v3 (3D) — `vuon-tai-loc-v3.html` (current main demo)
A single self-contained HTML file (Three.js r149 is inlined). It runs offline; only the Google Fonts need a network connection.

## Source and build
- **Source:** `v3/`
  - `index.html` (CSS + HUD)
  - `core.js` (data, simulation, league)
  - `icons.js` (unified icon set)
  - `scene.js` (3D scene)
  - `ui.js`
  - `arcade.js` (Hứng Tiền)
  - `boot.js`
  - `data.js` (quiz + market lessons)
  - `lib/three.min.js`
- **Build:** `powershell -ExecutionPolicy Bypass -File v3\build.ps1` produces `vuon-tai-loc-v3.html`.

## Visual style
Original "cozy 3D toy" garden inspired by the general style of the reference image. All characters and assets are new designs for Meey.
- **Ground:** two-tone tiles, sand path, rounded soil beds.
- **Props:** Meey house (shop), well (water time slots), mailbox (missions), wooden sign (league), lamps that light up at night.
- **Mascot:** Heo Meey, which walks around and goes to water trees with you.
- **Light and weather:** the sun follows GMT+7 time and shadows move with it. There is rain, fireflies at night, butterflies, a tilt-shift blur and a vignette.
- **Game UI:** chunky buttons, one unified SVG icon set (no emoji), Baloo 2 + Nunito fonts.

## Performance
- Static decorations are merged into InstancedMesh batches, and geometry segments are reduced.

## URL parameters
- `?token=..&name=..` — log in from the app
- `sample=1` — sample garden
- `h=21` — time of day
- `w=rain` — weather
- `tree=1` — select a tree
- `visit=2` — open a friend's garden
- `open=league|missions|shop|arcade`
- `ms=quiz`
- `play=1`
- `lg=up|down`
- `week=up|down`
- `nomodal=1`

---

# Vườn Tài Lộc v2 — `cay-tai-loc.html` (2D SVG version)
The v1 file is kept as `cay-tai-loc-v1.html`.

## Garden
- 6 plots. Plots can be unlocked with coins.
- 5 tree species: Kim Tiền, Mai Vàng, Đào Hồng, Tùng La Hán, and Cây Vàng Meey (investors only).
- Each species has its own speed, fruit value and type of lucky money.

## Sky and weather
- Sun, moon, stars, clouds, fireflies and butterflies all follow the time in GMT+7.
- Weather changes every 3 hours and depends on the season:
  - sunny: +20% growth
  - very hot: soil dries twice as fast
  - rain: waters the trees automatically
  - cloudy, windy
  - night: −40% growth

## Tree health and growth
- **Health:** soil moisture drops about 3.4% per hour.
  - Below 35%: short of water, growth −60%.
  - Below 12%: wilting. The tree stops growing, gives no lucky money, its leaves turn yellow and fall, and warnings show.
- **Growth speed:** species × weather/time of day × water × nutrition × growth booster (x2 for 2 hours).
- **Zoom:** tap a tree to zoom in (other trees fade). Supports pinch, drag, mouse wheel and the +/−/⤢ buttons.

## Other features
- **Actions:** each one has an animation (watering can, fertiliser sack, booster aura). Also: water the whole garden, harvest all, three water time slots, and a shop.
- **Friends:** visit their gardens, water their trees for them, pick up fallen lucky money, send a like.
- **Rankings:** avatar frames depend on the garden (Diamond, Gold, Green, Wilted). There are three boards: Group, Best Gardens, Friends.
- **Missions:**
  - Daily missions and a 7-day check-in.
  - A finance quiz: 5 questions a day from a bank of 18.
  - Market lessons (6 articles) with a quiz question.
  - Meey tasks: investing gives 3 boosters and unlocks Cây Vàng.
- **Hứng Tiền:** hand-drawn graphics (coins, notes, gold bars, red envelopes, bombs…), a city skyline background that follows the time of day, particle effects, a 3-2-1 countdown, a combo bar, and a 3-star rating.
- **⚙️ Demo controls (header):** change the time and weather, wilt the trees, load a sample garden, fast-forward 6 hours, add resources, reset.

## URL parameters
- `?sample=1` — sample garden
- `&h=21` — time of day
- `&w=rain` — weather
- `&tree=1` — focus a tree
- `&visit=2` — open a friend's garden
- `&tab=vLeague`
- `&ms=quiz`
- `&nomodal=1`

---

# Cây Tài Lộc v1 (archived as `cay-tai-loc-v1.html`)
A tree-care game combined with weekly competition. It includes a reskinned version of Hứng Tiền.
- **Tabs:**
  - Cây: water, fertilise, pick lucky money, water friends' trees.
  - Hứng Tiền.
  - Giải đấu: weekly league of 30 players, Bronze → Diamond.
  - Nhiệm vụ: 7-day check-in, daily missions, Meey tasks.
- **Testing:** `cay-tai-loc.html?token=abc&name=Dung&xp=1300` shows a fully bloomed tree. Add `&tab=vLeague`, `vTask` or `vGame` to open a tab, or `&play=1` to start a game.
- **Bridge events:** `level_up`, `game_over`, `open_feature` (`window.MeeyApp` / `webkit.messageHandlers.meey` / `ReactNativeWebView`).

---

# Hứng Tiền — Mini game demo (LeenApp / Telegram)

A single file, `index.html`, with no libraries and no build step. It runs in any browser, in a WebView and as a Telegram Mini App.

## Run it
- Double-click `index.html`, or open it on a phone.
- Skip the login screen: `index.html?token=abc&name=Dung`
- Go straight into a game: add `&play=1`

## What the demo has
- A 60-second game: catch money in a basket, dodge bombs and bills, build combos, use power-ups (🧲 magnet, ⚡ x2, 🛡️ shield).
- A different challenge for each day of the week (Sun Lì Xì, Mon Săn Vàng, Tue Tốc Độ, Wed Bãi Mìn, Thu Combo Master, Fri Gió Lốc, Sat Khổng Lồ).
- A daily seed, so every player gets the same sequence of items that day.
- Three random daily missions.
- Daily and weekly leaderboards (**simulated** with bot players and localStorage).
- A "challenge friends" button that shares through the Web Share API or the clipboard.

## Linking LeenApp (for the app team)
1. **Open the WebView:** `https://<game-domain>/?token=<JWT>&name=<display name>`
   - The JWT is signed by LeenApp's backend and contains `userId` and `exp`.
   - In the real version the game sends the token to its own backend to verify it. The demo only reads it.
2. **Game → app events**, via `postMessage` as JSON `{source:"hungtien", type, data}`:
   - `linked`: `{ userId }`
   - `game_start`: `{ challenge, date }`
   - `game_over`: `{ userId, score, challenge, date, maxCombo, rewardPoints }`
   - `share`: `{ text, score }`

   Channels supported: `window.ReactNativeWebView`, `webkit.messageHandlers.leenapp` (iOS), `window.LeenApp` (Android JS interface), and `parent.postMessage` (iframe).
3. **Telegram:** if the page opens inside Telegram, it reads `Telegram.WebApp.initDataUnsafe.user` automatically. This needs the script `https://telegram.org/js/telegram-web-app.js` added.

## Still needed for the real version
- A backend (Supabase or Node) to store scores and keep a real leaderboard.
- Anti-cheat: the server should check scores (the same daily seed lets it replay or bound the possible score), rate-limit submissions and verify JWTs.
- Reward points sent to LeenApp through a server-to-server API, **never from the client**.
- Real 1-on-1 challenges (a challenge code with a shared seed).
- LeenApp's brand assets and sound.
