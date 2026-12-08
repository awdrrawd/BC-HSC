import assert from 'node:assert/strict';
import { warnOnce, getSwallowedCounts } from '../src/util/diag.js';

const calls = [];
const orig = console.warn;
console.warn = (...a) => calls.push(a);
try {
    const err = new Error('boom');
    warnOnce('test:a', err);
    warnOnce('test:a', err);
    warnOnce('test:a', new Error('again'));
    warnOnce('test:b', 'plain string');

    assert.equal(calls.length, 2, 'same tag logs only once, different tag logs again');
    assert.equal(calls[0][1], err, 'original Error object (with stack) is passed through');
    assert.match(String(calls[0][0]), /test:a/);
    assert.equal(calls[1][1], 'plain string', 'non-Error throwables are preserved');

    const counts = getSwallowedCounts();
    assert.equal(counts['test:a'], 3);
    assert.equal(counts['test:b'], 1);

    // console 本身壞掉時，診斷工具不可再往外拋
    console.warn = () => { throw new Error('console broken'); };
    assert.doesNotThrow(() => warnOnce('test:c', new Error('x')));
} finally {
    console.warn = orig;
}
console.log('Diagnostics passed: warn-once per tag, error object preserved, counters, console-failure safe.');
