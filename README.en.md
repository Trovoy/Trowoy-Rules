# Trowoy Rules

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

[简体中文](README.md) | English

Personal rule supplements for Surge. The routing lists are also converted for FlClash by the Trowoy Worker. This repository holds public routing rules only: no subscriptions, proxies, certificates or tokens.

[`SurgeBlock/`](SurgeBlock/README.en.md) contains per-app Surge ad-blocking modules adapted from community rules and released under GPL-3.0.

## Layout

```
Trowoy-Rules/
├── Claude.list                   # Priority Claude / Anthropic routing → AI
├── Apple-Siri.list               # Apple / Siri / iCloud / ChatGPT overrides → Gateway
├── Gateway.list                  # Legacy name of Apple-Siri.list, kept for compatibility
├── AI-CN.list                    # Chinese AI services → DIRECT
├── AI-Global.list                # Overseas AI endpoints missing from community sets → AI
├── T3Code.list                   # T3 Code / T3 Chat routing → AI
├── Claude-Shared-Optional.list   # Optional shared services used by Claude, not loaded by default
├── docs/
│   └── Claude-review-2026-11-20.md
└── SurgeBlock/                   # Ad-blocking modules, see SurgeBlock/README.en.md
```

## Rule lists

| File | Policy | Notes |
|---|---|---|
| `Claude.list` | AI | Claude/Anthropic service domains, exact auxiliary endpoints, and Anthropic's registered IP ranges and ASN. Load first |
| `Apple-Siri.list` | Gateway | 16 user-selected Apple/Siri/iCloud/ChatGPT/OpenAI rules. Load right after Claude, before general AI, Apple and DIRECT rules |
| `AI-CN.list` | DIRECT | Chinese AI providers, including their international domains. Load before all overseas AI sets |
| `AI-Global.list` | AI | Narrowly scoped overseas AI endpoints missing from the reviewed community sets |
| `T3Code.list` | AI (or your choice) | T3 Code / T3 Chat service domains (`t3.codes`, `t3.chat`) and exact telemetry hosts (`us-east-1.aws.edge.axiom.co`, `clerk-telemetry.com`; the two exact hosts may also receive telemetry from other apps) |
| `Claude-Shared-Optional.list` | Your choice | Shared telemetry, support and identity-check services that also affect other apps. Not loaded by Trowoy; read the [review](docs/Claude-review-2026-11-20.md) before opting in |
| `Gateway.list` | Gateway | Legacy name; same rules as `Apple-Siri.list`. Use `Apple-Siri.list` instead |

The lists contain no policy names. Policies are assigned on the `RULE-SET` lines in the profile.

## Suggested order

```ini
RULE-SET,https://raw.githubusercontent.com/Trovoy/Trowoy-Rules/main/Claude.list,AI,extended-matching,update-interval=86400
RULE-SET,https://raw.githubusercontent.com/Trovoy/Trowoy-Rules/main/Apple-Siri.list,Gateway,extended-matching,update-interval=86400
RULE-SET,https://raw.githubusercontent.com/Trovoy/Trowoy-Rules/main/AI-CN.list,DIRECT,extended-matching,update-interval=86400
RULE-SET,https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/classical/category-ai-cn.list,DIRECT,extended-matching,update-interval=86400
RULE-SET,https://raw.githubusercontent.com/Trovoy/Trowoy-Rules/main/AI-Global.list,AI,extended-matching,update-interval=86400
RULE-SET,https://raw.githubusercontent.com/Trovoy/Trowoy-Rules/main/T3Code.list,AI,extended-matching,update-interval=86400
RULE-SET,https://ruleset.skk.moe/List/non_ip/ai.conf,AI,extended-matching,update-interval=86400
RULE-SET,https://raw.githubusercontent.com/hoobnn/fly-rule/release/metacubex/geosite/surge/category-ai-!cn.conf,AI,extended-matching,update-interval=86400
```

The last source converts MetaCubeX rules to Surge syntax and drops unsupported `DOMAIN-REGEX` entries. Community sources are referenced, not copied; they keep their own licenses and update schedules.

**Chinese services always go DIRECT**, even when an overseas community set lists their international aliases. Global products such as Coze.com and Trae.ai follow the overseas sets; Coze.cn and Trae.cn follow the Chinese set. This is a routing preference, not a guarantee of availability from every network.

## Maintenance

- To add a domain, edit the matching `.list`. Keep Surge rule syntax and leave out policy names.
- Avoid broad shared CDN, login, telemetry or keyword rules.
- Changes apply after Surge refreshes its rule sets (24 hours with the interval above). Refreshing the managed profile and refreshing rule sets are separate operations.
- A list-only edit needs no Worker deployment. In FlClash, refresh the rule providers.
- Nothing is generated on a schedule: personal lists change only when edited; community sets update on their own.

## Claude priority routing

In Trowoy, `Claude.list` is loaded before LAN, manual and general routing rules. It matches service domains by suffix, so new subdomains under them also match. API, authentication, downloads, file/Artifact and MCP service domains are listed independently of community coverage. The two exact Datadog hosts from Anthropic's network documentation are included; they may also receive other apps' telemetry.

The list also includes Anthropic's registered IPv4/IPv6 ranges and ASN 399358, with `no-resolve`.

**Limits:** domain rules alone cannot reliably attribute shared CDN/login endpoints, arbitrary external MCP servers or future unrelated domains to Claude, nor capture all traffic from an iOS app. Forcing all of an app's traffic requires a supported per-app VPN policy, or switching to global AI routing while in use. Do not claim this list achieves that on its own.

Sources: the [Claude Code network configuration docs](https://code.claude.com/docs/en/network-config) and a reviewed MetaCubeX Anthropic domain snapshot. Validation used offline rule matching, with no requests to Claude services.

## Apple-Siri Gateway overrides

Per the user's preference (2026-11-11), all 16 rules in `Apple-Siri.list` route to Gateway, including chatgpt.com and openai.com. They take precedence over the general AI sets and Apple domestic/CDN DIRECT rules; Claude remains the highest-priority AI set. Other OpenAI-related domains, such as oaiusercontent.com, keep their existing policy unless added explicitly.

- The `siri` keyword matches any domain containing "siri", and the `icloud-content.com` suffix also covers non-AI content. This is the user's chosen scope, not an Apple Intelligence-only detector.
- A numbered host such as `p150-acsegateway.icloud.com` matches only that host, not every numbered gateway.

`Apple-Siri.list` is the canonical filename. `Gateway.list` is a legacy snapshot for profiles that have not refreshed their reference; refresh the managed profile to switch. Rules and policy are unchanged.

## Community reference review (2026-11-20)

`Claude.list` was checked against [ip.net.coffee/claude](https://ip.net.coffee/claude/site.html), the official Claude Code network docs and ARIN registration records. All seven core suffixes and the listed CDN/authentication hosts were already covered; three IP/ASN rules were added.

Shared services and broad keywords went into `Claude-Shared-Optional.list`, which the active configuration does not reference, because they may route unrelated apps, Google Maps or other vendors' verification traffic to AI. Global NTP rules were not imported: NTP carries time, not a timezone. See the [full review](docs/Claude-review-2026-11-20.md).

## License

The root routing lists and documentation are licensed under [MITNC-1.0 (MIT + NO CLAUDE License)](LICENSE). `SurgeBlock/` is adapted from GPL-3.0 upstream rules and remains under GPL-3.0; see [SurgeBlock/LICENSE](SurgeBlock/LICENSE).
