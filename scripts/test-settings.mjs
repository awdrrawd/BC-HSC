import assert from 'node:assert/strict';
import { buildExport, mergeImport, mergeReports, normalizeSettings, pickSections, presentSections, serializeSettings, SECTION_KEYS, LOCAL_KEYS } from '../src/core/settings-data.js';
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
const merged = mergeImport(mine, hostile, { remote: true });
for (const key of ['enabled', 'importWhitelist', 'whitelist', 'editModes', 'lang', 'volume', 'muted']) assert.deepEqual(merged.settings[key], mine[key], key);
assert.equal(merged.settings.intensity, 2);
assert.deepEqual(merged.sounds.hypno, ['idb:local', '']);
assert.deepEqual(mergeImport(mine, { intensity: 2 }).sounds.hypno, mine.sounds.hypno);
assert.deepEqual(makeDefaultConfig().importWhitelist, ['$owner']);
// 分類：每個設定欄位恰好屬於一組（語言／音量除外）
const assigned = Object.values(SECTION_KEYS).flat();
assert.equal(new Set(assigned).size, assigned.length);
assert.deepEqual([...assigned, ...LOCAL_KEYS].sort(), Object.keys(defaults).sort());
// 只匯出勾選項目
assert.deepEqual(Object.keys(pickSections(exported, ['expr'])).sort(), ['expressionSets', 'v']);
assert.deepEqual(presentSections(pickSections(exported, ['daily', 'sounds'])), ['daily', 'sounds']);
// 只匯入勾選項目；未勾選保留原值
const part = mergeImport(mine, { intensity: 2, autoWakeMin: 50 }, { sections: ['voice'] });
assert.equal(part.settings.intensity, 2);
assert.equal(part.settings.autoWakeMin, mine.autoWakeMin);
assert.equal(part.report.voice.status, 'ok');
assert.equal(part.report.state.status, 'skipped');
assert.equal(part.report.expr.status, 'absent');
// 沒有文本編輯權限的清單不得寫入
const texts = { customTexts: ['x'], emoteList: ['y'] };
const partial = mergeImport(mine, texts, { remote: true, textKeys: new Set(['emoteList']) });
assert.deepEqual(partial.settings.customTexts, mine.customTexts);
assert.deepEqual(partial.settings.emoteList, ['y']);
assert.equal(partial.report.texts.status, 'partial');
assert.equal(mergeImport(mine, texts, { remote: true, textKeys: new Set() }).report.texts.status, 'denied');
// 不合格的值略過並回報
const bad = mergeImport(mine, { autoWake: 'no', sounds: { hypno: ['javascript:alert(1)'] } });
assert.equal(bad.report.state.status, 'failed');
assert.equal(bad.report.state.adjusted, 1);
assert.equal(bad.report.sounds.badSounds, 1);
// 對方回報只能讓結果變差，不能改寫本端的略過／拒絕
assert.equal(mergeReports(part.report, { voice: { status: 'denied' }, state: { status: 'ok' } }).voice.status, 'denied');
assert.equal(mergeReports(part.report, { state: { status: 'ok' } }).state.status, 'skipped');

// 音效網址許可名單
const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
const { isSoundTrusted, trustSounds, listUntrusted, countUntrusted } = await import('../src/core/sound-trust.js');
const { soundUrl } = await import('../src/util/icons.js');
assert.ok(!isSoundTrusted('https://other.example/a.mp3'));
assert.ok(isSoundTrusted('idb:x'));
assert.ok(isSoundTrusted(soundUrl('a.mp3')));
// 跳出內建資料夾後不算內建，但 jsDelivr 屬安全來源（免詢問，播放前仍檢測內容）
assert.ok(isSoundTrusted(soundUrl('../../../../evil/repo/a.mp3')));
assert.ok(!isSoundTrusted(soundUrl('../../../../evil/repo/a.exe')));
// 一鍵許可：重複網址只列一次，內建與本機音效不列入
const incomingSounds = { hypno: ['', 'https://new.example/c.mp3', 'idb:x'], voice: ['https://new.example/c.mp3', 'https://new.example/d.mp3', soundUrl('a.mp3')] };
assert.equal(countUntrusted(incomingSounds), 2);
trustSounds(listUntrusted(incomingSounds));
assert.equal(countUntrusted(incomingSounds), 0);
assert.ok(!isSoundTrusted('https://new.example/e.mp3'));
assert.ok(!('soundTrust' in buildExport(mine)));

console.log('Settings round trip, migration, type/range validation and persistence coverage passed.');
