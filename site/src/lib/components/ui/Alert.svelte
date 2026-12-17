<script lang="ts">
	import type { Snippet } from 'svelte';

	// A page level error, not tied to one field.
	let { children }: { children: Snippet } = $props();
</script>

<p class="alert" role="alert">{@render children()}</p>
