import assert from 'node:assert/strict';
import { buildExport, mergeImport, normalizeSettings, serializeSettings } from '../src/core/settings-data.js';
globalThis.window = {};
const { makeDefaultConfig } = await import('../src/core/config.js');
const defaults = makeDefaultConfig();
const changed = { ...defaults, autoWakeMin: 75, hypnoExtend: false, hypnoExtendSec: 320 };
const saved = serializeSettings(changed);
assert.deepEqual(Object.keys(saved).filter(k => k !== 'v').sort(), Object.keys(defaults).filter(k => k !== 'sounds').sort());
assert.deepEqual(normalizeSettings(defaults, JSON.parse(JSON.stringify(saved))), changed);
const legacy = normalizeSettings(defaults, { nameCensor: true, wakeWord: 'awake', arousalStep: 12, allowOthersEdit: true });
assert.equal(legacy.nameCensor, 'player');
assert.deepEqual(legacy.wakeWords, ['awake']);
assert.equal(legacy.arousalStepVoice, 12);
assert.equal(legacy.editModes.catalyst, 'any');
const invalid = normalizeSettings(defaults, { autoWakeMin: 1000, intensity: 'bad', enabled: 'false', hypnoExtendSec: -1, editModes: { catalyst: 'invalid' }, responseList: [null, 'ok'] });
assert.equal(invalid.autoWakeMin, 99);
assert.equal(invalid.intensity, defaults.intensity);
assert.equal(invalid.enabled, defaults.enabled);
assert.equal(invalid.hypnoExtendSec, 10);
assert.deepEqual(invalid.responseList, ['ok']);
for (const bad of ['"><img src=x onerror=alert(1)>', 'red', '#12345', '#gggggg', 123, null]) {
    assert.equal(normalizeSettings(defaults, { hypnoAnimColor: bad }).hypnoAnimColor, defaults.hypnoAnimColor, `hypnoAnimColor must reject ${String(bad)}`);
}
assert.equal(normalizeSettings(defaults, { hypnoAnimColor: '#A1b2C3' }).hypnoAnimColor, '#A1b2C3');
for (const input of [null, [], 2, 'bad']) assert.throws(() => normalizeSettings(defaults, input));
assert.equal(serializeSettings({ ...defaults, textSource: 'DB' }).customTexts.length, 0);

// 匯出／匯入
const mine = { ...makeDefaultConfig(), lang: 'JA', volume: 20, muted: true };
mine.sounds.hypno = ['idb:local', 'https://example.com/a.mp3'];
const exported = buildExport(mine);
for (const key of ['lang', 'volume', 'muted']) assert.ok(!(key in exported), key);
assert.deepEqual(exported.sounds.hypno, ['', 'https://example.com/a.mp3']);
const remote = buildExport(mine, { remote: true });
for (const key of ['enabled', 'whitelist', 'editModes', 'importWhitelist']) assert.ok(!(key in remote), key);
const hostile = { enabled: false, importWhitelist: [999], whitelist: [999], editModes: { catalyst: 'any' }, lang: 'EN', volume: 100, intensity: 2,
    sounds: { hypno: ['', 'javascript:alert(1)'] } };
const merged = mergeImport(mine, mine, hostile, { remote: true });
for (const key of ['enabled', 'importWhitelist', 'whitelist', 'editModes', 'lang', 'volume', 'muted']) assert.deepEqual(merged.settings[key], mine[key], key);
assert.equal(merged.settings.intensity, 2);
assert.deepEqual(merged.sounds.hypno, ['idb:local', '']);
assert.deepEqual(mergeImport(makeDefaultConfig(), mine, { intensity: 2 }).sounds.hypno, mine.sounds.hypno);
assert.deepEqual(makeDefaultConfig().importWhitelist, ['$owner']);
console.log('Settings round trip, migration, type/range validation and persistence coverage passed.');
