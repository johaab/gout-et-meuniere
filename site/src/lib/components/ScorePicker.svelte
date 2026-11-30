<script lang="ts">
	let {
		name,
		label,
		points = [],
		value,
		error
	}: {
		name: string;
		label: string;
		points?: readonly string[];
		value?: string;
		error?: string;
	} = $props();
</script>

<fieldset class="group">
	<legend>{label}</legend>
	{#if points.length}
		<ul class="points hint">
			{#each points as point (point)}<li>{point}</li>{/each}
		</ul>
	{/if}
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
	.points {
		display: flex;
		flex-wrap: wrap;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.points li + li::before {
		content: '·';
		padding: 0 var(--space-2);
	}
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
