import { it } from 'node:test';
import assert from 'node:assert/strict';
import { compareVersions } from './services/versions.js';

it('orders versions, including release candidates', () => {
  const ordered = ['0.9.0', '1.0.0', '1.0.1-rc.1', '1.0.1-rc.2', '1.0.1-rc.10', '1.0.1', '1.1.0', '1.10.0'];
  for (let i = 0; i < ordered.length; i++) {
    for (let j = 0; j < ordered.length; j++) {
      assert.equal(Math.sign(compareVersions(ordered[i], `v${ordered[j]}`)), Math.sign(i - j), `${ordered[i]} vs ${ordered[j]}`);
    }
  }
  assert.equal(compareVersions('nonsense', '1.0.0'), 0);
});
