#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const SDK_ROOT = process.env.ANDROID_SDK_ROOT || '/opt/android-sdk';
const BUILD_TOOLS = path.join(SDK_ROOT, 'build-tools', '35.0.0');
const ANDROID_JAR = path.join(SDK_ROOT, 'platforms', 'android-35', 'android.jar');

const AAPT2 = path.join(BUILD_TOOLS, 'aapt2');
const D8 = path.join(BUILD_TOOLS, 'd8');
const ZIPALIGN = path.join(BUILD_TOOLS, 'zipalign');
const APKSIGNER = path.join(BUILD_TOOLS, 'apksigner');

const KEYSTORE_PATH = path.join(rootDir, 'android', 'clubroulette-release.jks');
const KEY_ALIAS = 'clubroulette';
const KEY_PASS = process.env.CLUB_APK_KEYPASS || 'ClubRoulette2026!';

const DIST_DIR = path.join(rootDir, 'dist');

const TARGETS = [
  {
    id: 'player',
    apkName: 'ClubRoulette-Player-v1.0.apk',
    assets: [
      { from: 'player.html', to: 'player.html' }
    ]
  },
  {
    id: 'waiter',
    apkName: 'ClubRoulette-Waiter-v1.0.apk',
    assets: [
      { from: 'waiter.html', to: 'waiter.html' },
      { from: 'single-desk.html', to: 'single-desk.html' },
      { from: path.join('vendor', 'jsQR.js'), to: path.join('vendor', 'jsQR.js') }
    ]
  }
];

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { stdio: 'pipe', encoding: 'utf8', ...opts });
}

function collectFiles(dir, ext) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full, ext));
    else if (!ext || entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

function ensureKeystore() {
  if (fs.existsSync(KEYSTORE_PATH)) return;
  console.log('🔑 Generating local release keystore (gitignored)...');
  fs.mkdirSync(path.dirname(KEYSTORE_PATH), { recursive: true });
  run('keytool', [
    '-genkeypair',
    '-v',
    '-keystore', KEYSTORE_PATH,
    '-alias', KEY_ALIAS,
    '-keyalg', 'RSA',
    '-keysize', '2048',
    '-validity', '10000',
    '-storepass', KEY_PASS,
    '-keypass', KEY_PASS,
    '-dname', 'CN=Club Roulette Settlement, OU=Club Ops, O=ClubRoulette, L=Kuala Lumpur, S=WP, C=MY'
  ]);
}

function buildTarget(target) {
  const appDir = path.join(rootDir, 'android', target.id);
  const assetsDir = path.join(appDir, 'assets');
  const buildDir = path.join(appDir, 'build');
  const resCompiled = path.join(buildDir, 'res.zip');
  const genDir = path.join(buildDir, 'gen');
  const classesDir = path.join(buildDir, 'classes');
  const dexDir = path.join(buildDir, 'dex');
  const nodexApk = path.join(buildDir, 'unsigned-nodex.apk');
  const unsignedApk = path.join(buildDir, 'unsigned.apk');
  const alignedApk = path.join(buildDir, 'aligned.apk');
  const finalApk = path.join(DIST_DIR, target.apkName);

  console.log(`\n📦 Building ${target.apkName} (${target.id})...`);

  // Clean build & assets dirs
  fs.rmSync(buildDir, { recursive: true, force: true });
  fs.rmSync(assetsDir, { recursive: true, force: true });
  fs.mkdirSync(genDir, { recursive: true });
  fs.mkdirSync(classesDir, { recursive: true });
  fs.mkdirSync(dexDir, { recursive: true });
  fs.mkdirSync(assetsDir, { recursive: true });

  // Stage assets
  for (const item of target.assets) {
    const src = path.join(rootDir, item.from);
    const dst = path.join(assetsDir, item.to);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }

  // 1. Compile Android resources
  run(AAPT2, ['compile', '--dir', path.join(appDir, 'res'), '-o', resCompiled]);

  // 2. Link resources + manifest + assets -> unsigned-nodex.apk + R.java
  run(AAPT2, [
    'link',
    '-I', ANDROID_JAR,
    '--manifest', path.join(appDir, 'AndroidManifest.xml'),
    '--java', genDir,
    '-A', assetsDir,
    '--min-sdk-version', '24',
    '--target-sdk-version', '35',
    '--version-code', '1',
    '--version-name', '1.0.0',
    '-o', nodexApk,
    resCompiled
  ]);

  // 3. Compile Java sources
  const javaFiles = [
    ...collectFiles(path.join(appDir, 'src'), '.java'),
    ...collectFiles(genDir, '.java')
  ];
  run('javac', [
    '--release', '11',
    '-encoding', 'UTF-8',
    '-classpath', ANDROID_JAR,
    '-d', classesDir,
    ...javaFiles
  ]);

  // 4. Convert .class -> classes.dex
  const classFiles = collectFiles(classesDir, '.class');
  run(D8, [
    '--release',
    '--min-api', '24',
    '--lib', ANDROID_JAR,
    '--output', dexDir,
    ...classFiles
  ]);

  // 5. Append classes.dex cleanly into unsigned.apk (preserving uncompressed resources.arsc!)
  fs.copyFileSync(nodexApk, unsignedApk);
  run('python3', [
    '-c',
    `
import sys, zipfile
apk_path, dex_path = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(apk_path, 'a', compression=zipfile.ZIP_DEFLATED) as zf:
    zf.write(dex_path, 'classes.dex')
`,
    unsignedApk,
    path.join(dexDir, 'classes.dex')
  ]);

  // 6. Zipalign (4-byte alignment required for Android 11+ / API 35)
  run(ZIPALIGN, ['-f', '-p', '4', unsignedApk, alignedApk]);

  // 7. Sign APK (v1 + v2 + v3)
  fs.mkdirSync(DIST_DIR, { recursive: true });
  run(APKSIGNER, [
    'sign',
    '--ks', KEYSTORE_PATH,
    '--ks-key-alias', KEY_ALIAS,
    '--ks-pass', `pass:${KEY_PASS}`,
    '--key-pass', `pass:${KEY_PASS}`,
    '--v1-signing-enabled', 'true',
    '--v2-signing-enabled', 'true',
    '--v3-signing-enabled', 'true',
    '--out', finalApk,
    alignedApk
  ]);

  // Remove .idsig sidecar from dist/
  const idsig = `${finalApk}.idsig`;
  if (fs.existsSync(idsig)) fs.unlinkSync(idsig);

  // 8. Verify zipalign, resources.arsc ZIP_STORED, and apksigner signature!
  run(ZIPALIGN, ['-c', '-p', '4', finalApk]);
  const verifyOut = run(APKSIGNER, ['verify', '--verbose', finalApk]);
  const arscCheck = run('python3', [
    '-c',
    `
import sys, zipfile
with zipfile.ZipFile(sys.argv[1], 'r') as zf:
    arsc = zf.getinfo('resources.arsc')
    assert arsc.compress_type == zipfile.ZIP_STORED, f'resources.arsc not stored: {arsc.compress_type}'
    assets = [n for n in zf.namelist() if n.startswith('assets/')]
    print('ARSC=STORED ASSETS=' + ','.join(sorted(assets)))
`,
    finalApk
  ]).trim();

  const sizeKB = (fs.statSync(finalApk).size / 1024).toFixed(1);
  console.log(`✅ Signed & verified ${target.apkName} (${sizeKB} KB)`);
  console.log(`   ${arscCheck}`);
  const schemes = verifyOut
    .split('\n')
    .filter(l => l.includes('Verified using'))
    .map(l => l.trim())
    .join(' | ');
  console.log(`   ${schemes}`);
}

// Step 0: Rebuild web bundles so APKs always ship latest player.html / waiter.html
run('node', [path.join(__dirname, 'build-web-bundles.mjs')], { stdio: 'inherit' });
ensureKeystore();
for (const target of TARGETS) {
  buildTarget(target);
}
console.log('\n🎉 All APKs built and verified successfully in dist/!');
