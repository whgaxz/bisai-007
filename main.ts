// 《雾桥棋局》交接说明
// ------------------
// 回合制战棋：提灯小队四人（提灯人/弩手/盾卫/医师）在 14×6 的雾中长桥格子上
// 推进，对面是 12 名雾中敌人（雾影/雾弩/雾甲）。雾格里的敌人闪避 +40%
// （命中率从 95% 降到 55%，预报面板写明），提灯人半径 2、医师半径 1 的
// 灯光会驱散雾格；驱散与击杀涨连击倍率（常驻大字徽章，上限 ×3.0），
// 分数随倍率放大。点选单位看蓝格移动范围，红框是射程内敌人，点敌人先出
// 伤害预报（伤害/命中率/敌血变化/反击），确认后才攻击；敌方回合 AI 自动
// 推进攻击。休闲不惩罚：医师治疗 +14、可重开一局、自动驾驶能整局代打。
// 四个视图（战斗/布阵地图/名册升级/胜利结算）数字全部印在画面上：回合、
// 行动点、双方总血量、已驱散雾格、剩余敌人、金币、分数与连击倍率。
//
// 游戏本体是 game/index.html 单文件（内嵌 CSS/JS，桌面 Chrome 直接打开可玩，
// 无网络请求、无构建步骤）。截图定格：index.html?shot=battle|map|roster|victory&seed=<n>，
// 页面先用贪心自动驾驶真实模拟若干回合再定格，window.__shotReady 为真后可截图，
// 所以截图里的每个数字都来自真实模拟。window.__autoplay(seed) 是整局自测接口。
//
// 本程序（Node 22 标准库）把 game/ 与 screenshots/ 拷到输出目录，
// 并用 vendor/makefun-game.ts 的 buildDossier 写 dossier.json。
// 输出目录默认 /output，本地可用 MAKEFUN_OUTPUT_DIR 指定：
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// 本轮评分上限：dossier 文本 163,840 字节；截图至多 4 张、每张至多 256KiB；
// game/ 至多 993 个条目、48MiB、单路径至多 1000 字节。
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
