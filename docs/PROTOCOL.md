# WildSummons Native Protocol (`OPENSUM` v1)

Clean-room, open, plain-text addon message protocol for *World of Warcraft: Forever* (`1.60.1`). Addon folder: `WildSummons/`.

> Wire compatibility: WildSummons is a renamed copy of OpenSummons. It keeps the `OPENSUM` prefix and the `OpenSummonA` / `OpenSummonH` channel names unchanged, so WildSummons and OpenSummons peers share the same native network.

- **Addon Prefix:** `OPENSUM`
- **Protocol Version:** `1`
- **Delimiter:** `~` (`OS.Sanitize` replaces `[%c~|]` with spaces, collapses whitespace, trims, and caps each field at `64` bytes)
- **Max Payload:** `255` bytes (beacon `D` trims `note` first, then UTF-8-safely caps at `<= 250` bytes; extreme non-note field lengths can clip trailing fields)
- **Channels:** `OpenSummonH` (Horde), `OpenSummonA` (Alliance)
- **Transport Gating:** `D`, `X`, `Q`, and `W` are accepted only on `CHANNEL` or `WHISPER` (spoofed `GUILD`/`PARTY`/`RAID` packets are dropped). `CHANNEL` packets are dropped unless stripped `chanName` matches the player's faction channel (`OpenSummonA`/`OpenSummonH`) case-insensitively. Ride lifecycle packets (`R`, `A`, `N`, `C`, `P`, `S`, `L`, `Y`, and whisper no-op `T`) are accepted only on `WHISPER` with an exact 6-ASCII-letter `id`.
- **Rate Limiting:** Channel sends (`D`, `X`, `Q`, `W`) flow through `OS.ChannelOutbox` (`BURST = 6`, `RATE = 1/s`, `MAX_QUEUE = 40` drop-oldest, `2s` throttle backoff). `D` and `X` mutually cancel each other in queue; `W` coalesces by `(prefix, "W", lower(place))`. Channel `Q` replies observe a `15s` quiet window from `lastBroadcastAt` with `0.5..3.0s` jitter; `WHISPER` `Q` queries bypass the quiet window and reply synchronously via `WHISPER` `D` (`10s` per-sender / `2s` global cooldown).
- **Format:** `<kind>~1~<f1>~<f2>~...`

## Packet Types

| Kind | Direction | Fields (after `<kind>~1~`) | Purpose |
|---|---|---|---|
| `D` | Channel / Whisper (`Q` reply) | `dest~mapID~x~y~price~state~seats~queue~faction~ver~note~avgSummon~realm~quickRide~classLevel` | Driver shift beacon (15 fields). `x`/`y` are integer permille (`0..1000`); `state` is `open`/`busy`/`paused`/`offline`; `seats` blank = unknown `nil`, `0` = full; `price` in copper (`0` = `Free` on Quick Ride, else `Ask`); `avgSummon` is sent `""` and ignored on RX; `realm` is ignored on RX; `quickRide` is `"1"`/`""`; `classLevel` is `"WL:<lvl>"`/`""` |
| `X` | Channel / Whisper | `dest` | Driver shift closed (bound strictly to `CHAT_MSG_ADDON` `sender` argument) |
| `Q` | Channel / Whisper | `faction~ver` | Rider requests active beacons |
| `W` | Channel / Whisper | `place~copper~faction~minsLeft` | Ride bounty broadcast (`copper` `0..500000`, `0` cancels; `minsLeft` `1..60`). Validated and counted in `stats.rx`; no driver inbox UI yet |
| `R` | Whisper | `id~dest~price~note~ver~qrFlag` | Rider booking request (`id` = 6 ASCII letters; `qrFlag` = `"qr"` for Quick Ride, else `""`) |
| `A` | Whisper | `id~price~eta` | Driver accepts request (`price` copper, `eta` seconds) |
| `N` | Whisper | `id~reason` | Driver declines (`busy`, `full`, `closed`, `shards`, `price`, `blocked`, `combat`, `no_quickride`, `timeout`, `declined`, `kicked`, or auto-pause reason: `manual`, `dead`, `instance`, `taxi`, `afk`, `encounter`, `challenge`, `pvp`, `map`, `lockdown`) |
| `C` | Whisper | `id` | Rider cancels request (sender-verified against queued rider key) |
| `P` | Whisper | `id~position~eta` | Queue position update (sent on change or every `60s` keep-alive to refresh `QUEUE_TIMEOUT = 150s`) |
| `S` | Whisper | `id~stage[~payee~crew1..crew6]` | Ride stage update plus optional `payee` (verified trade target) and up to 6 clicker crew names (sent on `invited`, `ingroup`, `summoning`, `portal`, `paid`, `failed`) |
| `L` | Whisper | `id` | Rider confirms landed at destination (sender-verified) |
| `Y` | Whisper | `id` | Rider confirms summon dialog accepted (sender-verified) |
| `T` | Whisper | `id~...` | Legacy no-op packet (silently ignored when `id` is valid; ratings removed) |

## Ride Stages (`S`)

Numeric `STAGE_RANK` in `WildSummons/Engine/Rider.lua`:

1. `queued` (`1`) — Request sent (`R`), awaiting driver acceptance (`A`).
2. `accepted` (`2`) — Driver accepted (`A`); rider waits for party invite.
3. `invited` (`3`) — Driver invited rider (auto-invite ON by default or manual click); `S~invited` carries `payee` and `crew`.
4. `ingroup` (`4`) — Rider joined party/raid (`S~ingroup` from driver-local `"joined"`).
5. `summoning` (`5`) — Driver began casting *Ritual of Summoning* (`UNIT_SPELLCAST_START`).
6. `portal` (`6`) — Summon portal active / awaiting clickers (`UNIT_SPELLCAST_CHANNEL_START`; mapped to/from `"waiting"` on the `WUBER` bridge).
7. `summon_accepted` (`7`) — Rider clicked Accept Summon (`Y`).
8. `arrived` (`8`) — Rider zoned into destination (`L` or 3s `INTRA_SUBZONE` check).
9. `paid` (`9`) — Payment completed (`ERR_TRADE_COMPLETE`, manual `MarkPaid`, free arrival, or pre-payment).
10. `done` (`10`) — Driver marked ride complete (`S~done`).

Additional non-ranked stage strings: `failed` (spell interrupt; allows retry) and `gift` (free ride notice). Note: `summoning`/`portal` may repeat when `STAGE_RANK < summon_accepted`, and `CANCEL_SUMMON` can regress `portal` to `ingroup`.

## Blocklist Policy (`WildSummons/Core/Blocklist.lua`)

Roles are `both`, `driver`, and `rider`. Blocklists are strictly client-local and never broadcast.

- **Inbound `R` from already-blocked rider:** `WildSummons/Engine/Driver.lua` checks `OS.Block.IsBlocked(rawRider, "rider")` **before** shift state or queue checks and silently drops the request (zero wire reply, no `blockedDrops` counter).
- **Manual `Block` on an already-queued rider (`WildSummonsQueueDrawer`):** Sends `N~blocked` and removes the queue entry before adding the player locally to the blocklist.

## Fairness Design

The `OPENSUM` protocol deliberately omits every form of VIP flag, cryptographic founder proof (such as Wuber's ignored `f[25]`/`f[33]`/`f[34]`/`VG` fields), remote flag/blocklist sync (such as Summoners Union's ignored `F`/`R`/`X`/`Y`/`B`/`Q` packets), priority tier, or paid boost field. All peers carry identical wire weight. See [FAIRNESS.md](../FAIRNESS.md).

## Wuber Interop (`WUBER` v1)

See `WildSummons/Adapters/WuberBridge.lua` and [ADAPTERS.md](ADAPTERS.md) for interop with the third-party `WUBER` addon (slots `1..400` / rounds `1..34`, ruleset codes `A..J`, skipping outbound Wuber beacons below `1g` / `10000` copper, and stripping VIP fields `f[25]`, `f[34]`, `Q f[3]`, and `VG`).

## Summoners Union Interop (`SUMUNION` v1)

Clean-room interop with **The Summoners Union** (`SUMUNION`, MIT License, Copyright (c) 2026 OrganicCarrots), implemented in `WildSummons/Adapters/SummonersUnion.lua` (see [ADAPTERS.md](ADAPTERS.md)):

- **Wire Scope & Cap:** `SUMUNION` prefix, `~`-delimited, `<= 255` bytes. Only `1~S~` summon packets are processed (`1~S~on~<price>~<level>~<zone>~<note>` and `1~S~off` on `CHANNEL` `"SummonersUnion"` strictly — zero `GUILD`/`PARTY`/`RAID` listening; `1~S~req~<fromZone>` and `1~S~ok` on `WHISPER` only).
- **No `1~Q~` Sent:** `Ping()` is a no-op; `1~Q~` is never transmitted.
- **Flag Packets `F/R/X/Y/B/Q` Ignored:** All player/guild flag, report, batch-flag, and flag-query packets are discarded before decoding; WildSummons performs **no auto-blocklist** or remote blocklist updates.
- **No `_G.SummonersUnionDB` Read:** Never reads `_G.SummonersUnionDB` and never calls `KeepUnionChannelLast` or `SwapChatChannelsByChannelIndex`.
- **No Quick Ride on `SUMUNION`:** Inbound `1~S~on` sightings carry `seats = nil`, `mapID = 0`, `quickRide = false` (`SUMUNION_TTL = 720s`) and are excluded from Quick Ride routing. Unsupported `OPENSUM` verbs (`N`, `C`, `P`, `S`, `L`, `Y`) stay local with zero wire sends.
