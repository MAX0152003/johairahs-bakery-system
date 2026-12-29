import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const app = read('app.js');
const css = read('ui-retail-v410.css');
const scanner = app.slice(app.indexOf('function scanCamera('), app.indexOf('function manualRepairAllowed('));

test('scanner keeps real capture and lookup controls without decorative reticle or scan grid', () => {
  assert.ok(scanner.includes('<video autoplay muted playsinline'));
  assert.ok(scanner.includes('id="cameraStatus"'));
  assert.ok(scanner.includes('id="readLabelNow"'));
  assert.ok(scanner.includes('id="cameraImageInput"'));
  assert.ok(scanner.includes('id="manualBarcodeForm"'));
  assert.doesNotMatch(scanner, /j27-camera-frame|j311-camera-dot|j330-scan-beam|j360-camera-indicator/);
  assert.doesNotMatch(scanner, /Align the product within|Hold the barcode inside|Keep the product inside the grid/i);
});

test('scanner camera stage uses the restrained legacy camera color', () => {
  assert.match(css, /\.j410-scanner \.camera-stage\{[^}]*background:#141817!important/);
});

test('release assets and offline shell stay synchronized', () => {
  const html = read('index.html');
  const worker = read('sw.js');
  assert.match(html, /name="app-build" content="1058"/);
  assert.match(html, /\/app\.js\?v=105800/);
  assert.match(worker, /APP_BUILD='1058'/);
  assert.match(worker, /johairahs-shell-v1058-aura-system-polish/);
  assert.ok(worker.includes('/gcash-v103.js?v=105400'));
});
