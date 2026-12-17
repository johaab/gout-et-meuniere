<script lang="ts">
	import ScorePicker from './ScorePicker.svelte';
	import TextArea from './TextArea.svelte';
	import { wouldReturnAnswers } from '#lib/enums.js';
	import { scoreLabels, wouldReturnLabels } from '#lib/labels.js';

	// The rating form's fields, editable (Mon avis) or read only (admin).
	let {
		values = {},
		errors = {},
		destinyAnswers,
		friesApply,
		readonly = false
	}: {
		values?: Record<string, string>;
		errors?: Record<string, string>;
		destinyAnswers: { id: number; label: string }[];
		friesApply: boolean;
		readonly?: boolean;
	} = $props();

	const uid = $props.id();
	let scores = $derived(
		(Object.keys(scoreLabels) as (keyof typeof scoreLabels)[]).filter(
			(k) => k !== 'fries' || friesApply
		)
	);
</script>

<!-- A disabled fieldset disables every control inside it. -->
<fieldset class="fields" disabled={readonly}>
	<div class="columns">
		<section>
			<header class="section-header">
				<h2>Les notes</h2>
				<p class="hint">Plus il y a de poissons, meilleur c’était</p>
			</header>
			<div class="scores">
				{#each scores as key (key)}
					<ScorePicker
						name={key}
						label={scoreLabels[key].label}
						points={scoreLabels[key].points}
						value={values[key]}
						error={errors[key]}
						lead={key === 'fish'}
						note={key === 'fish' ? 'compte double' : undefined}
					/>
				{/each}
			</div>
		</section>

		<section>
			<h2>Pour finir</h2>
			<label>
				Nombre de filets dans l’assiette
				<input
					name="filletCount"
					aria-invalid={errors.filletCount ? 'true' : undefined}
					aria-describedby={errors.filletCount ? `${uid}-fillets` : undefined}
					type="number"
					min="1"
					max="30"
					inputmode="numeric"
					value={values.filletCount ?? ''}
				/>
				{#if errors.filletCount}<span id="{uid}-fillets" class="error">
						{errors.filletCount}
					</span>{/if}
			</label>

			<fieldset
				class="group"
				data-invalid={errors.wouldReturn ? '' : undefined}
				aria-describedby={errors.wouldReturn ? `${uid}-return` : undefined}
			>
				<legend>Est-ce que tu y retournerais pour des filets de perche&nbsp;?</legend>
				<div class="actions">
					{#each wouldReturnAnswers as a (a)}
						<label class="inline">
							<input
								type="radio"
								name="wouldReturn"
								value={a}
								checked={values.wouldReturn === a}
								required
							/>
							{wouldReturnLabels[a]}
						</label>
					{/each}
				</div>
				{#if errors.wouldReturn}<span id="{uid}-return" class="error">
						{errors.wouldReturn}
					</span>{/if}
			</fieldset>

			<TextArea
				name="comment"
				label="Commentaire"
				value={values.comment}
				maxlength={2000}
				error={errors.comment}
				placeholder={readonly ? '' : 'Cuisson, sauce, frites, ambiance… tout ce qui t’a marqué.'}
			/>
			<fieldset
				class="group"
				data-invalid={errors.destinyId ? '' : undefined}
				aria-describedby={errors.destinyId ? `${uid}-destiny` : undefined}
			>
				<legend>
					À l’issue de cette dégustation, estimes-tu que ces perches ont accompli leur
					destinée&nbsp;?
				</legend>
				{#each destinyAnswers as answer (answer.id)}
					<label class="inline">
						<input
							type="radio"
							name="destinyId"
							value={answer.id}
							checked={values.destinyId === String(answer.id)}
							required
						/>
						{answer.label}
					</label>
				{/each}
				{#if errors.destinyId}<span id="{uid}-destiny" class="error">{errors.destinyId}</span>{/if}
			</fieldset>
		</section>
	</div>
</fieldset>

<style>
	.fields {
		border: 0;
		padding: 0;
		margin: 0;
		display: block;
	}
	/* Scores side by side when the column is wide enough. */
	.scores {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
		gap: var(--space-4) var(--space-3);
	}
	/* The fillets count double: they lead, across the whole row. */
	.scores > :global(.lead) {
		grid-column: 1 / -1;
	}
	section {
		gap: var(--space-4);
	}
</style>
