// R135 相容輔助：DrawCharacter 目標畫布解析 + 資訊頁身分文字 DOM 遮蔽
import assert from 'node:assert/strict';
import { applyIdentityMask, drawOptions, drawTarget, drawsAvatar, maskNameTags } from '../src/util/bc-draw.js';

const MAIN = { id: 'main' }, PORTRAIT = { id: 'portrait' }, LEGACY = { id: 'legacy' };

// 目標畫布：options.destCanvas > 舊式 args[5] > fallback
assert.equal(drawTarget(['C', 0, 0, 1, { destCanvas: PORTRAIT }], MAIN), PORTRAIT, 'R135 options.destCanvas');
assert.equal(drawTarget(['C', 0, 0, 1, undefined, LEGACY], MAIN), LEGACY, 'legacy 6th argument');
assert.equal(drawTarget(['C', 0, 0, 1, true], MAIN), MAIN, 'legacy boolean 5th argument');
assert.equal(drawTarget(['C', 0, 0, 1, { drawName: false }], MAIN), MAIN, 'options without destCanvas');
assert.equal(drawTarget([], MAIN), MAIN);
assert.deepEqual(drawOptions(['C', 0, 0, 1, null]), {}, 'null options');
assert.equal(drawOptions(['C', 0, 0, 1, { drawName: false }]).drawName, false);

// DOM 遮蔽
const node = (text, css = '') => ({ textContent: text, style: { cssText: css }, dataset: {} });
const nodes = [node('Alice'), node('1234', 'font-weight:bold'), node('Money'), node(' Bob ')];
applyIdentityMask(nodes, ['Alice', '1234', 'Bob'], true);
assert.ok(nodes[0].style.cssText.includes('color:transparent'), 'name masked');
assert.ok(nodes[1].style.cssText.includes('font-weight:bold') && nodes[1].style.cssText.includes('background:#000'), 'keeps original style');
assert.equal(nodes[2].style.cssText, '', 'unrelated text untouched');
assert.ok(nodes[3].style.cssText.includes('background:#000'), 'trimmed match');
const once = nodes[0].style.cssText;
applyIdentityMask(nodes, ['Alice'], true);
assert.equal(nodes[0].style.cssText, once, 'idempotent');
assert.equal(nodes[1].style.cssText, 'font-weight:bold', 'token removed → restored');
applyIdentityMask(nodes, ['Alice'], false);
assert.equal(nodes[0].style.cssText, '', 'inactive → fully restored');
assert.equal(nodes[0].dataset.hscMask, undefined);
// drawAvatar：預設與舊式呼叫都視為有畫；只有明確 false（地圖第二次繪製）才略過
assert.equal(drawsAvatar(['C', 0, 0, 1]), true);
assert.equal(drawsAvatar(['C', 0, 0, 1, true]), true, 'legacy boolean');
assert.equal(drawsAvatar(['C', 0, 0, 1, { drawName: false }]), true);
assert.equal(drawsAvatar(['C', 0, 0, 1, { drawAvatar: false }]), false);

// 地圖名牌遮蔽：只遮 shouldMask 為真者，還原 fillStyle，容忍壞資料
const calls = [];
const ctx = { fillStyle: 'red', fillRect: (...a) => calls.push([ctx.fillStyle, ...a]) };
const tags = [{ C: { id: 'me' }, rect: [1, 2, 3, 4] }, { C: { id: 'other' }, rect: [10, 20, 30, 40] }, null, { C: { id: 'other' }, rect: [1] }];
assert.equal(maskNameTags(tags, ctx, C => C.id === 'other'), 1);
assert.deepEqual(calls, [['black', 10, 20, 30, 40]]);
assert.equal(ctx.fillStyle, 'red', 'fillStyle restored');
assert.equal(maskNameTags(undefined, ctx, () => true), 0);

console.log('test-bc-draw: ok');
