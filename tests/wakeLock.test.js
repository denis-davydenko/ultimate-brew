import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requestWakeLock, releaseWakeLock } from '../src/app/utils/wakeLock.js';

const lock = () => ({
  releases: 0,
  async release() {
    this.releases++;
  },
});

test('Cancel before request resolves', async () => {
  const late = lock();
  const pending = Promise.withResolvers();
  navigator.wakeLock = { request: () => pending.promise };
  const start = requestWakeLock();
  await releaseWakeLock();
  pending.resolve(late);
  await start;
  assert.equal(late.releases, 1);
});

test('late request does not replace new lock', async () => {
  await releaseWakeLock();
  const late = lock();
  const current = lock();
  const pending = Promise.withResolvers();
  navigator.wakeLock = { request: () => pending.promise };
  const start = requestWakeLock();
  await releaseWakeLock();
  navigator.wakeLock.request = async () => current;
  await requestWakeLock();
  pending.resolve(late);
  await start;
  await releaseWakeLock();
  assert.equal(current.releases, 1);
  assert.equal(late.releases, 1);
});

test('late release does not clear new lock', async () => {
  const pending = Promise.withResolvers();
  const current = lock();
  navigator.wakeLock = {
    request: async () => ({ release: () => pending.promise }),
  };
  await requestWakeLock();
  const stop = releaseWakeLock();
  navigator.wakeLock.request = async () => current;
  await requestWakeLock();
  pending.resolve();
  await stop;
  await releaseWakeLock();
  assert.equal(current.releases, 1);
});
