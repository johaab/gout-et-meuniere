<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	// A link when it has an href, a button otherwise. Primary: one per screen.
	type Props = {
		variant?: 'primary' | 'secondary' | 'danger';
		children: Snippet;
	} & (HTMLAnchorAttributes & HTMLButtonAttributes);
	let { variant = 'primary', href, class: cls, children, ...rest }: Props = $props();
	let classes = $derived([
		'button',
		variant === 'secondary' && 'secondary',
		variant === 'danger' && 'danger',
		cls
	]);
</script>

{#if href}
	<a {href} class={classes} {...rest as HTMLAnchorAttributes}>{@render children()}</a>
{:else}
	<button class={classes} {...rest as HTMLButtonAttributes}>{@render children()}</button>
{/if}
