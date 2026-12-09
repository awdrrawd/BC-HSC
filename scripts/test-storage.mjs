// 以 vm 載入 storage.js（去除 import/export），驗證毀損設定不會被自動覆蓋。
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const source = readFileSync('src/core/storage.js', 'utf8')
    .replace(/^import .*;\r?\n/gm, '').replace(/export \{[\s\S]*$/, '');

function setup({ account, backup, quarantineFails = false }) {
    const store = new Map(backup ? [['HSC_settings_backup_1', backup]] : []);
    const notices = [];
    const ctx = vm.createContext({
        Player: { MemberNumber: 1, ExtensionSettings: account === undefined ? {} : { HSC: account } },
        ES_KEY: 'HSC', CONFIG: { sounds: {} },
        LZString: { compressToBase64: s => 'ok:' + s, decompressFromBase64: s => (s.startsWith('ok:') ? s.slice(3) : null) },
        localStorage: {
            getItem: k => store.get(k) ?? null,
            setItem: (k, v) => { if (quarantineFails && k.includes('_corrupt_')) throw new Error('quota'); store.set(k, v); },
        },
        makeDefaultConfig: () => ({ sounds: {} }),
        normalizeSettings: (d, s) => { if (s.bad) throw new Error('bad'); return { ...d, ...s }; },
        serializeSettings: c => ({ name: c.name }),
        setExpressionSets() {}, disableHypno() {}, applyDepthLoop() {}, warnOnce() {},
        notifyUser: t => notices.push(t), printChat() {}, T: (zh) => zh, mergeDefaults: (d) => d,
        console: { warn() {}, log() {} }, setTimeout, clearTimeout,
    });
    ctx.setConfig = c => { ctx.CONFIG = c; };
    vm.runInContext(source, ctx);
    vm.runInContext('publishSharedSettings = () => {}; loadSettings(); saveSettings(true);', ctx);
    return { ctx, store, notices, saved: () => ctx.Player.ExtensionSettings.HSC };
}
const pack = o => 'ok:' + JSON.stringify(o);

// 全新帳號：正常建立，不提示
let t = setup({});
assert.ok(t.saved());
assert.equal(t.notices.length, 0);

// 毀損、無法套用、非物件：原資料不得被覆蓋，且另存一份
for (const raw of ['garbage', pack({ bad: true }), pack([1])]) {
    t = setup({ account: raw });
    assert.equal(t.saved(), raw);
    assert.ok([...t.store].some(([k, v]) => k.includes('_corrupt_1_account_') && v === raw));
    assert.equal(t.notices.length, 1);
    // 匯入／重設屬明確操作 → 解除暫停
    vm.runInContext('applySettings({ name: "new" })', t.ctx);
    assert.match(t.saved(), /new/);
}

// 帳號毀損、備份可用 → 用備份
t = setup({ account: 'garbage', backup: pack({ name: 'bk', ts: 5 }) });
assert.match(t.saved(), /bk/);

// 較新的備份無法套用 → 退回帳號版本
t = setup({ account: pack({ name: 'es', ts: 1 }), backup: pack({ bad: true, ts: 9 }) });
assert.match(t.saved(), /es/);

// 原檔另存失敗 → 即使有可用版本也不覆蓋
t = setup({ account: 'garbage', backup: pack({ name: 'bk', ts: 5 }), quarantineFails: true });
assert.equal(t.saved(), 'garbage');

console.log('Storage load safety passed: corrupt data is preserved and not overwritten.');
