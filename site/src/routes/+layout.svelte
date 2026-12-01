<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// One title for the whole site, from the current page's breadcrumb.
	let title = $derived(
		[page.data.crumbs?.at(-1)?.label, 'Goût&Meunière'].filter(Boolean).join(' · ')
	);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{title}</title>
</svelte:head>

<SiteHeader isAdmin={data.isAdmin} loggedIn={data.loggedIn} />
{@render children()}
