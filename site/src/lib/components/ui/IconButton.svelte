<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import Icon from '../Icon.svelte';

	// A square icon link or button. `label` names it for screen readers and the tooltip,
	// `text` shows a visible label next to the icon (action bar).
	type Props = {
		icon: ComponentProps<typeof Icon>['name'];
		label: string;
		text?: string;
		danger?: boolean;
	} & (HTMLAnchorAttributes & HTMLButtonAttributes);
	let { icon, label, text, danger = false, href, class: cls, ...rest }: Props = $props();
	let classes = $derived(['icon-button', danger && 'danger-hover', cls]);
</script>

{#if href}
	<a {href} class={classes} aria-label={label} title={label} {...rest as HTMLAnchorAttributes}>
		<Icon name={icon} />{#if text}<span>{text}</span>{/if}
	</a>
{:else}
	<button class={classes} aria-label={label} title={label} {...rest as HTMLButtonAttributes}>
		<Icon name={icon} />{#if text}<span>{text}</span>{/if}
	</button>
{/if}
