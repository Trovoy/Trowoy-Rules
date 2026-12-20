// SurgeBlock 生成器：从上游大合集里按 App 拆出去广告规则，清理后输出独立 Surge 模块。
// 用法：node build.mjs [--refresh] [--update-pins]
//   --refresh      重新下载上游模块（默认用 upstream/ 下的缓存，没有缓存时自动下载）
//   --update-pins  把第三方脚本重新固定到各仓库当前最新提交（默认沿用 pins.json）
import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const args = new Set(process.argv.slice(2));
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "apps.json"), "utf8"));
const UP_FILE = path.join(ROOT, "upstream", "blockAds.module");
const PIN_FILE = path.join(ROOT, "pins.json");
const OUT = path.join(ROOT, "modules");
const SECTIONS = ["General", "Rule", "Header Rewrite", "URL Rewrite", "Body Rewrite", "Map Local", "Script"];
const report = { dropped: [], dedup: 0, deadRules: [], addedHosts: [], unusedHosts: [], badHosts: [], badRegex: [], missing: [], broad: [], rejectedHosts: [], templateArgs: [], scripts: new Map() };

// ---------- 下载 ----------
async function fetchText(url, headers = {}) {
  const r = await fetch(url, { headers: { "User-Agent": "SurgeBlock-build", ...headers } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}
if (args.has("--refresh") || !fs.existsSync(UP_FILE)) {
  fs.mkdirSync(path.dirname(UP_FILE), { recursive: true });
  fs.writeFileSync(UP_FILE, await fetchText(cfg.upstream));
  console.log("已下载上游模块");
}
const upstream = fs.readFileSync(UP_FILE, "utf8").replace(/\r\n/g, "\n");
const upDate = (upstream.match(/^#!date=(.*)$/m) || [])[1] || "未知";

// ---------- 解析上游：按 [Section] 和 "# > 名称" 切块 ----------
const blocks = []; // {name, section, lines}
let section = null, cur = null, globalHosts = [];
for (const line of upstream.split("\n")) {
  const sec = line.match(/^\[(.+)\]$/);
  if (sec) { section = sec[1]; cur = null; continue; }
  if (section === "MITM") {
    const m = line.match(/^hostname\s*=\s*(?:%APPEND%)?\s*(.*)$/);
    if (m) globalHosts = splitHosts(m[1]);
    continue;
  }
  const head = line.match(/^# > (.+)$/);
  if (head) { cur = { name: head[1].trim(), section, lines: [] }; blocks.push(cur); continue; }
  if (/^# >{5,}/.test(line)) { cur = null; continue; }
  if (cur) cur.lines.push(line);
}

function splitHosts(s) { return s.split(",").map(x => x.trim()).filter(Boolean); }

// ---------- 主机名与 URL 模式 ----------
const HOST_OK = /^-?[a-z0-9*?]([a-z0-9*?.-]*[a-z0-9*?])?(:\d+)?$/i;
function validHost(h) { return HOST_OK.test(h) && h.replace(/^-/, "").includes("."); }
function sampleHosts(h) {
  const base = h.replace(/^-/, "").replace(/:\d+$/, "");
  if (!/[*?]/.test(base)) return [base, `${base}:443`];
  const set = new Set();
  for (const [star, qm] of [["a", "1"], ["1", "1"], ["b1", "a"]]) {
    const s = base.replace(/\*/g, star).replace(/\?/g, qm);
    set.add(s);
    set.add(`${s}:443`);
  }
  return [...set];
}

// 取出规则行里的 URL 正则（含 [Rule] 里的 URL-REGEX）
function urlPatterns(sectionName, line) {
  const t = line.trim();
  if (!t || t.startsWith("#")) return [];
  if (sectionName === "Rule") {
    const out = [];
    for (const m of t.matchAll(/URL-REGEX,\s*(?:"([^"]+)"|([^,)\s]+))/gi)) out.push(m[1] ?? m[2]);
    return out;
  }
  if (sectionName === "URL Rewrite" || sectionName === "Map Local") return [t.split(/\s+/)[0]];
  if (sectionName === "Body Rewrite" || sectionName === "Header Rewrite") {
    const p = t.split(/\s+/)[1];
    return p ? [p] : [];
  }
  if (sectionName === "Script") {
    const m = t.match(/pattern=(?:"([^"]+)"|(.+?)(?=,\s*(?:script-path|requires-body|binary-body-mode|max-size|timeout|debug|argument|cronexp)=|$))/);
    return m ? [(m[1] ?? m[2]).trim()] : [];
  }
  return [];
}
function findMatchingParen(s, openIdx) {
  let d = 0;
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === "\\") { i++; continue; }
    if (s[i] === "(") d++;
    else if (s[i] === ")") { d--; if (d === 0) return i; }
  }
  return -1;
}
function splitTopLevel(s) {
  const parts = [];
  let d = 0, start = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\") { i++; continue; }
    if (s[i] === "(") d++;
    else if (s[i] === ")") d--;
    else if (s[i] === "|" && d === 0) { parts.push(s.slice(start, i)); start = i + 1; }
  }
  parts.push(s.slice(start));
  return parts;
}
// 从协议后的剩余正则里切出主机部分（支持开头多域名带路径分组，如 (a.com/x|b.com/y)，也支持紧贴域名的 (/path|...)）
function hostPartsFromRest(rest) {
  if (rest.startsWith("(")) {
    const end = findMatchingParen(rest, 0);
    if (end > 0) {
      const inner = rest.slice(1, end).replace(/^\?:/, "");
      const tail = rest.slice(end + 1);
      const alts = splitTopLevel(inner);
      if (alts.length > 1 && alts.some(a => /(?:\\\/|\/)/.test(a))) {
        return alts.flatMap(a => hostPartsFromRest(a + tail));
      }
    }
  }
  let depth = 0, out = "";
  for (let i = 0; i < rest.length; i++) {
    const c = rest[i];
    if (depth === 0) {
      if (c === "\\" && (rest[i + 1] === "/" || rest[i + 1] === "?")) break;
      if (c === "/" || c === "$") break;
      if (c === "(" && /^\((?:\?:)?(?:\\\/|\/)/.test(rest.slice(i))) break;
    }
    if (c === "\\") { out += c + (rest[i + 1] ?? ""); i++; continue; }
    if (c === "(") depth++;
    if (c === ")") depth--;
    out += c;
  }
  return out ? [out] : [];
}
// 从 URL 正则里提取需要 MITM 的 HTTPS 主机正则列表；纯 http:// 不需要 MITM
function extractHttpsHostParts(re) {
  const branches = splitTopLevel(re);
  if (branches.length > 1) {
    const parts = [];
    let anyHttps = false;
    for (const b of branches) {
      const r = extractHttpsHostParts(b);
      if (r.https) {
        anyHttps = true;
        if (r.parts) parts.push(...r.parts);
      }
    }
    return { https: anyHttps, parts: parts.length ? parts : (anyHttps ? null : []) };
  }
  const hadAnchor = re.startsWith("^");
  const s = re.replace(/^\^/, "");
  // 兼容协议拆进分组的写法，例如 ^http(s:\/\/tiebac|:\/\/c\.tieba)\.baidu\.com\/...
  if (s.startsWith("http(")) {
    const end = findMatchingParen(s, 4);
    if (end > 4) {
      const inner = s.slice(5, end).replace(/^\?:/, "");
      const tail = s.slice(end + 1);
      const alts = splitTopLevel(inner);
      if (alts.some(a => /^s?\??:(?:\\\/|\/){2}/.test(a))) {
        const parts = [];
        for (const a of alts) {
          const sm = a.match(/^s\??:(?:\\\/|\/){2}/);
          if (sm) parts.push(...hostPartsFromRest(a.slice(sm[0].length) + tail));
        }
        return { https: parts.length > 0, parts };
      }
    }
  }
  if (/^http\??:(?:\\\/|\/){2}/.test(s)) return { https: false, parts: [] };
  const m = s.match(/^(?:https\??|http\(\?:s\)\??|\(\?:https\??\)\??):(?:\\\/|\/){2}/);
  if (m) return { https: true, parts: hostPartsFromRest(s.slice(m[0].length)) };
  // 顶层 | 右侧无协议前缀的分支（如 (home\.umetrip\.com)\/...）会同时匹配 https
  if (!hadAnchor && /(?:\\\/|\/)/.test(s)) return { https: true, parts: hostPartsFromRest(s) };
  return { https: true, parts: null };
}
// 把主机正则粗略展开成一个具体主机名，用来和通配主机比对
function sampleFromRegex(hp) {
  let out = "", i = 0;
  hp = splitTopLevel(hp)[0];
  while (i < hp.length) {
    const c = hp[i];
    let piece = "";
    if (c === "\\") { const n = hp[i + 1]; piece = n === "d" ? "1" : n === "w" ? "a" : n; i += 2; }
    else if (c === "(") {
      let d = 1, j = i + 1;
      while (j < hp.length && d) { if (hp[j] === "\\") j++; else if (hp[j] === "(") d++; else if (hp[j] === ")") d--; j++; }
      let inner = hp.slice(i + 1, j - 1).replace(/^\?:/, "");
      piece = sampleFromRegex(inner); i = j;
    } else if (c === "[") { const j = hp.indexOf("]", i + 1); piece = hp[i + 1] === "^" ? "a" : (hp[i + 1] === "\\" ? hp[i + 2] : hp[i + 1]); i = j + 1; }
    else if (c === ".") {
      const next = hp[i + 1];
      piece = (next === "*" || next === "+" || next === "?" || next === "{") ? "a" : ".";
      i++;
    }
    else { piece = c; i++; }
    const q = hp[i];
    if (q === "?" || q === "*") { piece = ""; i++; if (hp[i] === "?") i++; }
    else if (q === "+") { i++; if (hp[i] === "?") i++; }
    else if (q === "{") { i = hp.indexOf("}", i) + 1; if (hp[i] === "?") i++; }
    out += piece;
  }
  return out.replace(/:\d+$/, "");
}
function wildToRegex(h) { return new RegExp("^" + h.replace(/^-/, "").replace(/:\d+$/, "").replace(/[.+^$()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "i"); }
const CANARY = ["zz-canary.example.com", "1.2.3.4", "1.2.3.4:12345", "zz.com", "zz.cn", "x.y.zz.com.cn"];
// Surge 用 ICU 正则，支持原子分组 (?>...)；JS 不支持，校验时换成普通分组
function jsSafe(p) { return p.replace(/\(\?>/g, "(?:"); }
function hostMatcher(hp) {
  if (hp == null) return null;
  try { return new RegExp("^(?:" + jsSafe(hp) + ")(?::\\d+)?$", "i"); } catch { return null; }
}

// ---------- 规则行清理 ----------
const DROP_HOSTS = new Map((cfg.dropHosts || []).map(d => [d.host, d.reason]));
const DROP = cfg.drop.map(d => ({ re: new RegExp(d.pattern), reason: d.reason }));
const COMMENTED_RULE = /^#\s*(\^|https?:|DOMAIN|IP-|AND,|OR,|USER-AGENT|URL-REGEX|http-re|[^=\s#]+\s*=\s*type=)/i;

function collectApp(app) {
  const bySec = Object.fromEntries(SECTIONS.map(s => [s, []]));
  const hosts = [...(app.hosts || [])], optionalNote = [];
  const found = blocks.filter(b => app.sources.includes(b.name));
  for (const src of app.sources) if (!found.some(b => b.name === src)) report.missing.push(`${app.name}：上游没有「${src}」`);
  for (const b of found) {
    if (!bySec[b.section]) continue;
    for (const raw of b.lines) {
      const line = raw.replace(/\s+$/, "");
      const hm = line.match(/^#\s*hostname\s*=\s*(.*)$/);
      if (hm) { for (const h of splitHosts(hm[1])) if (!hosts.includes(h)) hosts.push(h); continue; }
      if (/如开启可自行添加主机名/.test(line)) { optionalNote.push(line); bySec[b.section].push(line); continue; }
      if (COMMENTED_RULE.test(line)) continue;
      const d = DROP.find(d => d.re.test(line));
      if (d) { report.dropped.push(`${app.name}｜${line}｜${d.reason}`); continue; }
      bySec[b.section].push(line);
    }
  }
  // apps.json 里手写的规则（抓包补的），排在上游规则之后
  for (const [s, lines] of Object.entries(app.extra || {})) {
    if (!bySec[s]) { report.badRegex.push(`${app.name}｜extra 里的段落「${s}」不认识`); continue; }
    if (bySec[s].length) bySec[s].push("");
    bySec[s].push("# 抓包补充（SurgeBlock）", ...lines);
  }
  // 去重（只针对规则行），压缩空行
  for (const s of SECTIONS) {
    const seen = new Set(), out = [];
    for (const l of bySec[s]) {
      if (l && !l.startsWith("#")) { if (seen.has(l)) { report.dedup++; continue; } seen.add(l); }
      if (!l && (!out.length || !out[out.length - 1])) continue;
      out.push(l);
    }
    while (out.length && !out[out.length - 1]) out.pop();
    while (out.length && (!out[0])) out.shift();
    // 只剩注释的段落视为空
    bySec[s] = out.some(l => l && !l.startsWith("#")) ? out : [];
  }
  return { app, bySec, hosts, found: found.length + (app.extra ? 1 : 0) };
}

// ---------- MITM 主机名核对 ----------
function checkHosts(entry) {
  const { app, bySec } = entry;
  let hosts = [];
  // 被 DOMAIN/DOMAIN-SUFFIX 整个拒绝的主机，请求到不了 MITM，解密没有意义
  const rejected = bySec.Rule.map(l => l.match(/^(DOMAIN|DOMAIN-SUFFIX),([^,]+),REJECT/)).filter(Boolean);
  const isRejected = h => rejected.some(([, t, d]) => h === d || (t === "DOMAIN-SUFFIX" && h.endsWith("." + d)));
  for (const h of entry.hosts) {
    if (!validHost(h)) { report.badHosts.push(`${app.name}：${h}`); continue; }
    if (DROP_HOSTS.has(h)) { report.dropped.push(`${app.name}｜MITM 主机 ${h}｜${DROP_HOSTS.get(h)}`); continue; }
    if (!/[*?]/.test(h) && isRejected(h)) { report.rejectedHosts.push(`${app.name}：${h}`); continue; }
    hosts.push(h);
  }
  const matchers = [];
  for (const s of SECTIONS) for (const l of bySec[s]) {
    if (s === "Script" && /\{\{\{[^}]+\}\}\}/.test(l)) {
      const name = (l.match(/^([^=#][^=]*?)\s*=/) || [])[1]?.trim() || l;
      const vars = [...l.matchAll(/\{\{\{([^}]+)\}\}\}/g)].map(m => m[1]);
      report.templateArgs.push(`${app.name}｜${name}｜${vars.join(", ")}`);
    }
    for (const p of urlPatterns(s, l)) {
      try { new RegExp(jsSafe(p)); } catch (e) { report.badRegex.push(`${app.name}｜${p}｜${e.message}`); }
      const { https, parts } = extractHttpsHostParts(p);
      if (!https || !parts) continue;
      for (const hp of parts) matchers.push({ p, m: hostMatcher(hp), hp });
    }
  }
  const used = new Set();
  for (const { p, m, hp } of matchers) {
    if (!m) continue; // 解析不了的模式不判断
    if (CANARY.some(c => m.test(c))) { report.broad.push(`${app.name}｜${p}`); continue; } // 宽泛模式（IP、任意域名），不据此增删主机
    let hit = hosts.filter(h => !h.startsWith("-") && sampleHosts(h).some(sh => m.test(sh)));
    const sample = sampleFromRegex(hp);
    for (const h of hosts) if (/[*?]/.test(h) && !hit.includes(h) && wildToRegex(h).test(sample)) hit.push(h);
    if (!hit.length) {
      const extra = globalHosts.filter(h => validHost(h) && !h.startsWith("-") && !DROP_HOSTS.has(h) && !(!/[*?]/.test(h) && isRejected(h)) && sampleHosts(h).some(sh => m.test(sh)));
      if (extra.length) { for (const h of extra) if (!hosts.includes(h)) { hosts.push(h); report.addedHosts.push(`${app.name}：${h}（规则 ${p}）`); } hit = extra; }
      else if (!isRejected(sample)) report.deadRules.push(`${app.name}｜${p}`);
    }
    hit.forEach(h => used.add(h));
  }
  const forced = new Set(app.hosts || []); // apps.json 里手写的主机始终保留
  const kept = hosts.filter(h => h.startsWith("-") || used.has(h) || forced.has(h));
  for (const h of hosts) if (!kept.includes(h)) report.unusedHosts.push(`${app.name}：${h}`);
  entry.mitm = kept;
  return entry;
}

// ---------- 第三方脚本固定版本 ----------
const pins = fs.existsSync(PIN_FILE) ? JSON.parse(fs.readFileSync(PIN_FILE, "utf8")) : {};
const RAW = /^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/((?:refs\/heads\/)?[^/]+)\/(.+)$/;
const GH_RAW = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/raw\/([^/]+)\/(.+)$/;
async function pinRepo(owner, repo, ref) {
  const key = `${owner}/${repo}@${ref}`;
  if (pins[key] && !args.has("--update-pins")) return pins[key];
  const j = JSON.parse(await fetchText(`https://api.github.com/repos/${owner}/${repo}/commits/${ref}`, { Accept: "application/vnd.github+json" }));
  pins[key] = j.sha;
  return j.sha;
}
async function pinScripts(entries) {
  for (const e of entries) {
    const out = [];
    for (const l of e.bySec.Script) {
      const m = l.match(/script-path=([^,\s]+)/);
      if (!m) { out.push(l); continue; }
      const url = m[1];
      const g = url.match(RAW) || url.match(GH_RAW);
      let pinned = url;
      if (g && !/^[0-9a-f]{40}$/.test(g[3])) {
        try {
          const sha = await pinRepo(g[1], g[2], g[3].replace(/^refs\/heads\//, ""));
          pinned = `https://raw.githubusercontent.com/${g[1]}/${g[2]}/${sha}/${g[4]}`;
        } catch (err) { console.warn("固定失败，保留原链接：", url, err.message); }
      }
      const rec = report.scripts.get(url) || { pinned, apps: new Set() };
      rec.apps.add(e.app.name); report.scripts.set(url, rec);
      out.push(l.replace(url, pinned));
    }
    e.bySec.Script = out;
  }
  fs.writeFileSync(PIN_FILE, JSON.stringify(Object.fromEntries(Object.entries(pins).sort()), null, 2) + "\n");
}

// ---------- 输出模块 ----------
function render({ name, desc, entries }) {
  const L = [
    `#!name=${name}`,
    `#!desc=${desc}`,
    `#!category=SurgeBlock`,
    `#!author=SurgeBlock（规则整理自 fmz200/wool_scripts 等）`,
    `#!date=${upDate}`,
    `#!requirement=CORE_VERSION>=20`,
    "",
  ];
  const usedNames = new Map();
  for (const s of SECTIONS) {
    let body = [];
    if (s === "General") {
      // 合并同名 %APPEND% 键
      const merged = new Map();
      for (const e of entries) for (const l of e.bySec.General) {
        const m = l.match(/^([\w-]+)\s*=\s*%APPEND%\s*(.*)$/);
        if (m) { const set = merged.get(m[1]) || []; for (const v of splitHosts(m[2])) if (!set.includes(v)) set.push(v); merged.set(m[1], set); }
      }
      body = [...merged].map(([k, v]) => `${k} = %APPEND% ${v.join(", ")}`);
    } else {
      for (const e of entries) {
        let lines = e.bySec[s];
        if (!lines.length) continue;
        if (s === "Script") lines = lines.map(l => {
          const m = l.match(/^([^=#][^=]*?)\s*=\s*type=/);
          if (!m) return l;
          const n = m[1].trim(), c = (usedNames.get(n) || 0) + 1; usedNames.set(n, c);
          return c === 1 ? l : l.replace(m[1], `${n}_${c}`);
        });
        if (entries.length > 1) body.push(`# ===== ${e.app.name} =====`);
        body.push(...lines, "");
      }
      while (body.length && !body[body.length - 1]) body.pop();
    }
    if (body.length) L.push(`[${s}]`, ...body, "");
  }
  const hosts = [];
  for (const e of entries) for (const h of e.mitm) if (!hosts.includes(h)) hosts.push(h);
  if (hosts.length) L.push("[MITM]", `hostname = %APPEND% ${hosts.join(", ")}`, "");
  return { text: L.join("\n"), hosts: hosts.length };
}

const appEntries = new Map();
for (const g of cfg.groups) for (const a of g.apps) appEntries.set(a.id, checkHosts(collectApp(a)));
const sdkEntry = checkHosts(collectApp(cfg.sdk));
await pinScripts([...appEntries.values(), sdkEntry]);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "apps"), { recursive: true });
const summary = [];
function write(file, mod) {
  const r = render(mod);
  fs.writeFileSync(path.join(OUT, file), r.text);
  const rules = r.text.split("\n").filter(l => l && !l.startsWith("#") && !l.startsWith("[") && !l.startsWith("hostname")).length;
  summary.push({ file, rules, hosts: r.hosts });
}
for (const [id, e] of appEntries) {
  if (!e.found) continue;
  write(`apps/${id}.sgmodule`, { name: `去广告·${e.app.name}`, desc: e.app.desc || `${e.app.name}：开屏、弹窗、信息流广告。改完需清缓存或重装 App 才能去掉已缓存的开屏图。`, entries: [e] });
}
const prio = cfg.priority.map(id => appEntries.get(id)).filter(e => e && e.found);
write("Priority.sgmodule", { name: "去广告·常用", desc: `常用 App 合集：${prio.map(e => e.app.name).join("、")}`, entries: prio });
const all = [...appEntries.values()].filter(e => e.found);
write("All.sgmodule", { name: "去广告·全部", desc: `${all.length} 个常用国内 App 合集。只用其中几个的话，装 apps/ 里的单独模块更省 MITM。`, entries: all });
write("AdSDK.sgmodule", { name: "去广告·广告联盟 SDK", desc: "拦截穿山甲、优量汇、快手联盟等广告 SDK，对没单独适配的小游戏、工具类 App 也有效。个别 App 的激励视频（看广告领奖励）会因此失效。", entries: [sdkEntry] });

// ---------- 报告 ----------
const sec = (title, arr) => `\n## ${title}（${arr.length}）\n\n` + (arr.length ? arr.map(x => `- ${x}`).join("\n") : "无") + "\n";
let md = `# 生成报告\n\n上游：${cfg.upstream}\n上游更新时间：${upDate}\n\n| 文件 | 规则行 | MITM 主机 |\n|---|---|---|\n` +
  summary.map(s => `| ${s.file} | ${s.rules} | ${s.hosts} |`).join("\n") + "\n";
md += `\n上游合集 MITM 主机数：${globalHosts.length}\n去掉的重复规则：${report.dedup} 行\n`;
md += sec("上游缺失的 App", report.missing);
md += sec("按策略删掉的规则", report.dropped);
md += sec("上游写错的主机名（已剔除）", report.badHosts);
md += sec("规则用到、但该 App 没声明的主机（已从上游总表补上）", report.addedHosts);
md += sec("规则找不到对应 MITM 主机（不会生效，需抓包确认）", report.deadRules);
md += sec("声明了但没有任何规则用到的 MITM 主机（已剔除，减少解密）", report.unusedHosts);
md += sec("已被 REJECT 整个拦掉、无需解密的主机（已剔除）", report.rejectedHosts);
md += sec("正则无法编译", report.badRegex);
md += sec("宽泛模式（按 IP 或任意域名匹配，只在已解密的主机上生效，未据此增删主机）", report.broad);
md += sec("未展开的脚本模板参数（上游遗留占位符）", report.templateArgs);
md += `\n## 第三方脚本（${report.scripts.size}，已固定到具体提交）\n\n` +
  [...report.scripts].map(([u, r]) => `- ${[...r.apps].join("、")}：${u}${r.pinned !== u ? `\n  → ${r.pinned}` : "（未固定）"}`).join("\n") + "\n";
fs.writeFileSync(path.join(ROOT, "report.md"), md);
console.table(summary);
console.log(`重复 ${report.dedup}，删除 ${report.dropped.length}，坏主机 ${report.badHosts.length}，补主机 ${report.addedHosts.length}，失效规则 ${report.deadRules.length}，剔除主机 ${report.unusedHosts.length}，脚本 ${report.scripts.size}`);
