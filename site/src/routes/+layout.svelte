<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Goût&amp;Meunière</title>
</svelte:head>

<SiteHeader isAdmin={data.isAdmin} loggedIn={data.loggedIn} />
{@render children()}
