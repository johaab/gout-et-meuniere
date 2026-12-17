<script lang="ts">
	// Short facts separated by dots on wide screens, one per line on phones.
	type Fact = { text: string; href?: string; strong?: boolean };
	let { facts }: { facts: (Fact | false | null | undefined)[] } = $props();
	let shown = $derived(facts.filter((f): f is Fact => !!f));
</script>

<p class="meta">
	{#each shown as f, i (i)}
		{#if i}<span class="sep" aria-hidden="true">·</span>{/if}
		{#if f.href}<a href={f.href}>{f.text}</a>{:else if f.strong}<strong>
				{f.text}
			</strong>{:else}<span>{f.text}</span>{/if}
	{/each}
</p>
