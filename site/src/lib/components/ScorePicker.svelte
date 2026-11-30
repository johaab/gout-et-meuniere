<script lang="ts">
	let {
		name,
		label,
		value,
		error
	}: { name: string; label: string; value?: string; error?: string } = $props();
</script>

<fieldset class="score">
	<legend>{label}</legend>
	<div class="options">
		{#each [1, 2, 3, 4, 5] as n (n)}
			<label>
				<input type="radio" {name} value={n} checked={value === String(n)} required />
				<span>{n}</span>
			</label>
		{/each}
	</div>
	{#if error}<p class="error">{error}</p>{/if}
</fieldset>

<style>
	.options {
		display: flex;
		gap: var(--space-2);
	}
	label {
		display: block;
	}
	input {
		position: absolute;
		opacity: 0;
	}
	span {
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		border-radius: var(--radius);
		border: 1px solid var(--line);
		background: #fff;
		font-weight: 600;
		cursor: pointer;
	}
	input:checked + span {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--accent-ink);
	}
	input:focus-visible + span {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
