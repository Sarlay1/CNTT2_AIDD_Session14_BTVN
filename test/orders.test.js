import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

async function startShop(t) {
  const dir = mkdtempSync(join(tmpdir(), 'laundry-'));
  const probe = createServer().listen(0);
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const child = spawn(process.execPath, ['server.js'], {
    env: {...process.env, PORT: String(port), DB_PATH: join(dir, 'test.db')},
    stdio: ['ignore', 'pipe', 'inherit']
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const closed = once(child, 'exit');
      child.kill();
      await closed;
    }
    rmSync(dir, {recursive: true, force: true});
  });
  await once(child.stdout, 'data', {signal: AbortSignal.timeout(5000)});
  return 'http://localhost:' + port + '/api/orders';
}

async function saveOrder(url, fields) {
  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify({customer: 'Test', phone: '0900000000', service: 'wash_dry', ...fields})
  });
  assert.equal(response.status, 201);
  return response.json();
}

test('discount starts at exactly 5 kg for all services', async t => {
  const url = await startShop(t);
  for (const [service, total] of [['wash_dry', 90000], ['wash', 67500], ['wash_iron', 135000]]) {
    assert.equal((await saveOrder(url, {weight: 5, service})).total, total);
  }
  assert.equal((await saveOrder(url, {weight: 4.9})).total, 98000);
  assert.equal((await saveOrder(url, {weight: 5.1})).total, 91800);
});
