<script lang="ts">
	import '@fontsource-variable/inter';
	// Fetched with the page rather than after the CSS, so text rarely paints in the fallback.
	import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import {
		DEFAULT_DESCRIPTION,
		HOME_TITLE,
		SITE_ALT_NAMES,
		SITE_NAME,
		SITE_URL
	} from '#lib/site.js';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// One title for the whole site, from the page's own search title or its breadcrumb.
	let title = $derived(
		page.url.pathname === '/'
			? HOME_TITLE
			: [page.data.title ?? page.data.crumbs?.at(-1)?.label, SITE_NAME].filter(Boolean).join(' · ')
	);
	let description = $derived(page.data.description ?? DEFAULT_DESCRIPTION);
	let url = $derived(SITE_URL + page.url.pathname); // canonical: no query string

	// Structured data for search engines: the site's name and how else people write it.
	const websiteJson = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE_NAME,
		alternateName: SITE_ALT_NAMES,
		url: `${SITE_URL}/`,
		description: DEFAULT_DESCRIPTION,
		inLanguage: 'fr-CH'
	}).replaceAll('<', '\\u003c'); // never closes the script tag
	const websiteJsonLd = `<script type="application/ld+json">${websiteJson}</${'script'}>`;
</script>

<svelte:head>
	<link rel="preload" href={interLatin} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="icon" href={favicon} />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<!-- Link previews (WhatsApp, Signal, LinkedIn…) -->
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="fr_CH" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content="{SITE_URL}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	{#if page.url.pathname === '/'}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own constant JSON, `<` escaped -->
		{@html websiteJsonLd}
	{/if}
</svelte:head>

<SiteHeader
	isAdmin={data.isAdmin}
	loggedIn={data.loggedIn}
	todo={data.adminTodo
		? data.adminTodo.access + data.adminTodo.restaurants + data.adminTodo.suggestions
		: 0}
/>
{@render children()}
