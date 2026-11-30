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
		gap: 0.5rem;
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
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 50%;
		border: 1px solid #c9c0ad;
		background: white;
		cursor: pointer;
	}
	input:checked + span {
		background: var(--accent);
		color: var(--bg);
	}
	input:focus-visible + span {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
