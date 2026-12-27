import assert from 'node:assert/strict';
import { checkMedia, detectType, isSafeHostUrl, MAX_MEDIA_BYTES } from '../src/core/media-check.js';

const bytes = (...parts) => Uint8Array.from(parts.flatMap(p => (typeof p === 'string' ? [...p].map(c => c.charCodeAt(0)) : p))).buffer;
const mp3 = bytes([0xff, 0xfb, 0x90, 0]);
assert.equal(detectType(mp3), 'mp3');
assert.equal(detectType(bytes('ID3', [4, 0, 0, 0, 0, 0, 2, 0, 0], [0xff, 0xfb])), 'mp3');
assert.equal(detectType(bytes([0xff, 0xf1, 0x50, 0])), 'aac');
assert.equal(detectType(bytes('OggS')), 'ogg');
assert.equal(detectType(bytes('<!DOCTYPE html>')), null);
assert.ok(checkMedia(mp3, { url: 'https://x.github.io/a.mp3' }).ok);
assert.equal(checkMedia(bytes('OggS'), { url: 'https://x.github.io/a.mp3' }).reason, 'mismatch');
assert.equal(checkMedia(bytes('<html>'), { url: 'https://x.github.io/a.mp3' }).reason, 'type');
assert.equal(checkMedia(new ArrayBuffer(MAX_MEDIA_BYTES + 1)).reason, 'size');

assert.ok(isSafeHostUrl('https://raw.githubusercontent.com/u/r/main/a.ogg'));
for (const bad of [
    'http://x.github.io/a.mp3', 'https://evil.example/a.mp3', 'https://github.io.evil.example/a.mp3',
    'https://evilgithub.io/a.mp3', 'https://x.github.io/a.exe', 'https://x.github.io/a?f=.mp3',
    'https://cdn.jsdelivr.net@evil.example/a.mp3',
]) assert.ok(!isSafeHostUrl(bad), bad);
console.log('Media check tests passed.');
