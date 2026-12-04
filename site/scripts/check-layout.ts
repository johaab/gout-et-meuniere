// Layout check at phone width (390px), for each role: reports overflow of the page, the
// header, the breadcrumb and the tabs, and saves screenshots. Needs `pnpm dev` running.
// Usage: pnpm check:layout /restaurants /admin?tab=ratings …
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const out = 'layout-check';
mkdirSync(out, { recursive: true });

const pages = process.argv.slice(2).length
	? process.argv.slice(2)
	: ['/', '/restaurants', '/visits'];
const browser = await chromium.launch();
for (const role of ['anon', 'member', 'admin']) {
	const ctx = await browser.newContext({
		viewport: { width: 390, height: 844 },
		deviceScaleFactor: 2
	});
	await ctx.addCookies([{ name: 'dev_role', value: role, domain: 'localhost', path: '/' }]);
	const page = await ctx.newPage();
	for (const path of pages) {
		const res = await page.goto('http://localhost:5173' + path, { waitUntil: 'load' });
		await page.evaluate(() => document.fonts.ready); // Turnstile keeps the network busy
		await page.waitForTimeout(300); // let the breadcrumb measure itself
		const m = await page.evaluate(() => {
			const over = (el: Element | null) => (el ? el.scrollWidth - el.clientWidth : null);
			const ol = document.querySelector('header nav[aria-label="Fil d’Ariane"] ol');
			const tabs = document.querySelector('main nav[aria-label="Sections"]');
			const header = document.querySelector('header');
			return {
				pageOverflow: over(document.documentElement),
				headerOverflow: over(header),
				crumbs: ol
					? [...ol.querySelectorAll('li')].map((li) => li.innerText.trim()).join(' › ')
					: '',
				crumbsOverflow: over(ol),
				tabsOverflow: over(tabs),
				tabsTop: tabs
					? [...tabs.querySelectorAll('a')].map((a) => Math.round(a.getBoundingClientRect().top))
					: []
			};
		});
		const tabsOneLine = new Set(m.tabsTop).size <= 1;
		console.log(
			`${role.padEnd(6)} ${path.padEnd(24)} ${res?.status()} page+${m.pageOverflow} header+${m.headerOverflow} crumbs+${m.crumbsOverflow} [${m.crumbs}]${m.tabsTop.length ? ` tabs+${m.tabsOverflow} oneLine=${tabsOneLine}` : ''}`
		);
		await page.screenshot({ path: `${out}/${role}${path.replace(/[/?=]/g, '_')}.png` });
	}
	await ctx.close();
}
await browser.close();
