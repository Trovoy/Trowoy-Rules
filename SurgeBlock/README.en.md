# SurgeBlock

[简体中文](README.md) | English

Surge modules that remove splash, pop-up and feed ads from popular Chinese apps. Rules come from `blockAds.module` in [fmz200/wool_scripts](https://github.com/fmz200/wool_scripts) (a single bundle covering 730 apps), split per app and cleaned up by `build.mjs`.

## Which module to install

| File | Contents |
|---|---|
| `modules/Priority.sgmodule` | Start here. Huya, Weibo, Taobao, JD, Meituan, Taobao Shangou (Ele.me), Amap, Daily Racing, Xianyu, QQ Music, Floating Clock |
| `modules/AdSDK.sgmodule` | Ad SDKs from Pangle, Tencent GDT and Kuaishou Union. Small games and utilities without a dedicated module usually get their splash ads from these. Rewarded videos in some apps stop working |
| `modules/apps/*.sgmodule` | One app each; install only what you use. Daily Racing (`DailyRacing`) is already in Priority |
| `modules/All.sgmodule` | All 52 apps. Many MITM hosts; not generally recommended |

Install only the modules you need. The fewer hosts Surge decrypts, the less battery it uses and the fewer connections break on certificate pinning.

## Changes from upstream

- **Split per app.** The upstream module decrypts 971 hosts; Priority decrypts 27.
- **Removed rules with wide collateral damage**, such as `USER-AGENT,"AVOS*",REJECT` in the Zhihu block, which blocks every app using the LeanCloud SDK, and rules that reject single IP addresses.
- **Checked MITM hostnames:**
  - Added missing hosts. The upstream Meituan splash rule never worked because `wmapi.meituan.com` was not declared.
  - Removed hosts no rule uses, and hosts already fully blocked by REJECT (decrypting them does nothing).
  - Removed misplaced entries, such as rules for another site filed under Ele.me.
- **Pinned third-party scripts.** Upstream script URLs point to each author's `main` branch, so the code on your phone changes whenever the author pushes. Scripts see decrypted traffic, including cookies and tokens, so each one is pinned to a specific commit in `pins.json`. Updating is your decision.
- **Every build writes `report.md`**, listing what was removed or added, rules with no matching host (need a capture to confirm) and the third-party scripts in use.

## Installation

1. Surge → Home → MITM: generate and trust the CA certificate, then enable MITM.
2. Get the modules onto the iPhone, either:
   - copy `modules/` into the `Surge` folder in iCloud Drive, then enable them under Surge → Modules; or
   - Surge → Modules → Install Module from URL, using a raw link such as
     `https://raw.githubusercontent.com/Trovoy/Trowoy-Rules/main/SurgeBlock/modules/Priority.sgmodule`.
     Tap Update in the module list to get new versions later.
3. Apps that cache splash ads need their cache cleared or a reinstall once. Many apps download the next splash image during the previous launch.

## Rules added from traffic captures

Rules missing upstream, or upstream rules that no longer work, are added under `extra` in `apps.json`. Each rule has a comment explaining why.

| App | Removed | Notes |
|---|---|---|
| Daily Racing | Splash ad (clears the splash slot returned by `advert_v3`) | The first cold start may still show one from the cached slot; it is gone from the second launch. Rewarded videos are unaffected |
| Taobao Shangou (Ele.me) | Splash material list | Splash material normally uses Alibaba's own persistent connection, which Surge cannot decrypt. The module blocks non-HTTP connections to `waimai-guide.ele.me` so the app falls back to HTTPS, which is then rewritten. **MITM must stay on**, or the Shangou home page will not load. Cached splash images go away when the app next fetches material, or after a reinstall |
| Amap | "Me" tab: shortcut area (orders, favorites, etc.), promo cards, creator tasks, recommendations, friend activity. Home: ride-hailing, weather, carpool, rankings and feed below frequent places | Amap also uses Alibaba's private persistent connection. The module blocks its dispatch request, but if the app already has a connection address, **reinstall Amap once** to make it switch to HTTPS. "Explore local" and "Network unavailable" at the bottom of Home are built-in fallback screens that data rewriting cannot remove; the module clears the "more pages" flag so the app stops spinning |
| JD | Splash ads | Splash assets are delivered over a private persistent connection on `api.m.jd.com`. The module blocks only that non-HTTP connection so the app falls back to HTTPS while the home feed works normally. **MITM must stay on**. Clear cached splash ads via JD → Settings → Clear local cache |
| Weibo | Splash ads | Weibo splash ads come from locally cached preload data that clearing cache inside the app does not delete. Returning an empty response upstream leaves the app reusing old cache. The module lets preload pass, shifts each ad's schedule to 2040, and sets the splash interval to one year. The first cold launch after install may still show one; none after that |
| Huya | Stops Surge warnings; splash ads cannot be removed | Upstream enables MITM on `cdn.wup.huya.com` and blocks its HttpDNS endpoint. Because Huya pins that domain, the app retries hundreds of times per second and triggers constant Surge warnings. Both are removed here. Splash ads are Huya's own, delivered via the cert-pinned primary channel `wswup.cdn.huya.com` (direct IP) and cached locally; no way to block them without breaking live streams |
| QQ Music | Third-party advertiser splash ads (Wi-Fi preloaded) | Splash data comes from `music.y.qq.com/maproxy/getInfo` (upstream only blocks the `tmead` host). The module clears its ad lists and cache manifest and disables splash, plus blocks GDT asset CDN `gdtimg.com` and QUIC endpoint `tmeadquic.y.qq.com`. Reinstall QQ Music once to clear previously downloaded splash assets; new ad videos (`adsmind.gdtimg.com`) are blocked afterwards |
| Floating Clock | Splash ads from aggregated ad-network bidding | On launch the app requests ads simultaneously from Pangle, Sigmob, Beizi, Zhangyu, Tuia, 1RTB, Richmob, and Qumeng. Blocking those ad domains leaves the app's own API (`hzjuzhi.com`) working normally; in-app rewarded videos are blocked as well |

## Updating rules

```powershell
node build.mjs --refresh
```

```powershell
node build.mjs --refresh --update-pins
```

The first command fetches the latest upstream rules and keeps third-party scripts at the commits in `pins.json`. The second also moves every script to its repository's latest commit; check the script changes in `report.md` first.

Edit `apps.json` to change the app list or add rule filters.

## Capturing traffic with Surge MCP

Since Surge iOS 6.0 / Mac 6.11, the HTTP API includes an MCP endpoint. Claude Code can read recent requests and response bodies to find splash ad endpoints and confirm that rules work.

1. In the iPhone's Surge profile, add to `[General]` (use your own long random key):
   ```
   http-api = your-key@0.0.0.0:6171
   http-api-mcp = true
   ```
   On iOS, MCP is part of the feature subscription. Without it, `/v1/mcp` returns 403.
2. With the computer and iPhone on the same Wi-Fi, run on the computer:
   ```powershell
   claude mcp add --transport http surge http://<iPhone-LAN-IP>:6171/v1/mcp --header "X-Key: your-key"
   ```
3. Cold-start the target app (swipe it away, then open it), have Claude read the recent requests to find the splash ad endpoint, then add the rule to `apps.json` and the matching module.

This key gives full control of Surge, including running scripts. Enable it only on a trusted home network.

## License

Rules are adapted from [fmz200/wool_scripts](https://github.com/fmz200/wool_scripts) (GPL-3.0). This folder is likewise released under GPL-3.0; see `LICENSE`.
