# WildSummons

> **"They are the app. We are the phone."** *(One universal addon that connects to multiple summon networks at once.)*

A lean, clean-room, MIT-licensed universal summoning addon for *World of Warcraft: Forever* (`1.60.1`, `Interface: 16001`). WildSummons is a renamed copy of [OpenSummons](https://github.com/JustBenji/OpenSummons) (MIT License).

WildSummons lets riders and warlock drivers see, compare, and coordinate summons across multiple independent addon networks and public chat in one fair, transparent window — with **zero VIP overrides, zero hardcoded players, and zero hidden routing**.

## Download & Install

- **Build:** v0.6.0
- **GitHub download:** [WildSummons-0.6.0.zip](https://github.com/uncle-bone/WildSummons/releases/download/v0.6.0/WildSummons-0.6.0.zip)
- **Latest release:** https://github.com/uncle-bone/WildSummons/releases/latest
- **Local folder (install):** `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\WildSummons` (default WoW path; use `<WoW>\_forever_\Interface\AddOns\WildSummons` for a custom install)
- **Local folder (this repo):** `WildSummons/`

Extract the ZIP so the folder is `Interface\AddOns\WildSummons\WildSummons.toc`, then run `/reload` in game.

- **Repository:** https://github.com/uncle-bone/WildSummons
- **Upstream:** https://github.com/JustBenji/OpenSummons
- **Specs:** [FAIRNESS.md](FAIRNESS.md) · [docs/PROTOCOL.md](docs/PROTOCOL.md) · [docs/ADAPTERS.md](docs/ADAPTERS.md)

## What Changed From OpenSummons

- Addon folder and TOC: `WildSummons/` and `WildSummons.toc` (was `OpenSummon/` and `OpenSummon.toc`).
- Saved variables: `WildSummonsDB` (was `OpenSummonDB`).
- Global table, frame names, and keybinds use the `WildSummons` prefix (for example `WildSummonsCastButton` and `WILDSUMMONS_TOGGLE`).
- Slash commands: `/wsum`, `/wildsummon`, `/wildsummons` (was `/os`, `/opensummon`, `/opensummons`). `/ws` belongs to WildSpark, so WildSummons does not register it.
- UI text, packaging metadata, docs, and tests use the WildSummons name.
- Releases: the `Release` workflow builds `WildSummons-<version>.zip` from `v*` tags and publishes it on GitHub Releases.
- UI reskin (v0.4.6): WildAuras-style theme — deep navy panels, cyan/violet/gold accents, Barlow + Rajdhani fonts, 9-slice buttons/cards, and fresh `logo64.tga` / `pin_drop.tga` artwork; falls back to solid backdrops when slice margins are unavailable.
- Channel safety (v0.4.6): 1.x clients default to the 10-channel limit (modern clients 20), pending join requests count against the cap for 4s, channel-limit message detection is wider, and Wuber scans stop when the cap is reached.
- Channel cap fix (v0.4.7): a pending join reservation no longer reports a real cap hit, so adapters cannot shrink `OS.channelCap` below the client's real channel limit; `JoinChan` now returns `channel_pending` while reservations fill the cap, and tests cover 1.x 10-channel detection, reservation expiry, and cap messages.
- Button polish (v0.4.7): Summon/CTA buttons keep their two-line label positions on hover and press; dead theme code was removed.
- Login and channel safety (v0.4.8): network joins to global channels wait 30 seconds after `PLAYER_LOGIN`. Joins never replace an in-use channel such as `/1` General; WildSummons uses placeholders to skip open gaps and adds the new channel above the highest in-use channel (for example `/9` after `/1`-`/8`). Network adapters and the `Fix` button wait while the login delay is active.
- UI and map fix (v0.4.8): 9-slice textures now fill their buttons and cards, so panels are no longer transparent or offset, with a corrected backdrop tint. The Ride tab `Map` view uses the bundled `Media/mini_azeroth.tga` map when the client map API is missing.
- Auto-install (v0.4.8): every build is copied into the local WoW folder `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\WildSummons`. Run `/reload` in game after a new build is installed.
- Channel cap fix (v0.4.9): WoW Forever 1.60.1 allows 20 chat channels. WildSummons now reads the client limit (`Constants.ChatFrameConstants.MaxChatChannels`, 20 on 1.60.1) instead of assuming the old 1.x limit of 10, so it no longer reports full channel slots at 10/10 while the client still has free slots. Old 1.12 clients keep the 10-channel limit.
- Slash command fix (v0.5.0): the main command is now `/wsum` because `/ws` is used by WildSpark. `/wildsummon` and `/wildsummons` still work.
- Single-channel cleanup (v0.5.0): WildSummons now leaves extra network channels. OPENSUM keeps one channel. Wuber and Wyft keep the live channel and at most one fallback (next) channel. Old leftover network channels are removed on login. Disable networks you do not use in the Networks tab to join fewer channels.
- Update notice fix (v0.6.0): the "newer version" message was leftover upstream OpenSummons text that mentioned CurseForge. WildSummons has no CurseForge project ID. The peer-version notice now links GitHub Releases: https://github.com/uncle-bone/WildSummons/releases/latest.
- Mage tab (v0.6.0): scans existing Public Chat (Trade, Services, Say, Yell) for mage food, water, and portal ads, including Wuber Eats-style ads. Pick Food & Water or Portals, choose Food / Water / Both, stack count (1-6), and portal city, then click `Order` to whisper the mage. An order tracker shows the active whisper and marks it `Replied` when the mage whispers back. Offers expire after 10 minutes. No new chat channel is joined and no new channel is auto-enabled.
- ESC close (v0.6.0): pressing `ESC` closes the WildSummons main window.
- Wuber channels (v0.6.0): if the separate Wuber addon is loaded, its own live, next, and copy channels remain open because Wuber manages them. WildSummons does not join or remove those channels while Wuber is loaded. Disable the Wuber addon and `/reload` to let WildSummons manage Wuber channels and keep fewer channels open.
- Performance (v0.4.6): World Map Pins refresh every 1s (was 0.5s) and connection diagnostics refresh every 10s (was 5s); timers, caches, and tickers were audited.
- Upstream sync (v0.4.6): includes all upstream OpenSummons v0.4.5 changes (latest upstream release).
- The `OPENSUM` v1 wire protocol is unchanged (prefix `OPENSUM`, channels `OpenSummonA` / `OpenSummonH`), so WildSummons shares the native network with OpenSummons users. Do not run OpenSummons and WildSummons at the same time: both listen on the same addon prefix and channels.

## Why WildSummons Exists

1. **Universal ("Phone + Pluggable Apps"):** Runs its own open `OPENSUM` protocol and loads pluggable network adapters — including clean-room read/write bridges to `WUBER` (with dynamic overflow channel discovery), **Wyft** (`WYFT`, supporting `0c` Free rides and `WyftRide*`/`WyftNet` channels), and **The Summoners Union** (`SUMUNION`, MIT License, Copyright (c) 2026 OrganicCarrots), public chat parsing, plus stubs for future adapters.
2. **Provably Fair (Zero-VIP):** Every player's sort position comes strictly from transparent, client-side rules in [FAIRNESS.md](FAIRNESS.md), enforced by automated tests.
3. **Lean & ToS-Safe:** WildAuras-style UI with original emblem/pin art and bundled theme media (`logo64.tga`, `pin_drop.tga`, 26 theme TGAs (9-slice panels/buttons, rings, glows), 4 OFL fonts — Barlow/Rajdhani; ~1.6 MiB total, no external libraries). Protected actions — casting *Ritual of Summoning*, opening Trade, kicking, and posting `/Services` ads — always require a real player click. Default-ON convenience helpers (`autoInvite`, `autoAcceptInvite`, `autoKickAfterThanks` after clicking `Thank & Finish`) plus opt-in `autoLeaveOnCancel` (default OFF), automated Wuber whisper discovery (`<= 12/min`), whisper `Q` replies, bounty whispers, and opt-in `Whisper-Back /Services` are documented openly below.

## Features

- **Ride tab:** Three-mode chooser (`List` | `Map` | `Quick Ride`), `Where to?` search + `X` clear, `Refresh` button, scrollable deduplicated driver list (mouse wheel + scrollbar), cropped Azeroth hub map, `Quick Ride` (5 tries, 6s failover; Free `0c` Choice 1 or dynamic `10s..2g` curve) vs normal `QuickBook` (3 tries), `Request a Ride` bounty card, World Map Pins with solid popover, active ride banner (`Cancel` + 5-step `StepBar`), bottom `WildSummonsRideActionBtn`, and detached `WildSummonsRiderHud`.
- **Drive tab:** Shift Setup (`Destination`, `Current Location`, `Price`, `Note`, `Quick Rides` opt-in, `Whisper back` opt-in), 3-slot Clicker Crew with Friends/Guild pre-invite status + `Invite Crew`, and `Start Summon Service` / `Return to Mini HUD`.
- **Driver Mini HUD & Queue Drawer:** Shift controls (`Pause`/`Resume`, `Stop Service`, `Post Ad` with `Wait MM:SS` cooldown, `Whisper: ON/OFF`, `QR: ON/OFF`, `Reachability` badge), 5-step `StepBar`, and 3-row scrollable `WildSummonsQueueDrawer` (`Accept`/`Decline`/`Block`, `Invite`/`Whisper`/`Decline`, `Paid`/`Trade`/`Kick`, `Done`/`Whisper`/`Kick`).
- **Combat-safe Summon Button & Keybinds (`Bindings.xml`):** `WildSummonsCastButton` (`UIParent` `SecureActionButtonTemplate`) stays shown while driving or paused (deferred to `PLAYER_REGEN_ENABLED` if toggled in combat), handling `invite` (including 5s Quick Ride accept), `summon` (with `/p` or `/ra` callout trimmed to `<= 255` bytes), `thanks` (`/w` + `/uninvite` when `autoKickAfterThanks` is ON), `wait`, and `idle`. Bindable under *ESC -> Key Bindings -> AddOns -> WildSummons*.
- **Networks tab:** 8 adapter rows (`OPENSUM` native `[OS]`, `WUBER` bridge `[W]` with live channel status, `Wyft Bridge (WYFT)` `[Y]` with live channel status, `Summoners Union` clean-room `SUMUNION` bridge `[U]` with `SummonersUnion` channel status, `PublicChat` with `Ads` / `/Services` counts, plus disabled-by-default stubs for Demon Dash, Odd Jobs, and MUBER Forever) and per-row one-click `Fix` buttons. Header status button opens `WildSummonsReachModal` diagnostics. Use `/wsum fairness` for ignored-VIP counts.
- **Mage tab:** `Food & Water` and `Portals` modes. Food orders pick `Water` / `Food` / `Both` and 1-6 stacks; portal orders pick a city. Lists live chat offers with seller, detail, and price (sorted by lowest price, then newest), and each row has an `Order` button that sends a whisper. Shows the active order with a `Clear` button. Reads existing chat only — joins no new channel.
- **Blocklist & Settings tabs:** 6 top-level tabs (`Ride`, `Drive`, `Mage`, `Networks`, `Blocklist (N)`, `Settings`). Blocklist manages local silent-drop rider/driver blocks and `Clear Let-Downs`. Settings includes `Auto-Invite Riders`, `Whisper-Back /Services`, `Auto-Thank Driver (Rider)`, `Alert Sounds & Flash`, `Auto-Pause Driver Shift`, `Auto-Leave Party on Cancel`, `Party Callout in Macro`, `Show Minimap Button`, `Show World Map Pins`, `Realm Ruleset` (`Auto` / `EU-PvE..US-HC`), `Seats Mode` (`Auto`/`Raid`/`Manual` + count), `Min Shards`, `CD(s)` (`300..1800s`), `Whisper word`, ad/party templates, local ride/summon history (saved in `WildSummonsDB`), `Save Settings`, and `Test Mode (UI Sandbox)`.
- **Minimap Button & Slash Commands:** Live numeric badge (queue count when driving, else open drivers), border pulse on driver queue or rider `pendingInviteFrom`/`pendingSummon`, right-click for `Settings`, and `/wsum` / `/wildsummon` / `/wildsummons`: `show`, `toggle`, `ride`, `qb`, `locations`, `map`, `drive`, `mage`, `mini`, `reach`, `resize`, `testmode`, `mappins`, `networks`, `blocklist`, `block`, `settings`, `config`, `minimap`, `fairness`, `open`, `available`, `pause`, `resume`, `close`, `unavailable`, `status`. Press `ESC` to close the main window.

## Safety Note on Other Addons

Before installing other third-party summoning addons (such as community-linked forks or *Summoners Union* packs), always inspect `.toc` and `.lua` files for unexpected external scripts, unverified trade hooks, or auto-whisper spam. In accordance with Blizzard's Terms of Service (ToS) and UI Add-On Development Policy, WildSummons never automates trades or protected actions and never calls `AcceptTrade`, `SetTradeMoney`, `PickupTradeMoney`, `AddTradeMoney`, or `RunMacroText`. WildSummons' built-in clean-room `SUMUNION` adapter connects over `SUMUNION` without requiring the Summoners Union addon, ignores `F/R/X/Y/B/Q` flag packets (no auto-blocklist), never sends `1~Q~`, never reads `_G.SummonersUnionDB`, and disables Quick Ride on `SUMUNION`.

## Install / Deploy

- **Players:** Download the ZIP and install path from [Download & Install](#download--install) above, extract it into `<WoW>\_forever_\Interface\AddOns\` so the local folder is `Interface\AddOns\WildSummons\`, then run `/reload` (or restart WoW). No CurseForge project ID is set; the upstream ID belongs to OpenSummons.
- **Developers (`deploy.ps1`):** Note that `scripts\deploy.ps1` **deletes all existing files** in the target `WildSummons` folder before copying, and `-TargetDir` must end with `\WildSummons`:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\deploy.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\deploy.ps1 -TargetDir "<WoW>\_forever_\Interface\AddOns\WildSummons"
```

Run `/reload` in-game after deploying, because the game keeps the old build loaded until the UI reloads.

## Verify Locally

Requires **Python 3** and **Node.js**:

```powershell
cd tests
npm install                      # Installs fengari for the Lua test runner
cd ..
python tests\fairness_audit.py   # Static zero-VIP, ToS-API, TOC, and byte-budget checks
node tests\run_lua_tests.mjs     # Fengari Lua 5.1 unit & multi-client integration tests
```

## Release Checklist (Every Build)

1. Bump the version in `WildSummons/WildSummons.toc` and `OS.VERSION` in `WildSummons/Core/Init.lua`; they must match.
2. Update the **Build** version, **GitHub download** link, and **local folder** lines in the top [Download & Install](#download--install) section of this README.
3. Commit, tag `v<version>` on `main`, and push the tag. The `Release` workflow runs the checks, verifies the tag against the TOC version, builds `WildSummons-<version>.zip`, and publishes the GitHub release with the download link and local folder in its notes.
4. The `Release` workflow updates the GitHub repository description (About) with the new build version, download link, and local folder when the `REPO_ADMIN_TOKEN` secret is set. That secret must be a personal access token with Administration write access. Without the secret, update the GitHub description manually.
5. Run `scripts/deploy.ps1` to copy the new build into `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\WildSummons`, then tell the user to run `/reload` in game.

## License

MIT — see [LICENSE](LICENSE). WildSummons is a renamed copy of [OpenSummons](https://github.com/JustBenji/OpenSummons) (MIT License, Copyright (c) 2026 OpenSummon Contributors); the original copyright notice is kept in [LICENSE](LICENSE). Upstream built OpenSummons from scratch as a clean-room implementation. No source code, media, or localization tables are copied from Wuber, The Summoners Union (MIT License, Copyright (c) 2026 OrganicCarrots), or any GPL-3.0 addon.
