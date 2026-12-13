#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcPath = path.join(rootDir, 'index.html');
const baseHtml = fs.readFileSync(srcPath, 'utf8');

function replaceExact(html, regex, replacement, label) {
  if (!regex.test(html)) {
    throw new Error(`[build-web-bundles] Pattern not found for: ${label}`);
  }
  return html.replace(regex, replacement);
}

function assertAbsent(html, forbiddenList, fileLabel) {
  const bodyPart = (html.split('</head>')[1] || html).split(/<script[\s>]/)[0];
  for (const token of forbiddenList) {
    if (bodyPart.includes(token)) {
      throw new Error(`[build-web-bundles] ${fileLabel} body markup unexpectedly still contains: ${token}`);
    }
  }
}

function syntaxCheckHtml(filePath) {
  const html = fs.readFileSync(filePath, 'utf8');
  const scripts = [...html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/g)];
  for (const [, code] of scripts) {
    if (!code.trim()) continue;
    // eslint-disable-next-line no-new-func
    new Function(code);
  }
}

// =========================================================================
// 1. Build standalone player.html (Guest-only, zero Waiter UI)
// =========================================================================
let playerHtml = baseHtml;
playerHtml = replaceExact(
  playerHtml,
  /<title>[\s\S]*?<\/title>/,
  '<title>轮盘下注 · 玩家专用版</title>',
  'player title'
);
playerHtml = replaceExact(
  playerHtml,
  /<body>/,
  '<body data-app-role="player">',
  'player body role'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*<!-- 服务员端状态徽章 -->[\s\S]*?<div id="top-waiter-status"[\s\S]*?<\/div>\n/,
  '\n',
  'player strip top-waiter-status'
);
playerHtml = replaceExact(
  playerHtml,
  /<!-- 角色切换 -->[\s\S]*?<div class="role-switch"[\s\S]*?<\/div>/,
  '<!-- 玩家专用标识 -->\n        <span class="round-badge" style="color:var(--win-green);border-color:rgba(74,222,128,0.45);">玩家专用版</span>',
  'player role badge'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*<a href="\.\/single-desk\.html"[^>]*>单机版<\/a>/,
  '',
  'player strip single-desk link'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*<!-- =+ -->\s*<!-- 服务员总控快捷收单栏[\s\S]*?<section id="waiter-top-actions"[\s\S]*?<\/section>/,
  '',
  'player strip waiter-top-actions'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*<div id="waiter-merged-banner"[\s\S]*?<\/div>/,
  '',
  'player strip waiter-merged-banner'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*<!-- 服务员端：右侧合并点位归属详情卡 -->[\s\S]*?<div id="waiter-side-legend"[\s\S]*?<\/div>\s*<\/div>/,
  '',
  'player strip waiter-side-legend'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*<!-- =+ -->\s*<!-- 服务员总控下半区[\s\S]*?<section id="waiter-bottom-panel"[\s\S]*?<\/section>/,
  '',
  'player strip waiter-bottom-panel'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*<!-- =+ -->\s*<!-- 弹窗 2：服务员端摄像头扫码收单[\s\S]*?<!-- =+ -->\s*<!-- 弹窗 4：玩家端调整额度/,
  '\n  <!-- ===================================================================== -->\n  <!-- 弹窗 4：玩家端调整额度',
  'player strip scanner & paste modals'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*• 服务员模式下，<strong>点击合并绿桌上的任意筹码<\/strong>即可查看由哪几位客人合压；开奖后中奖筹码自动金框高亮，点错号码可重新点选修正。/,
  '\n        • 点击【生成注单码 / 二维码】后，可直接亮码给服务员扫一扫，或点击转发按钮发送到微信 / WhatsApp。',
  'player info modal hint'
);
playerHtml = replaceExact(
  playerHtml,
  /\s*<!-- 弹窗 6：服务员总控 PIN 密码解锁 -->[\s\S]*?<script src="\.\/vendor\/jsQR\.js"><\/script>/,
  '',
  'player strip PIN modals and jsQR script'
);

assertAbsent(
  playerHtml,
  [
    'waiter-top-actions',
    'waiter-bottom-panel',
    'qr-scanner-modal',
    'paste-slip-modal',
    'pin-unlock-modal',
    'pin-change-modal',
    'btn-mode-waiter',
    'single-desk.html',
    'vendor/jsQR.js'
  ],
  'player.html'
);

if (playerHtml.includes('vendor/jsQR.js')) {
  throw new Error('[build-web-bundles] player.html must not include vendor/jsQR.js');
}
const playerPath = path.join(rootDir, 'player.html');
fs.writeFileSync(playerPath, playerHtml, 'utf8');

// =========================================================================
// 2. Build standalone waiter.html (Waiter command center + PIN + QR + Desk link)
// =========================================================================
let waiterHtml = baseHtml;
waiterHtml = replaceExact(
  waiterHtml,
  /<title>[\s\S]*?<\/title>/,
  '<title>轮盘总控 · 服务员专用版</title>',
  'waiter title'
);
waiterHtml = replaceExact(
  waiterHtml,
  /<body>/,
  '<body data-app-role="waiter">',
  'waiter body role'
);
waiterHtml = replaceExact(
  waiterHtml,
  /\s*<!-- 玩家端身份与额度 -->[\s\S]*?<div id="top-client-identity"[\s\S]*?<\/div>\n/,
  '\n',
  'waiter strip top-client-identity'
);
waiterHtml = replaceExact(
  waiterHtml,
  /<div id="top-waiter-status" class="identity-group hidden">/,
  '<div id="top-waiter-status" class="identity-group">',
  'waiter show top-waiter-status'
);
waiterHtml = replaceExact(
  waiterHtml,
  /<!-- 角色切换 -->[\s\S]*?<div class="role-switch"[\s\S]*?<\/div>/,
  `<!-- 总控模式切换 -->
        <div class="role-switch" role="navigation" aria-label="总控模式">
          <span class="role-btn active" style="cursor:default;">扫码合单</span>
          <a href="./single-desk.html" class="role-btn" style="text-decoration:none;">单机多客</a>
        </div>`,
  'waiter role switch'
);
waiterHtml = replaceExact(
  waiterHtml,
  /\s*<a href="\.\/single-desk\.html"[^>]*>单机版<\/a>/,
  '',
  'waiter strip duplicate single-desk link'
);
waiterHtml = replaceExact(
  waiterHtml,
  /<section id="waiter-top-actions" class="waiter-bar hidden"/,
  '<section id="waiter-top-actions" class="waiter-bar"',
  'waiter show top actions'
);
waiterHtml = replaceExact(
  waiterHtml,
  /<div id="waiter-merged-banner" class="waiter-merged-pill hidden">/,
  '<div id="waiter-merged-banner" class="waiter-merged-pill">',
  'waiter show merged banner'
);
waiterHtml = replaceExact(
  waiterHtml,
  /\s*<!-- 玩家端：筹码面额选择器[\s\S]*?<!-- 服务员端：右侧合并点位归属详情卡 -->/,
  '\n            <!-- 服务员端：右侧合并点位归属详情卡 -->',
  'waiter strip client chip rack, arcade buttons, generate slip'
);
waiterHtml = replaceExact(
  waiterHtml,
  /<div id="waiter-side-legend" class="waiter-inspector-card hidden">/,
  '<div id="waiter-side-legend" class="waiter-inspector-card">',
  'waiter show side legend'
);
waiterHtml = replaceExact(
  waiterHtml,
  /<section id="waiter-bottom-panel" class="waiter-section hidden"/,
  '<section id="waiter-bottom-panel" class="waiter-section"',
  'waiter show bottom panel'
);
waiterHtml = replaceExact(
  waiterHtml,
  /\s*<!-- =+ -->\s*<!-- 弹窗 1：玩家端离线二维码[\s\S]*?<!-- =+ -->\s*<!-- 弹窗 2：服务员端摄像头扫码收单/,
  '\n  <!-- ===================================================================== -->\n  <!-- 弹窗 2：服务员端摄像头扫码收单',
  'waiter strip player-slip-modal'
);
waiterHtml = replaceExact(
  waiterHtml,
  /\s*<!-- =+ -->\s*<!-- 弹窗 4：玩家端调整额度[\s\S]*?<!-- =+ -->\s*<!-- 弹窗 5：完整赔率说明/,
  '\n  <!-- ===================================================================== -->\n  <!-- 弹窗 5：完整赔率说明',
  'waiter strip client-topup-modal'
);
waiterHtml = replaceExact(
  waiterHtml,
  /<div id="pin-unlock-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/,
  `<div id="pin-unlock-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card" style="text-align:center;">
      <div class="modal-head" style="justify-content:center;">
        <h3 class="modal-title">服务员总控安全验证</h3>
      </div>
      <div style="font-size:12px;color:var(--felt-muted);">请输入服务员 PIN 码以进入总控台（默认：<strong style="color:var(--gold-bright);">8888</strong>）</div>
      <input id="pin-unlock-input" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="输入 4 位密码"
        class="code-input" style="font-size:20px;font-weight:900;text-align:center;letter-spacing:0.4em;color:#fff;padding:10px;" />
      <div id="pin-unlock-err" style="font-size:11.5px;color:var(--loss-red);min-height:16px;font-weight:700;"></div>
      <div style="display:flex;gap:8px;">
        <button id="btn-confirm-pin-unlock" type="button" class="btn-sm emerald" style="flex:1;justify-content:center;padding:10px;">解锁进入总控台</button>
      </div>
    </div>
  </div>`,
  'waiter non-dismissible pin modal'
);

assertAbsent(
  waiterHtml,
  [
    'top-client-identity',
    'client-chip-controls',
    'client-arcade-buttons',
    'btn-generate-slip',
    'player-slip-modal',
    'client-topup-modal'
  ],
  'waiter.html'
);

const waiterPath = path.join(rootDir, 'waiter.html');
fs.writeFileSync(waiterPath, waiterHtml, 'utf8');

// Syntax-check all 4 HTML bundles
for (const name of ['index.html', 'single-desk.html', 'player.html', 'waiter.html']) {
  syntaxCheckHtml(path.join(rootDir, name));
}

console.log('✅ Built and syntax-checked player.html and waiter.html successfully:');
for (const name of ['index.html', 'single-desk.html', 'player.html', 'waiter.html']) {
  const bytes = fs.statSync(path.join(rootDir, name)).size;
  console.log(`   - ${name}: ${(bytes / 1024).toFixed(1)} KB`);
}
