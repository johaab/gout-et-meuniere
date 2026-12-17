<script lang="ts">
	import type { Snippet } from 'svelte';

	let { tone = 'neutral', children }: { tone?: 'neutral' | 'accent'; children: Snippet } = $props();
</script>

<span class={['badge', tone === 'accent' && 'accent']}>{@render children()}</span>
