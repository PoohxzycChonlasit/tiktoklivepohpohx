import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createLoopbackPublisher, createLoopbackSubscriber } from '../public/src/loopback-client.mjs';
import { createSnapshotApplier } from '../public/src/snapshot-apply.mjs';
import { MockEventSource } from '../public/src/mock-event-source.mjs';
import { WorldDirector } from '../public/src/world-director.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

function startServer() {
  const child = spawn('python', ['server/loopback_server.py', '--port', '0', '--poll-timeout', '0.35'], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let buffer = '';
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`loopback server did not listen\n${buffer}\n${stderr}`)), 8000);
    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString();
      const match = buffer.match(/LISTENING 127\.0\.0\.1 (\d+)/);
      if (!match) return;
      clearTimeout(timer);
      resolve({ port:Number(match[1]), base:`http://127.0.0.1:${match[1]}` });
    });
    child.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`loopback server exited ${code}\n${buffer}\n${stderr}`));
    });
  });
  return { child, ready };
}

function stopServer(child) {
  child.kill();
  return new Promise((resolve) => {
    const timer = setTimeout(() => { child.kill(); resolve(); }, 2000);
    child.once('exit', () => { clearTimeout(timer); resolve(); });
  });
}

async function waitFor(check) {
  const started = Date.now();
  while (Date.now() - started < 4000) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error('timed out waiting for loopback state');
}

function request(port, { method = 'GET', path = '/', headers = {}, body = '' } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname:'127.0.0.1', port, method, path, headers }, (response) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => resolve({ status:response.statusCode, body:Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    req.end(body);
  });
}

test('loopback snapshots reach a second client without replaying or summing events', async () => {
  const server = startServer();
  const { port, base } = await server.ready;
  const applied = [];
  let audioTargetId = null;
  const applier = createSnapshotApplier();
  const subscriber = createLoopbackSubscriber({
    baseUrl:base,
    id:'overlay-obs-1',
    onEnvelope(envelope) {
      const result = applier.apply(envelope);
      audioTargetId = envelope.audioTargetId;
      if (result.applied) applied.push(result.projection.giftCount);
    },
  });
  try {
    const health = await fetch(`${base}/loopback/v1/health`);
    assert.equal((await health.json()).bind, '127.0.0.1');
    const page = await fetch(`${base}/overlay/`);
    const html = await page.text();
    assert.match(html, /gameCanvas/);
    assert.doesNotMatch(html, /id="startBtn"/);

    const director = new WorldDirector({ random:() => 0.2 });
    const source = new MockEventSource();
    source.start();
    source.subscribe(({ event, error }) => error ? director.rejectInvalid(error) : director.ingest(event));
    director.start();
    const publisher = createLoopbackPublisher({ baseUrl:base, sessionId:'session-live-1' });
    for (let i = 1; i <= 20; i += 1) {
      source.emitGift('ping', `Viewer ${i}`);
      const audioRoute = i < 20 ? 'console' : 'overlay';
      publisher.publish(director.projectStage(), { music:true, voice:true, level:32 }, audioRoute, audioRoute === 'overlay' ? 'overlay-obs-1' : null);
    }
    await waitFor(async () => {
      const response = await fetch(`${base}/loopback/v1/snapshot?after=0&role=overlay&id=overlay-obs-1&ack=0&cue=0&audio=1&session=`);
      const payload = await response.json();
      return payload.envelope?.projection?.giftCount === 20 && payload.envelope?.revision === 20;
    });
    subscriber.start();
    await waitFor(() => applied.length >= 1);
    subscriber.stop();
    assert.deepEqual(applied, [20]);
    assert.equal(audioTargetId, 'overlay-obs-1');

    const duplicate = await fetch(`${base}/loopback/v1/snapshot`, {
      method:'POST',
      headers:{ 'content-type':'application/json' },
      body:JSON.stringify({
        kind:'projection', sessionId:'session-live-1', revision:20, audioRoute:'overlay', audioTargetId:'overlay-obs-1',
        audio:{ music:true, voice:true, level:32 }, projection:director.projectStage(),
      }),
    });
    assert.equal((await duplicate.json()).stored, false);

    const blocked = await request(port, { path:'/loopback/v1/health', headers:{ Host:'evil.example' } });
    assert.equal(blocked.status, 403);
    const unsafeAudioRoute = await fetch(`${base}/loopback/v1/snapshot`, {
      method:'POST',
      headers:{ 'content-type':'application/json' },
      body:JSON.stringify({
        kind:'projection', sessionId:'session-no-target', revision:1, audioRoute:'overlay', audioTargetId:null,
        audio:{ music:true, voice:true, level:32 }, projection:director.projectStage(),
      }),
    });
    assert.equal(unsafeAudioRoute.status, 400);
    const tooBig = await request(port, {
      method:'POST', path:'/loopback/v1/snapshot',
      headers:{ Host:'127.0.0.1', 'Content-Type':'application/json', 'Content-Length':'300000' },
      body:'{',
    });
    assert.equal(tooBig.status, 413);

    const restarted = await fetch(`${base}/loopback/v1/snapshot`, {
      method:'POST',
      headers:{ 'content-type':'application/json' },
      body:JSON.stringify({
        kind:'projection', sessionId:'session-live-2', revision:1, audioRoute:'console', audioTargetId:null,
        audio:{ music:false, voice:false, level:0 },
        projection:{ ...director.projectStage(), state:'stopped', giftCount:0, cue:null },
      }),
    });
    assert.equal((await restarted.json()).stored, true);
    const recovered = await fetch(`${base}/loopback/v1/snapshot?after=20&session=session-live-1`);
    const recoveredBody = await recovered.json();
    assert.equal(recoveredBody.envelope.sessionId, 'session-live-2');
    assert.equal(recoveredBody.envelope.projection.giftCount, 0);
    assert.equal(recoveredBody.envelope.projection.state, 'stopped');
  } finally {
    subscriber.stop();
    await stopServer(server.child);
  }
});
