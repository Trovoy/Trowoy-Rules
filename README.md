# Trowoy Rules

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

简体中文 | [English](README.en.md)

Trowoy 的个人 Surge 规则补充。分流规则同时由 Trowoy Worker 转换给 FlClash 使用。仓库只放公开的分流规则，不放订阅、节点、证书或令牌。

另有 [`SurgeBlock/`](SurgeBlock/README.md)：按 App 拆分的 Surge 去广告模块，改编自社区规则，按 GPL-3.0 发布。

## 目录

```
Trowoy-Rules/
├── Claude.list                   # Claude / Anthropic 优先分流 → AI
├── Apple-Siri.list               # Apple / Siri / iCloud / ChatGPT 指定走 Gateway
├── Gateway.list                  # Apple-Siri.list 的旧文件名，保留兼容
├── AI-CN.list                    # 国内 AI 服务 → DIRECT
├── AI-Global.list                # 社区规则漏掉的海外 AI 端点 → AI
├── T3Code.list                   # T3 Code / T3 Chat 分流 → AI
├── Claude-Shared-Optional.list   # 可选：Claude 用到的共享服务，默认不加载
├── docs/
│   └── Claude-review-2026-11-20.md
└── SurgeBlock/                   # 去广告模块，见 SurgeBlock/README.md
```

## 规则文件

| 文件 | 策略 | 说明 |
|---|---|---|
| `Claude.list` | AI | Claude/Anthropic 服务域名、精确辅助端点、Anthropic 注册的 IP 段和 ASN。放在最前面 |
| `Apple-Siri.list` | Gateway | 用户指定的 16 条 Apple/Siri/iCloud/ChatGPT/OpenAI 规则。紧跟 Claude，放在一般 AI、Apple、DIRECT 规则之前 |
| `AI-CN.list` | DIRECT | 国内 AI 服务，包括它们的国际域名。放在所有海外 AI 规则之前 |
| `AI-Global.list` | AI | 社区规则里没有的海外 AI 端点，范围尽量窄 |
| `T3Code.list` | AI（或自选） | T3 Code / T3 Chat 服务域名（`t3.codes`、`t3.chat`）及精确遥测端点（`us-east-1.aws.edge.axiom.co`、`clerk-telemetry.com`；后两个精确主机可能也会收到其他 App 的遥测） |
| `Claude-Shared-Optional.list` | 自选 | 遥测、客服、身份验证等共享服务，会影响其他 App。Trowoy 默认不加载，启用前先看[审查记录](docs/Claude-review-2026-11-20.md) |
| `Gateway.list` | Gateway | 旧文件名，内容和 `Apple-Siri.list` 相同。请改用 `Apple-Siri.list` |

规则文件里不写策略名，策略在配置的 `RULE-SET` 行上指定。

## 推荐顺序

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

最后一条把 MetaCubeX 规则转成 Surge 语法，转换时丢掉 Surge 不支持的 `DOMAIN-REGEX`。社区规则只引用、不复制进本仓库，许可和更新频率由各自维护者决定。

**国内服务一律 DIRECT。** 即使海外社区规则收录了国内服务的国际域名，也按国内走。Coze.com、Trae.ai 这类海外产品跟海外规则，Coze.cn、Trae.cn 跟国内规则。这是分流偏好，不保证每个网络下都能用。

## 维护

- 加域名就改对应的 `.list`。保持 Surge 规则语法，不写策略名。
- 不加宽泛的共享 CDN、登录、遥测或关键字规则。
- 改完后要在 Surge 里刷新规则集才生效（上面的间隔是 24 小时）。更新托管配置和刷新规则集是两回事。
- 只改规则文件不需要重新部署 Worker。FlClash 刷新它的 rule-provider 即可。
- 没有定时生成：个人规则只在手动编辑时变化，社区规则各自更新。

## Claude 优先分流

`Claude.list` 在 Trowoy 里排在局域网、手动和一般分流规则之前。它用后缀匹配服务域名，所以这些后缀下新出现的子域名也会命中。API、登录、下载、文件/Artifact、MCP 服务域名都单独写了，不依赖社区规则。Anthropic 网络文档列出的两个 Datadog 精确主机也在其中，这两个主机可能也会收到其他 App 的遥测。

列表还包括 Anthropic 注册的 IPv4/IPv6 段和 ASN 399358（带 `no-resolve`）。

**局限：** 只靠域名规则，没法把共享 CDN 和登录端点、任意外部 MCP 服务器、以后的无关域名可靠地归到 Claude，也没法识别 iOS App 的全部流量。要按 App 强制全部流量，需要设备支持的 per-app VPN 策略，或者使用期间手动切全局走 AI。不能声称单靠这份列表就做到了。

来源：[Claude Code 网络配置文档](https://code.claude.com/docs/en/network-config)、审查过的 MetaCubeX Anthropic 域名快照。校验用离线规则匹配，没有请求 Claude 服务。

## Apple-Siri 指定走 Gateway

按用户偏好（2026-11-11），`Apple-Siri.list` 的 16 条规则都走 Gateway，包括 chatgpt.com 和 openai.com。它们优先于一般 AI 规则和 Apple 国内/CDN 的 DIRECT 规则，Claude 仍然是最优先的 AI 规则。其他 OpenAI 相关域名（如 oaiusercontent.com）保持原来的策略，除非显式加进来。

- `siri` 关键字会匹配任何含 siri 的域名，`icloud-content.com` 后缀也覆盖非 AI 内容。这是用户指定的范围，不是只识别 Apple Intelligence。
- `p150-acsegateway.icloud.com` 这种带编号的主机只匹配它自己，不覆盖其他编号的网关。

`Apple-Siri.list` 是正式文件名，`Gateway.list` 是旧快照，留给还没刷新引用的配置。刷新托管配置即可换到新地址，规则内容和策略不变。

## 社区参考审查（2026-11-20）

对照 [ip.net.coffee/claude](https://ip.net.coffee/claude/site.html)、Claude Code 官方网络文档和 ARIN 注册记录复查了 `Claude.list`。七个核心后缀和列出的 CDN/登录主机原本都已覆盖，新增三条 IP/ASN 规则。

共享服务和宽泛关键字收进 `Claude-Shared-Optional.list`，不在当前配置里引用：它们可能把无关 App、Google 地图或其他厂商的验证流量也带到 AI。没有导入全局 NTP 规则：NTP 只同步时间，不传时区。详见[审查记录](docs/Claude-review-2026-11-20.md)。

## 许可

根目录的分流规则与文档按 [MITNC-1.0（MIT + NO CLAUDE License）](LICENSE) 发布。`SurgeBlock/` 改编自 GPL-3.0 上游规则，仍按 GPL-3.0 发布，见 [SurgeBlock/LICENSE](SurgeBlock/LICENSE)。
