# SurgeBlock

简体中文 | [English](README.en.md)

国内常用 App 去开屏、弹窗、信息流广告的 Surge 模块。规则取自 [fmz200/wool_scripts](https://github.com/fmz200/wool_scripts) 的 `blockAds.module`（730 个 App 的大合集），由 `build.mjs` 按 App 拆分，并做了清理。

## 装哪个

| 文件 | 内容 |
|---|---|
| `modules/Priority.sgmodule` | 先装这个。虎牙、微博、淘宝、京东、美团、淘宝闪购（饿了么）、高德、每日赛车、闲鱼、QQ音乐、Floating Clock |
| `modules/AdSDK.sgmodule` | 穿山甲、优量汇、快手联盟的广告 SDK。没单独适配的小游戏和工具类 App，开屏多半来自这里 |
| `modules/apps/*.sgmodule` | 单个 App，用到哪个装哪个。每日赛车（`DailyRacing`）已并入「常用」，装了「常用」就不用再装它 |
| `modules/All.sgmodule` | 52 个 App 全装。MITM 主机多，一般不推荐 |

只装用得到的模块。Surge 要解密的主机越少越省电，也越少碰到证书固定导致的断网。

## 和上游比改了什么

- **按 App 拆开。** 上游一个模块要解密 971 个主机，这里装「常用」只解密 27 个。
- **删掉误伤面大的规则。** 例如知乎块里的 `USER-AGENT,"AVOS*",REJECT`，它会拦掉所有用 LeanCloud SDK 的 App。另外删了按单个 IP 拒绝的规则。
- **校对 MITM 主机名：**
  - 补上漏掉的主机。上游美团开屏规则的主机 `wmapi.meituan.com` 没有声明，规则从来没生效过。
  - 去掉没有规则用到的主机，以及已经被 REJECT 整个拦掉的主机（这些主机解密了也没用）。
  - 剔除错放的条目，例如电子发烧友的规则被放进了饿了么。
- **固定第三方脚本的版本。** 上游脚本链接指向各作者仓库的 `main` 分支，作者一改，你手机上运行的代码就跟着变。脚本能读到解密后的流量，包括 Cookie 和 Token，所以这里把每个脚本固定到具体提交（`pins.json`）。更新版本是你主动的决定。
- **每次生成都出 `report.md`：** 列出删了什么、补了什么、哪些规则找不到主机（需要抓包确认）、用了哪些第三方脚本。

## 安装

1. Surge → 首页 → MITM：生成并信任 CA 证书，打开 MITM。
2. 把模块放到 iPhone 上：
   - 把 `modules/` 拷到 iCloud 云盘的 `Surge` 文件夹，然后在 Surge → 模块里勾选。
   - 或者在 Surge → 模块 →「从 URL 安装模块」，填 raw 链接，例如
     `https://raw.githubusercontent.com/Trovoy/Trowoy-Rules/main/SurgeBlock/modules/Priority.sgmodule`
     以后在模块列表里点「更新」就能拿到新版。
3. 装好后，有开屏缓存的 App 要清缓存或重装一次。很多 App 在上一次启动时就把下一次的开屏图下载好了。

## 抓包补充的规则

上游没有、或者上游规则已经失效的，靠抓包补进 `apps.json` 的 `extra` 里。每条规则上方都有注释写原因。

| App | 去掉了什么 | 注意 |
|---|---|---|
| 每日赛车 | 开屏广告（清空 `advert_v3` 返回的开屏广告位） | 装上后第一次冷启动可能还有，App 用的是上次缓存的广告位，第二次起就没了。激励视频不受影响 |
| 淘宝闪购（饿了么） | 开屏素材列表 | 开屏素材平时走阿里自有长连接，Surge 解不开。模块拦掉 `waimai-guide.ele.me` 上的非 HTTP 连接，逼 App 改走 HTTPS 再改写。**必须开着 MITM**，否则闪购首页打不开。已经缓存的开屏图要等 App 下次拉素材，或者重装 |
| 高德地图 | 「我的」页：入口区（订单、收藏等）、活动卡、达人任务、猜你喜欢、好友动态。首页：常去地点下面的打车、天气、顺路车主、榜单、信息流 | 高德平时也走阿里私有长连接。模块拦掉它的调度请求，但已经拿到过长连接地址的要**重装一次高德**才会改走 HTTPS。首页底部的「探索本地」和「网络不畅」是 App 内置的兜底画面，改数据去不掉；模块改掉了「还有下一页」的标记，否则 App 会一直转圈加载 |
| 京东 | 开屏广告 | 开屏素材走 `api.m.jd.com` 的私有长连接。模块只拦这条非 HTTP 连接，App 改走 HTTPS，首页照常。**必须开着 MITM**。已经缓存的开屏要在 京东 → 设置 → 清除本地缓存 后才消失 |
| 微博 | 开屏广告 | 微博的开屏是本地缓存的预加载广告，App 里清缓存也删不掉。上游把预加载接口改成返回空，App 就一直用旧缓存。模块改为放行，把每条广告的投放时间改到 2040 年，并把两次开屏的间隔改成一年。装上后第一次冷启动可能还有，之后就没了 |
| 虎牙直播 | 不再引发 Surge 警告；开屏去不掉 | 上游对 `cdn.wup.huya.com` 开 MITM，又拦了它的 HttpDNS 接口。虎牙对这个域名做了证书锁定，结果 App 每秒重试几百次，Surge 一直警告。模块撤掉了这两条。开屏是虎牙自己的广告，经证书锁定的主通道 `wswup.cdn.huya.com`（直连 IP）下发，素材也预先存在本地；拦广点通、穿山甲、腾讯广告、重装都试过，仍会出现，目前没有不影响直播的拦法 |
| QQ音乐 | 广告商投放的开屏（WiFi 预加载） | 开屏数据走 `music.y.qq.com/maproxy/getInfo`，上游只拦了 tmead 域名下的同名接口。模块放行它，清空广告列表和缓存清单并关掉开屏开关；另拦广点通素材 CDN `gdtimg.com` 和走 QUIC 的 `tmeadquic.y.qq.com`。装模块前已经下到手机上的开屏素材（包括 QQ 音乐自家的影视宣传、歌曲加热）App 里的“清除缓存”清不掉，要重装 QQ 音乐一次；重装后新的广告视频（`adsmind.gdtimg.com`）会被拦下，冷启动不再出开屏 |
| Floating Clock | 聚合广告联盟竞价出的开屏 | 启动时同时向穿山甲、Sigmob、倍孜、章鱼、推啊、1RTB、富媒、趣盟要广告，模块把这些联盟的域名全部拦掉；App 自己的接口在 `hzjuzhi.com`，功能不受影响。App 里的激励视频也会一起被拦 |

## 更新规则

```powershell
node build.mjs --refresh
```

```powershell
node build.mjs --refresh --update-pins
```

第一条拉取上游最新规则，第三方脚本仍沿用 `pins.json` 里固定的版本。第二条连脚本一起更新到各仓库的最新提交，更新前先看看 `report.md` 里脚本有什么变化。

改 App 列表、加规则过滤，都在 `apps.json` 里改。

## 抓包补规则（Surge MCP）

Surge iOS 6.0 / Mac 6.11 起，HTTP API 自带 MCP 接口，Claude Code 可以直接读最近的请求和响应体，用来抓开屏广告接口、验证规则有没有生效。

1. iPhone 上 Surge 配置的 `[General]` 加上（key 自己换一个长随机串）：
   ```
   http-api = 你的key@0.0.0.0:6171
   http-api-mcp = true
   ```
   iOS 上 MCP 属于功能订阅的一部分。没订阅时 `/v1/mcp` 会返回 403。
2. 电脑和 iPhone 连同一个 Wi-Fi，在电脑上：
   ```powershell
   claude mcp add --transport http surge http://<iPhone的局域网IP>:6171/v1/mcp --header "X-Key: 你的key"
   ```
3. 冷启动一次目标 App（先划掉后台再打开），让 Claude 读最近的请求，找出开屏广告接口，再把规则写进 `apps.json` 和对应模块。

这个 key 能完全控制 Surge（包括运行脚本），只在自家可信的网络里开。

## 许可

规则改编自 [fmz200/wool_scripts](https://github.com/fmz200/wool_scripts)（GPL-3.0），本文件夹同样按 GPL-3.0 发布，见 `LICENSE`。
