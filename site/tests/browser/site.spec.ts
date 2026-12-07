import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('guide search filters local registry cards without persisting the query', async ({ page }) => {
  await page.goto('./');
  const capabilityCount = await page.locator('.capability-card').count();
  await page.getByLabel('Find a guide').fill('private operating');
  await expect(page.locator('#guide-search-status')).toContainText('matching guides and capabilities');
  expect(page.url()).not.toContain('private');
  await page.getByLabel('Find a guide').fill('understand a running application');
  await expect(page.locator('.capability-card:visible')).toHaveCount(1);
  await expect(page.locator('.capability-card:visible')).toContainText('--environment rehearsal');
  await expect(page.locator('.capability-card:visible .example-tag')).not.toContainText('oci-verified');
  await page.getByLabel('Find a guide').fill('');
  await expect(page.locator('.capability-card:visible')).toHaveCount(capabilityCount);
});

test('new account entry starts with local inspection and a useful administrator handoff', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Set up OCI' }).click();
  await expect(page.locator('input[name="task"][value="setup"]')).toBeChecked();
  await expect(page.locator('input[name="project"][value="existing"]')).toBeChecked();
  await expect(page.locator('#generated-prompt')).toHaveValue(/onboard inspect/);
  await expect(page.locator('#generated-prompt')).toHaveValue(/initial parent compartment and human group\/membership/);
  await page.getByText('Prefer the terminal?', { exact: true }).click();
  await expect(page.locator('#install-command')).toContainText('kit.py onboard inspect');
  await expect(page.locator('#install-command')).not.toContainText('--environment');
  await page.getByLabel('Find a guide').fill('new OCI account');
  await expect(page.locator('.capability-card:visible')).toHaveCount(1);
  await expect(page.locator('.capability-card:visible')).not.toContainText('oci-verified');
});

test('all goal/agent choices produce useful distinct prompts and preserve the brief', async ({ page }) => {
  await page.goto('./');
  await page.locator('.brief-details summary').click();
  await page.getByLabel('The idea').fill('A booking app for independent studios.');
  for (const task of ['build', 'migrate', 'setup']) {
    await page.locator(`input[name="task"][value="${task}"]`).check();
    for (const agent of ['codex', 'claude']) {
      await page.locator(`input[name="agent"][value="${agent}"]`).check();
      const prompt = await page.locator('#generated-prompt').inputValue();
      expect(prompt).toContain('A booking app for independent studios.');
      expect(prompt).toContain(agent === 'codex' ? '$oci-kit' : '/oci-kit');
      expect(prompt).toContain('wait for my approval');
      expect(prompt).toContain('what is still unverified');
      await expect(page.locator('#handoff-path')).toContainText(agent === 'codex' ? 'Codex' : 'Claude Code');
      await expect(page.locator('#resume-prompt')).toHaveValue(/docs\/PROGRESS.md/);
    }
  }
  await expect(page.locator('#stack-field')).toBeHidden();
  await expect(page.locator('#next-step-text')).toContainText('readiness checks');
  await page.locator('input[name="task"][value="migrate"]').check();
  await expect(page.locator('#stack-field')).toBeVisible();
  expect(await page.locator('#generated-prompt').inputValue()).toContain('Do not change DNS');
});

test('clipboard success copies the current generated prompt', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await page.locator('.brief-details summary').click();
  await page.getByLabel('The idea').fill('A private research notebook.');
  await page.getByRole('button', { name: 'Copy prompt', exact: true }).click();
  await expect(page.locator('#copy-status')).toContainText('Copied.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toEqual(await page.locator('#generated-prompt').inputValue());
});

test('clipboard denial offers a selected-text fallback without losing content', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('Denied'); } } }));
  await page.goto('./');
  await page.getByRole('button', { name: 'Copy prompt', exact: true }).click();
  await expect(page.locator('#copy-status')).toContainText('Clipboard unavailable');
  await expect(page.locator('#generated-prompt')).toBeFocused();
  const selected = await page.locator('#generated-prompt').evaluate((el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart);
  expect(selected).toBeGreaterThan(100);
});

test('brief stays local, is rendered as text and never enters persistent storage', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('./');
  const payload = '<img src="https://invalid.example/private" onerror="window.bad=true">';
  await page.locator('.brief-details summary').click();
  await page.getByLabel('The idea').fill(payload);
  expect(await page.locator('#generated-prompt').inputValue()).toContain(payload);
  expect(await page.evaluate(() => (window as unknown as { bad?: boolean }).bad)).toBeUndefined();
  expect(requests.some(url => url.includes('invalid.example'))).toBe(false);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(payload);
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain(payload);
  expect(page.url()).not.toContain(encodeURIComponent(payload));
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain(payload);
  expect(await page.locator('#resume-prompt').inputValue()).not.toContain(payload);
  expect(requests.every(url => new URL(url).hostname === '127.0.0.1')).toBe(true);
});

test('mobile menu, path selection, keyboard and anchor destinations work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Migrate an app' }).click();
  await expect(page).toHaveURL(/#migrate\?task=build&agent=codex&stack=existing$/);
  await expect(page.locator('#mobile-nav')).toBeHidden();
  await page.getByRole('link', { name: 'Map my migration' }).click();
  await expect(page.locator('input[name="task"][value="migrate"]')).toBeChecked();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-nav')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
  const missing = await page.locator('a[href^="#"]').evaluateAll(links => links.map(link => link.getAttribute('href')!).filter(href => href !== '#' && !document.getElementById(href.slice(1))));
  expect(missing).toEqual([]);
});

for (const theme of ['dark', 'light'] as const) {
  for (const width of [390, 1440]) {
    test(`${theme} ${width}px: no overflow and no automated accessibility violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.goto('./');
      await page.locator('input[name="project"][value="new"]').check();
      await page.locator('#stack').selectOption('taskboard');
      await page.locator('input[name="project"][value="continue"]').check();
      await page.locator('#stage').selectOption('access');
      await page.locator('#resume-details summary').click();
      await page.locator('#help-install summary').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test('theme choice persists; terminal instructions follow selected agent', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('input[name="agent"][value="claude"]').check();
  await page.getByText('Prefer the terminal?', { exact: true }).click();
  await expect(page.locator('#install-command')).toContainText('--agent claude');
  await expect(page.locator('#agent-entry')).toHaveText('/oci-kit');
});

test('without JavaScript the default prompt and guides remain usable', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/oci-founder-kit/');
  await expect(page.locator('noscript .notice')).toBeVisible();
  await expect(page.locator('noscript .notice')).toContainText('Enable JavaScript to tailor the prompt');
  await page.locator('#prompt-details summary').click();
  await expect(page.locator('#generated-prompt')).toBeVisible();
  expect(await page.locator('#generated-prompt').inputValue()).toContain('$oci-kit');
  await page.locator('#help-docker summary').click();
  await expect(page.locator('#help-docker')).toContainText('Docker must be running');
  await expect(page.locator('#checkpoint-title')).toContainText('running locally');
  await page.locator('#resume-details summary').click();
  await expect(page.locator('#resume-prompt')).toBeVisible();
  expect(await page.locator('#resume-prompt').inputValue()).toContain('docs/PROGRESS.md');
  await expect(page.getByRole('link', { name: 'Create my Taskboard' })).toHaveAttribute('href', /docs\/INSTALL.md#create-a-new-editable-starter$/);
  await expect(page.getByRole('link', { name: 'Browse the start guide' })).toBeVisible();
  await context.close();
});

test('editable Taskboard is opt-in with offline creation and a separate preview command', async ({ page }) => {
  await page.goto('./');
  expect(await page.locator('#generated-prompt').inputValue()).not.toContain('Taskboard');
  await page.getByRole('link', { name: 'Create my Taskboard' }).click();
  await expect(page.locator('#stack')).toHaveValue('taskboard');
  await expect(page.locator('#checkpoint-title')).toContainText('editable Taskboard');
  await expect(page.locator('#generated-prompt')).toHaveValue(/project’s app\/ and terraform\//);
  await page.getByText('Prefer the terminal?', { exact: true }).click();
  await expect(page.locator('#install-command')).toContainText('kit.py start');
  await expect(page.locator('#install-command')).toContainText('--blueprint fullstack-container');
  await expect(page.locator('#install-command')).not.toContainText('local_preview');
  await expect(page.locator('#taskboard-preview')).toContainText('python3 local_preview.py start');
  await page.locator('input[name="agent"][value="claude"]').check();
  await expect(page.locator('#install-command')).toContainText('--agent claude');
  await page.locator('#stack').selectOption('nextjs');
  await expect(page.locator('#generated-prompt')).toHaveValue(/Next.js and TypeScript/);
  expect(await page.locator('#generated-prompt').inputValue()).not.toContain('--blueprint fullstack-container');
  await expect(page.locator('#taskboard-preview')).toBeHidden();
  await page.locator('#stack').selectOption('taskboard');
  await page.locator('input[name="task"][value="migrate"]').check();
  await expect(page.locator('#stack')).toHaveValue('existing');
  await expect(page.locator('#taskboard-option')).toBeDisabled();
  await expect(page.locator('#checkpoint-title')).toContainText('migration assessment');
});

test('bookmark, reload and history restore choices without saving the brief', async ({ page }) => {
  await page.goto('./#start?task=migrate&agent=claude&stack=fastapi');
  await expect(page.locator('input[name="task"][value="migrate"]')).toBeChecked();
  await expect(page.locator('input[name="agent"][value="claude"]')).toBeChecked();
  await expect(page.locator('#stack')).toHaveValue('fastapi');
  await page.locator('.brief-details summary').click();
  await page.getByLabel('The idea').fill('Synthetic project context, never in the URL.');
  await page.locator('input[name="task"][value="build"]').check();
  await page.locator('input[name="project"][value="new"]').check();
  await page.locator('#stack').selectOption('taskboard');
  const bookmark = page.url();
  expect(bookmark).toMatch(/#start\?task=build&agent=claude&stack=taskboard&project=new$/);
  await page.reload();
  await expect(page.locator('#stack')).toHaveValue('taskboard');
  await expect(page.locator('#brief')).toHaveValue('');
  await expect(page.locator('#resume-prompt')).toHaveValue(/project’s Taskboard app\//);
  await page.goBack();
  await expect(page.locator('#stack')).toHaveValue('fastapi');
  await expect(page.locator('input[name="task"][value="build"]')).toBeChecked();
  await page.goBack();
  await expect(page.locator('input[name="project"][value="existing"]')).toBeChecked();
  await page.goBack();
  await expect(page.locator('input[name="task"][value="migrate"]')).toBeChecked();
  await page.goForward();
  await page.goForward();
  await page.goForward();
  await expect(page).toHaveURL(bookmark);
  await expect(page.locator('#stack')).toHaveValue('taskboard');
});

test('page anchors retain selections and keyboard navigation reaches its destination', async ({ page }) => {
  await page.goto('./#start?task=migrate&agent=claude&stack=existing');
  const guideLink = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Guides', exact: true });
  await guideLink.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#guides\?task=migrate&agent=claude&stack=existing$/);
  await expect(page.locator('#guides')).toBeFocused();
  await page.reload();
  await expect(page.locator('input[name="task"][value="migrate"]')).toBeChecked();
  await expect(page.locator('input[name="agent"][value="claude"]')).toBeChecked();
  await page.goBack();
  await expect(page).toHaveURL(/#start\?task=migrate&agent=claude&stack=existing$/);
});

test('invalid or private fragment parameters fall back and are discarded', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./#start?task=wrong&agent=unknown&stack=%3Cscript%3E&brief=do-not-save&token=example');
  await expect(page).toHaveURL(/#start\?task=build&agent=codex&stack=existing$/);
  await expect(page.locator('#brief')).toHaveValue('');
  await expect(page.locator('#checkpoint-title')).toContainText('running locally');
  await page.goto('./#start?task=migrate&agent=claude&stack=taskboard');
  await expect(page.locator('#stack')).toHaveValue('existing');
  expect(errors).toEqual([]);
});

for (const allowed of [true, false]) {
  test(`resume prompt supports keyboard copy with clipboard ${allowed ? 'allowed' : 'denied'}`, async ({ page, context }) => {
    if (allowed) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    else await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('Denied'); } } }));
    await page.goto('./#start?task=migrate&agent=claude&stack=existing');
    await page.locator('#resume-details summary').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#resume-prompt')).toBeVisible();
    await page.getByRole('button', { name: 'Copy resume prompt' }).focus();
    await page.keyboard.press('Enter');
    const text = await page.locator('#resume-prompt').inputValue();
    expect(text).toContain('/oci-kit');
    expect(text).toContain('Do not change DNS');
    if (allowed) {
      await expect(page.locator('#resume-status')).toContainText('Copied.');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
    } else {
      await expect(page.locator('#resume-status')).toContainText('Clipboard unavailable');
      await expect(page.locator('#resume-prompt')).toBeFocused();
      expect(await page.locator('#resume-prompt').evaluate((el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart)).toBe(text.length);
    }
  });
}


test('new generic app, existing migration and continue have coherent commands and checkpoints', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Start building', exact: true }).click();
  await expect(page.locator('input[name="project"][value="new"]')).toBeChecked();
  await expect(page.locator('#stack')).toHaveValue('choose');
  await page.locator('#stack').selectOption('nextjs');
  await page.getByText('Prefer the terminal?', { exact: true }).click();
  await expect(page.locator('#install-command')).toContainText('--mode new');
  await expect(page.locator('#install-command')).toContainText('--stack nextjs');
  await expect(page.locator('#install-command')).not.toContainText('--blueprint');
  await expect(page.locator('#generated-prompt')).toHaveValue(/Next.js and TypeScript/);
  await page.locator('input[name="task"][value="migrate"]').check();
  await expect(page.locator('input[name="project"][value="existing"]')).toBeChecked();
  await expect(page.locator('#install-command')).toContainText('--mode existing');
  await expect(page.locator('#checkpoint-title')).toContainText('migration assessment');
  await page.locator('input[name="project"][value="continue"]').check();
  await expect(page.locator('#stack-help')).toContainText('does not create or replace an app');
  await page.locator('#stage').selectOption('cutover');
  await expect(page.locator('#install-command')).toContainText('kit.py environment list --project .');
  await expect(page.locator('#install-command')).toContainText('kit.py next --project . --environment ENVIRONMENT');
  await expect(page.locator('#install-command')).not.toContainText('git clone');
  await expect(page.locator('#checkpoint-title')).toContainText('migration cutover');
  await expect(page.locator('#generated-prompt')).toHaveValue(/not evidence of completion or approval/);
  await expect(page.locator('#generated-prompt')).toHaveValue(/Do not change DNS/);
  await page.reload();
  await expect(page.locator('#stage')).toHaveValue('cutover');
  await page.locator('#stage').selectOption('access');
  await page.goBack();
  await expect(page.locator('#stage')).toHaveValue('cutover');
  await page.locator('input[name="task"][value="build"]').check();
  await expect(page.locator('#stage')).toHaveValue('auto');
  await expect(page.locator('#cutover-option')).toBeDisabled();
});

test('inline help returns to the same prompt without transmitting or saving context', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('./#start?task=setup&agent=claude&stack=existing&project=continue&stage=access');
  await page.locator('.brief-details summary').click();
  await page.getByLabel('The idea').fill('Synthetic context stays in this tab.');
  await page.getByRole('button', { name: 'Help with this step' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#help-access')).toHaveAttribute('open', '');
  await expect(page.locator('#help-access summary')).toBeFocused();
  await expect(page.locator('#help-access')).toContainText('Never paste private key material');
  await page.locator('#help-access').getByRole('link', { name: 'Return to my prompt' }).click();
  await expect(page.locator('#start')).toBeFocused();
  await expect(page.locator('#stage')).toHaveValue('access');
  await expect(page.getByLabel('The idea')).toHaveValue('Synthetic context stays in this tab.');
  expect(requests.every(url => new URL(url).hostname === '127.0.0.1')).toBe(true);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, history.state]))).not.toContain('Synthetic context');
  await page.reload();
  await expect(page.locator('#brief')).toHaveValue('');
  await expect(page.locator('#stage')).toHaveValue('access');
});

test('compact mobile handoff puts copy before the expandable full prompt', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#start?task=build&agent=codex&stack=fastapi&project=new');
  await expect(page.locator('#prompt-details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#prompt-summary')).toContainText('working local version');
  const copy = page.getByRole('button', { name: 'Copy prompt', exact: true });
  const fullPrompt = page.locator('#prompt-details summary');
  // The fragment scrolls smoothly. Read both positions in the same frame.
  const positions = await page.evaluate(() => ({
    copy: document.querySelector('#copy-prompt')!.getBoundingClientRect().top,
    summary: document.querySelector('#prompt-details summary')!.getBoundingClientRect().top,
  }));
  expect(positions.copy).toBeLessThan(positions.summary);
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#copy-next')).toBeVisible();
  await expect(page.locator('#copy-next')).toContainText('empty app folder');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Python and FastAPI');
  await fullPrompt.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#generated-prompt')).toBeVisible();
});

test('the Console guide opens each reviewed screen at full size on mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.getByLabel('Find a guide').fill('Console walkthrough');
  await page.getByRole('link', { name: /OCI Console walkthrough/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('OCI Console walkthrough');

  const sections = page.locator('#screens > section');
  const nav = page.getByRole('navigation', { name: 'Console screenshots' });
  for (const label of ['Set up account access', 'Check limits, networking and state storage', 'Check DNS, HTTPS and app health', 'Verify a deployment and its costs']) {
    const toggle = nav.getByText(label, { exact: true });
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle.locator('..')).toHaveAttribute('open', '');
  }
  const guideOnlyIds = ['service-limits', 'dns-record-review', 'certificate-versions', 'container-work-requests'];
  await expect(sections).toHaveCount(26);
  await expect(sections.getByRole('img')).toHaveCount(22);
  for (const section of await sections.all()) {
    const heading = await section.getByRole('heading').innerText();
    await nav.getByRole('link', { name: heading, exact: true }).click();
    expect(new URL(page.url()).hash).toBe('#' + await section.getAttribute('id'));
    await expect(section.getByRole('link', { name: 'Oracle instructions: ' + heading })).toHaveAttribute('href', /^https:\/\/docs\.oracle\.com\//);
    const img = section.getByRole('img');
    if (guideOnlyIds.includes((await section.getAttribute('id'))!)) {
      await expect(img).toHaveCount(0);
      await expect(section.getByRole('link', { name: /View full size:/ })).toHaveCount(0);
      continue;
    }
    await img.scrollIntoViewIfNeeded();
    await img.evaluate(node => (node as HTMLImageElement).decode());
    const link = section.getByRole('link', { name: /View full size:/ });
    const src = await img.getAttribute('src');
    await expect(link).toHaveAttribute('href', src!);
    const response = await page.request.get(src!);
    expect(response.headers()['content-type']).toMatch(/image\/png/);
    expect(await img.getAttribute('alt')).toBeTruthy();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the welcome guide routes readers from their email and opens its original screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const welcome = page.getByRole('link', { name: 'Got your OCI welcome email? Start here' });
  await expect(welcome).toBeVisible();
  await expect(welcome).toHaveAttribute('href', '/oci-founder-kit/welcome/');
  await page.getByLabel('Find a guide').fill('home region');
  await page.locator('.guide-card:visible').filter({ hasText: 'New OCI account' }).click();
  const article = page.locator('article');
  await expect(article.getByRole('heading', { level: 1 })).toContainText('welcome email');

  const routes = [
    ['My email asks me to add a subscription', 'Activate a subscription'],
    ['My email asks me to activate my profile', 'Activate your user profile'],
    ['My email says the cloud account is ready', 'Sign in to the ready account'],
  ];
  for (const [label, heading] of routes) {
    await article.getByRole('link', { name: label }).click();
    const fragment = new URL(page.url()).hash;
    await expect(page.locator(fragment)).toHaveText(heading);
  }
  const images = article.getByRole('img');
  for (const anchor of ['domain-users', 'domain-groups', 'group-membership']) {
    await expect(article.locator(`a[href$="/console/#${anchor}"]`)).toHaveCount(1);
  }
  await expect(images).toHaveCount(11);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(element => (element as HTMLImageElement).decode());
    const src = await image.getAttribute('src');
    const link = image.locator('..');
    await expect(link).toHaveAttribute('href', src!);
    await expect(image).toHaveAttribute('alt', /\S/);
  }
  await article.getByRole('link').filter({ has: page.locator('img[alt^="New Cloud Account"]') }).click();
  await expect(page).toHaveURL(/\/oci-founder-kit\/_astro\/new-cloud-account\..+\.png$/);
  expect(await page.locator('img').evaluate(element => (element as HTMLImageElement).naturalWidth)).toBe(626);
});
