# 生成报告

上游：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Surge/module/blockAds.module
上游更新时间：2026-12-12 23:23:37

| 文件 | 规则行 | MITM 主机 |
|---|---|---|
| apps/Weibo.sgmodule | 67 | 4 |
| apps/Xiaohongshu.sgmodule | 24 | 10 |
| apps/Zhihu.sgmodule | 42 | 6 |
| apps/Douban.sgmodule | 7 | 1 |
| apps/Coolapk.sgmodule | 4 | 2 |
| apps/Tieba.sgmodule | 2 | 0 |
| apps/Toutiao.sgmodule | 23 | 0 |
| apps/WeChat.sgmodule | 2 | 1 |
| apps/Huya.sgmodule | 10 | 2 |
| apps/Bilibili.sgmodule | 27 | 5 |
| apps/iQIYI.sgmodule | 56 | 2 |
| apps/Youku.sgmodule | 35 | 3 |
| apps/MangoTV.sgmodule | 42 | 1 |
| apps/NeteaseMusic.sgmodule | 16 | 4 |
| apps/QQMusic.sgmodule | 39 | 2 |
| apps/KugouMusic.sgmodule | 55 | 0 |
| apps/Ximalaya.sgmodule | 33 | 7 |
| apps/Kuaishou.sgmodule | 13 | 8 |
| apps/Douyin.sgmodule | 2 | 0 |
| apps/Taobao.sgmodule | 43 | 3 |
| apps/Xianyu.sgmodule | 24 | 2 |
| apps/JD.sgmodule | 17 | 1 |
| apps/Pinduoduo.sgmodule | 3 | 3 |
| apps/Meituan.sgmodule | 17 | 4 |
| apps/Dianping.sgmodule | 20 | 10 |
| apps/Eleme.sgmodule | 18 | 5 |
| apps/SMZDM.sgmodule | 25 | 8 |
| apps/Dewu.sgmodule | 2 | 2 |
| apps/Vipshop.sgmodule | 8 | 2 |
| apps/Hema.sgmodule | 7 | 2 |
| apps/Dingdong.sgmodule | 15 | 3 |
| apps/Cainiao.sgmodule | 14 | 3 |
| apps/SFExpress.sgmodule | 4 | 2 |
| apps/Amap.sgmodule | 21 | 3 |
| apps/BaiduMap.sgmodule | 11 | 6 |
| apps/Didi.sgmodule | 11 | 7 |
| apps/Ctrip.sgmodule | 4 | 3 |
| apps/Fliggy.sgmodule | 4 | 2 |
| apps/12306.sgmodule | 1 | 1 |
| apps/Umetrip.sgmodule | 3 | 4 |
| apps/Baidu.sgmodule | 162 | 9 |
| apps/BaiduNetdisk.sgmodule | 17 | 7 |
| apps/Quark.sgmodule | 1 | 2 |
| apps/WPS.sgmodule | 1 | 1 |
| apps/Keep.sgmodule | 22 | 2 |
| apps/UnionPay.sgmodule | 7 | 0 |
| apps/CMB.sgmodule | 2 | 2 |
| apps/ChinaMobile.sgmodule | 3 | 2 |
| apps/ChinaUnicom.sgmodule | 7 | 2 |
| apps/ChinaTelecom.sgmodule | 6 | 2 |
| apps/FloatingClock.sgmodule | 14 | 0 |
| apps/DailyRacing.sgmodule | 1 | 1 |
| Priority.sgmodule | 271 | 27 |
| All.sgmodule | 1014 | 157 |
| AdSDK.sgmodule | 1 | 3 |

上游合集 MITM 主机数：971
去掉的重复规则：9 行

## 上游缺失的 App（0）

无

## 按策略删掉的规则（24）

- 微博｜DOMAIN,bootpreload.uve.weibo.com,REJECT｜微博开屏预加载：上游直接返回 {} 或拒绝，App 收不到新数据就一直用本地缓存的旧开屏（抓包见 expose-monitor api=preload）。改为放行，在 Weibo 的 extra 里把每条广告的投放时间改到 2040 年
- 微博｜^https?:\/\/bootpreload\.uve\.weibo\.com\/v\d\/ad\/preload data-type=text data="{}" status-code=200 header="Content-Type:application/json"｜微博开屏预加载：上游直接返回 {} 或拒绝，App 收不到新数据就一直用本地缓存的旧开屏（抓包见 expose-monitor api=preload）。改为放行，在 Weibo 的 extra 里把每条广告的投放时间改到 2040 年
- 知乎｜USER-AGENT,"AVOS*",REJECT｜按 UA 全局拒绝，会误伤同 SDK 的其他 App（如 AVOS* 是 LeanCloud SDK）
- 知乎｜IP-CIDR,118.89.204.198/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 知乎｜IP-CIDR6,2402:4e00:1200:ed00:0:9089:6dac:96b6/128,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 知乎｜IP-CIDR,103.41.167.237/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 知乎｜IP-CIDR,118.89.204.198/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 知乎｜IP-CIDR6,2402:4e00:1200:ed00:0:9089:6dac:96b6/128,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 百度贴吧｜IP-CIDR,180.76.76.200/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 虎牙直播｜^https?:\/\/cdn\.wup\.huya\.com\/launch\/queryHttpDns$ - reject｜拦掉虎牙的 HttpDNS 后，App 拿不到结果会疯狂重试（Surge 警告每秒 300 多个请求），既耗电又不影响开屏
- 虎牙直播｜MITM 主机 cdn.wup.huya.com｜虎牙对这个域名做了证书锁定，MITM 必失败，App 会不停重试，Surge 一直报 TLS 握手失败。要拦的 /launch/queryHttpDns 走的是 http，不需要 MITM
- 爱奇艺｜IP-CIDR,203.107.63.154/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 爱奇艺｜IP-CIDR,101.227.97.240/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 爱奇艺｜IP-CIDR,101.227.200.11/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 爱奇艺｜IP-CIDR,101.227.200.28/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 爱奇艺｜IP-CIDR,124.192.153.42/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- QQ音乐｜IP-CIDR,120.222.240.171/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 京东｜IP-CIDR,101.124.19.122/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 京东｜IP-CIDR6,2402:db40:5100:1011::5/128,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 淘宝闪购（饿了么）｜^https?:\/\/www1\.elecfans\.com\/www\/delivery\/ - reject｜电子发烧友的规则被上游错放进饿了么，与本 App 无关
- 淘宝闪购（饿了么）｜MITM 主机 www1.elecfans.com｜电子发烧友的主机被上游错放进饿了么
- 中国移动｜IP-CIDR,120.240.95.37/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 中国电信｜IP-CIDR,122.229.8.47/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控
- 中国电信｜IP-CIDR,122.229.29.89/32,REJECT,no-resolve｜按 IP 拒绝，CDN/云服务器 IP 会复用，误伤面不可控

## 上游写错的主机名（已剔除）（0）

无

## 规则用到、但该 App 没声明的主机（已从上游总表补上）（1）

- 菜鸟裹裹：guide-acs.m.taobao.com（规则 ^https?:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads）

## 规则找不到对应 MITM 主机（不会生效，需抓包确认）（13）

- 微博｜^https?:\/\/(sdk|wb)app\.uve\.weibo\.com(/interface/sdk/sdkad.php|/wbapplua/wbpullad.lua)
- 知乎｜^https:\/\/zhstatic\.zhihu\.com\/brand-ad
- 豆瓣｜^https?:\/\/img\d\.doubanio\.com\/view\/dale-online\/dale_ad\/
- 豆瓣｜^https?:\/\/frodo\.douban\.com\/api\/v2\/movie\/banner
- 今日头条｜^https?:\/\/p\d\.pstatp.com\/origin
- 今日头条｜^https?:\/\/pb\d\.pstatp.com\/origin
- 芒果TV｜^https?:\/\/[\d\.]+:\d{5}\/\?cmd=indexes
- 喜马拉雅｜^https:\/\/(live|livewsa)\.ximalaya\.com\/lamia\/v1\/subscribe\/status$
- 美团｜^http:\/\/59\.82\.113\.10\/amdc\/mobileDispatch\?appkey=213807&
- 滴滴出行｜^https?:\/\/daijia\.kuaidadi\.com:443\/gateway
- 百度｜^https?:\/\/log.+?baidu\.com
- 百度｜^https?:\/\/t\d{2}\.baidu\.com
- 广告联盟 SDK（穿山甲/优量汇/快手联盟）｜^https:\/\/(api-access\.pangolin-sdk-toutiao\.com\/api\/ad\/union\/sdk\/get_ads|open\.e\.kuaishou\.com\/rest\/e\/v3\/open\/univ$|mi\.gdt\.qq\.com\/gdt_mview\.fcg\?)

## 声明了但没有任何规则用到的 MITM 主机（已剔除，减少解密）（4）

- 百度贴吧：tiebac.baidu.com
- 今日头条：p*.pstatp.com
- 喜马拉雅：gslbali.ximalaya.com
- WPS：mobile-pic.cache.iciba.com

## 已被 REJECT 整个拦掉、无需解密的主机（已剔除）（9）

- 虎牙直播：business.msstatic.com
- QQ音乐：us.l.qq.com
- 京东：dns.jd.com
- 高德地图：optimus-ads.amap.com
- 百度：baichuan.baidu.com
- 百度：afd.baidu.com
- 百度：mobads.baidu.com
- Keep：kad.gotokeep.com
- 中国联通：m1.ad.10010.com

## 正则无法编译（0）

无

## 宽泛模式（按 IP 或任意域名匹配，只在已解密的主机上生效，未据此增删主机）（5）

- 爱奇艺｜^https?:\/\/[\d\.]+\/3f1\/cards\.iqiyi\.com\/(views_home\/3\.0\/qy_home|waterfall\/3\.0\/feed)\?
- 芒果TV｜^https?:\/\/[\d\.]+\/odin\/c1\/(channel\/ads|skin\/config)\?
- QQ音乐｜^https?:\/\/.+?\/music\/common\/upload\/t_splash_info\/
- QQ音乐｜^https?:\/\/((25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)\/music\/common\/upload\/t_splash_info\/
- 中国联通｜^https?:\/\/[^(apple|10010)]+\.(com|cn)\/(a|A)d(s|v)?(\/|\.js)

## 第三方脚本（33，已固定到具体提交）

- 微博：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/weibo/weibo_ads.js
- 微博：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_main.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/weibo/weibo_main.js
- 微博：https://raw.githubusercontent.com/zmqcherish/proxy-script/main/weibo_launch.js
  → https://raw.githubusercontent.com/zmqcherish/proxy-script/1d9f51bc9a0077d81998bb503ee6158ca83faa73/weibo_launch.js
- 微博：https://raw.githubusercontent.com/zmqcherish/proxy-script/main/weibo_main.js
  → https://raw.githubusercontent.com/zmqcherish/proxy-script/1d9f51bc9a0077d81998bb503ee6158ca83faa73/weibo_main.js
- 微博：https://github.com/fmz200/wool_scripts/raw/main/Scripts/weibo/weibo_vip.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/weibo/weibo_vip.js
- 小红书：https://github.com/fmz200/wool_scripts/raw/main/Scripts/xiaohongshu/xiaohongshu.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/xiaohongshu/xiaohongshu.js
- 知乎：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/zhihu/zhihu.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/zhihu/zhihu.js
- 酷安：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/coolapk.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/coolapk.js
- 酷安：https://raw.githubusercontent.com/VenenoSix24/Ivy-Script/refs/heads/main/Loon/script/Coolapk_Redirect.js
  → https://raw.githubusercontent.com/VenenoSix24/Ivy-Script/11242e6e52cc8911a114a2c3343ef8e931ed54f4/Loon/script/Coolapk_Redirect.js
- 百度贴吧：https://raw.githubusercontent.com/app2smile/rules/master/js/tieba-json.js
  → https://raw.githubusercontent.com/app2smile/rules/df6366a7024e0b3f0aa3510c5b791eea6f3cba89/js/tieba-json.js
- 百度贴吧：https://raw.githubusercontent.com/app2smile/rules/master/js/tieba-proto.js
  → https://raw.githubusercontent.com/app2smile/rules/df6366a7024e0b3f0aa3510c5b791eea6f3cba89/js/tieba-proto.js
- 哔哩哔哩：https://raw.githubusercontent.com/kokoryh/Sparkle/refs/heads/master/dist/bilibili.protobuf.request.js
  → https://raw.githubusercontent.com/kokoryh/Sparkle/6afa4746835781bd32ec9744337998201672471b/dist/bilibili.protobuf.request.js
- 哔哩哔哩：https://raw.githubusercontent.com/kokoryh/Sparkle/refs/heads/master/dist/bilibili.json.js
  → https://raw.githubusercontent.com/kokoryh/Sparkle/6afa4746835781bd32ec9744337998201672471b/dist/bilibili.json.js
- 哔哩哔哩：https://raw.githubusercontent.com/kokoryh/Sparkle/refs/heads/master/dist/bilibili.protobuf.response.js
  → https://raw.githubusercontent.com/kokoryh/Sparkle/6afa4746835781bd32ec9744337998201672471b/dist/bilibili.protobuf.response.js
- 爱奇艺、优酷、芒果TV：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/cnftp.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/cnftp.js
- 网易云音乐：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/wyy/wyy.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/wyy/wyy.js
- 淘宝：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/myBlockAds.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/myBlockAds.js
- 闲鱼：https://raw.githubusercontent.com/ishowshu/qx/refs/heads/main/script/goofish.js
  → https://raw.githubusercontent.com/ishowshu/qx/27dab35d9f5939adaf9f54b6f1ae07f115fa5d68/script/goofish.js
- 京东：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/jingdong/jingdong.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/jingdong/jingdong.js
- 大众点评：https://raw.githubusercontent.com/zirawell/R-Store/main/Res/Scripts/AntiAd/dianping.js
  → https://raw.githubusercontent.com/zirawell/R-Store/c3364aa3ca23a104d135edd2d03ea20ff2c2ca59/Res/Scripts/AntiAd/dianping.js
- 什么值得买：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/smzdm/smzdm_ads.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/smzdm/smzdm_ads.js
- 什么值得买：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/smzdm/Smzdm.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/smzdm/Smzdm.js
- 盒马：https://raw.githubusercontent.com/zirawell/R-Store/main/Res/Scripts/AntiAd/freshippo.js
  → https://raw.githubusercontent.com/zirawell/R-Store/c3364aa3ca23a104d135edd2d03ea20ff2c2ca59/Res/Scripts/AntiAd/freshippo.js
- 叮咚买菜：https://raw.githubusercontent.com/zirawell/R-Store/main/Res/Scripts/AntiAd/ddxq.js
  → https://raw.githubusercontent.com/zirawell/R-Store/c3364aa3ca23a104d135edd2d03ea20ff2c2ca59/Res/Scripts/AntiAd/ddxq.js
- 菜鸟裹裹：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/header.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/header.js
- 菜鸟裹裹：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/cainiao/cainiao.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/cainiao/cainiao.js
- 百度地图：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/baidumap.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/baidumap.js
- 滴滴出行：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/didi/didiAds.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/didi/didiAds.js
- 12306：https://raw.githubusercontent.com/kokoryh/Script/master/js/12306.js
  → https://raw.githubusercontent.com/kokoryh/Script/d8afcfab97fbfb3d017cfdc759ac7c9c8d784b0d/js/12306.js
- 航旅纵横：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/umetrip/umetrip_ads.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/umetrip/umetrip_ads.js
- 夸克：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/quark.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/quark.js
- Keep：https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/keep.js
  → https://raw.githubusercontent.com/fmz200/wool_scripts/ba0c19e22f5217f010d1e75f15ba74b95970f8ed/Scripts/keep.js
- 广告联盟 SDK（穿山甲/优量汇/快手联盟）：https://raw.githubusercontent.com/app2smile/rules/master/js/adsense.js
  → https://raw.githubusercontent.com/app2smile/rules/df6366a7024e0b3f0aa3510c5b791eea6f3cba89/js/adsense.js
