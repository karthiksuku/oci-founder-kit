// Exercise the built fixture or an explicitly selected copy running on loopback.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const { stageInfo } = require('../lib/checklist.js');

const { values, positionals } = parseArgs({ allowPositionals:true, options:{
  'local-port':{type:'string'}, stage:{type:'string', default:'prototype'}, 'expect-task':{type:'string'},
} });
const [mode, screenshot] = positionals;
assert.ok(positionals.length <= 2 && ['a11y','browser'].includes(mode), 'Choose browser or a11y and an optional screenshot path.');
const stage = stageInfo(values.stage);
assert.ok(stage, 'Choose a checklist stage: idea, prototype or launch.');
if (values['expect-task'] !== undefined) assert.ok(values['expect-task'].trim(), 'Supply a visible checklist item.');
let port = values['local-port'], proc;
if (port !== undefined) {
  assert.ok(/^[1-9]\d{0,4}$/.test(port) && Number(port) <= 65535, 'Supply a numeric local port from 1 to 65535.');
} else {
  const portProbe = net.createServer().listen(0, '127.0.0.1');
  await once(portProbe, 'listening');
  port = portProbe.address().port;
  await new Promise(r => portProbe.close(r));
  const root = fileURLToPath(new URL('../', import.meta.url));
  proc = spawn(process.execPath, ['.next/standalone/server.js'], {cwd:root,
    env:{PATH:process.env.PATH, NODE_ENV:'production', HOSTNAME:'127.0.0.1',
      NEXT_TELEMETRY_DISABLED:'1', PORT:String(port)}, stdio:'ignore'});
}
const origin = new URL('http://127.0.0.1:'+port).origin;
let browser;
try {
  const deadline = Date.now()+10_000;
  for (;;) {
    if (proc && proc.exitCode !== null) throw new Error('Build the standalone fixture before running its browser test.');
    if (await fetch(origin+'/healthz',{redirect:'error',signal:AbortSignal.timeout(1000)}).then(r=>r.status===200).catch(()=>false)) break;
    if (Date.now() >= deadline) throw new Error('The selected local server did not pass /healthz.');
    await new Promise(r=>setTimeout(r,80));
  }
  browser = await chromium.launch();
  const context = await browser.newContext({serviceWorkers:'block'});
  await context.route('**/*', r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(origin);
  await page.getByRole('article').filter({has:page.getByRole('heading',{name:stage.title, exact:true})}).getByRole('link').click();
  const name = page.getByRole('textbox',{name:/Project name/});
  await name.fill('Example founder'); await name.press('Tab');
  assert.ok(await page.getByRole('button',{name:'Preview'}).evaluate(el=>document.activeElement===el));
  await page.keyboard.press('Enter');
  await page.waitForURL(url=>url.origin===origin && url.pathname==='/checklist/'+values.stage && url.searchParams.get('project')==='Example founder');
  await page.reload();
  assert.equal(await page.locator('[data-project]').textContent(), 'Example founder');
  if (values['expect-task'] !== undefined) {
    const task = page.getByRole('listitem').and(page.getByText(values['expect-task'], {exact:true}));
    assert.equal(await task.count(), 1, 'This revision did not serve the expected checklist item.');
    assert.ok(await task.isVisible(), 'The expected checklist item must be visible.');
  }
  if (mode==='a11y') {
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    assert.deepEqual(await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',
      values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>v.id)), []);
  }
  if (screenshot) {
    await page.setViewportSize({width: 960, height: 540});
    await page.screenshot({path: screenshot, animations: 'disabled'});
  }
  console.log('Passed '+(proc ? 'standalone local Next.js' : 'selected local server')+' '+mode+' check.');
} finally {
  try { await browser?.close(); } finally {
    if (proc && proc.exitCode===null && proc.signalCode===null) {
      const done=once(proc,'exit'); proc.kill('SIGTERM'); await done;
    }
  }
}
