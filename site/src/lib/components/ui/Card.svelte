<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	// A bordered box. With an href the whole card is a link.
	type Props = { href?: string; as?: string; children: Snippet } & HTMLAnchorAttributes;
	let { href, as = 'div', class: cls, children, ...rest }: Props = $props();
</script>

<svelte:element this={href ? 'a' : as} class={['card', cls]} {...rest} {...href ? { href } : {}}>
	{@render children()}
</svelte:element>
