import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

async function startShop(t, prepareDatabase) {
  const dir = mkdtempSync(join(tmpdir(), 'laundry-'));
  const dbPath = join(dir, 'test.db');
  prepareDatabase?.(dbPath);
  const probe = createServer().listen(0);
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const child = spawn(process.execPath, ['server.js'], {
    env: {...process.env, PORT: String(port), DB_PATH: dbPath},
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

test('express orders include surcharge, same-day pickup and a persistent flag', async t => {
  const url = await startShop(t);
  for (const [weight, total] of [[3, 78000], [5, 117000], [6, 140400]]) {
    const order = await saveOrder(url, {weight, express: true});
    assert.equal(order.total, total);
    assert.equal(order.pickupDate, order.receivedDate);
    assert.equal(order.express, true);
    const response = await fetch(url + '/' + order.id + '/status', {
      method: 'POST', body: JSON.stringify({status: 'washing'})
    });
    assert.equal((await response.json()).express, true);
    const list = await (await fetch(url)).json();
    assert.equal(list.find(row => row.id === order.id).express, true);
  }
});

test('ordinary orders keep two-day pickup and invalid flags are rejected', async t => {
  const url = await startShop(t);
  for (const fields of [{}, {express: false}]) {
    const order = await saveOrder(url, {weight: 5, ...fields});
    assert.equal(order.total, 90000);
    assert.equal(order.express, false);
    const date = new Date(order.receivedDate);
    date.setUTCDate(date.getUTCDate() + 2);
    assert.equal(order.pickupDate, date.toISOString().slice(0, 10));
  }
  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify({customer: 'Test', phone: '0900000000', weight: 3, service: 'wash', express: 'false'})
  });
  assert.equal(response.status, 400);
});

test('upgrade preserves historical totals and treats old orders as ordinary', async t => {
  const url = await startShop(t, path => {
    const db = new DatabaseSync(path);
    db.exec(`CREATE TABLE orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer TEXT, phone TEXT, service TEXT, weight REAL, total INTEGER,
      status TEXT, received_date TEXT, pickup_date TEXT, delivered_date TEXT
    );
    INSERT INTO orders VALUES
      (4, 'Chị Hạnh', '0901000444', 'wash_dry', 5, 100000, 'received', '2026-12-31', '2027-01-02', NULL);`);
    db.close();
  });
  const original = {
    id: 4, customer: 'Chị Hạnh', phone: '0901000444', service: 'wash_dry', weight: 5,
    total: 100000, status: 'received', receivedDate: '2026-12-31', pickupDate: '2027-01-02',
    deliveredDate: null, express: false
  };
  assert.deepEqual(await (await fetch(url)).json(), [original]);
  const added = await saveOrder(url, {weight: 5, express: true});
  assert.equal(added.total, 117000);
  assert.deepEqual(await (await fetch(url)).json(), [added, original]);
});
