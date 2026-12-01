<script lang="ts">
	import { enhance } from '$app/forms';
	import ScorePicker from '#lib/components/ScorePicker.svelte';
	import TextArea from '#lib/components/TextArea.svelte';
	import { wouldReturnAnswers } from '#lib/enums.js';
	import { formatDate, scoreLabels, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let values = $derived<Record<string, string>>(form?.values ?? data.values ?? {});
	let errors = $derived<Record<string, string>>(form?.errors ?? {});
	let scores = $derived(
		(Object.keys(scoreLabels) as (keyof typeof scoreLabels)[]).filter(
			(k) => k !== 'fries' || data.visit.friesApply
		)
	);
</script>

<main class="page">
	<header class="page-header">
		<h1>Ma critique</h1>
		<p><strong>{data.visit.restaurant}</strong> · {formatDate(data.visit.date)}</p>
	</header>

	{#if data.visit.status !== 'open'}
		<p class="error">Cette visite n’est pas ouverte aux critiques.</p>
	{:else}
		{#if form?.error}<p class="error">{form.error}</p>{/if}
		<form method="POST" class="stack" use:enhance>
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
							/>
						{/each}
					</div>
				</section>

				<section>
					<h2>Pour finir</h2>
					<label>
						Nombre de filets dans mon assiette
						<input
							name="filletCount"
							type="number"
							min="1"
							max="30"
							inputmode="numeric"
							value={values.filletCount ?? ''}
						/>
						{#if errors.filletCount}<p class="error">{errors.filletCount}</p>{/if}
					</label>

					<fieldset class="group">
						<legend>Est-ce que tu y retournerais pour des filets de perche ?</legend>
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
						{#if errors.wouldReturn}<p class="error">{errors.wouldReturn}</p>{/if}
					</fieldset>

					<TextArea
						name="comment"
						label="Commentaire"
						value={values.comment}
						maxlength={2000}
						error={errors.comment}
						placeholder="Cuisson, sauce, frites, ambiance… tout ce qui t’a marqué."
					/>
					<fieldset class="group">
						<legend>
							À l’issue de cette dégustation, estimes-tu que ces perches ont accompli leur
							destinée ?
						</legend>
						{#each data.destinyAnswers as answer (answer.id)}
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
						{#if errors.destinyId}<p class="error">{errors.destinyId}</p>{/if}
					</fieldset>
				</section>
			</div>

			<button>Enregistrer ma critique</button>
		</form>
	{/if}
</main>

<style>
	/* Scores side by side when the column is wide enough. */
	.scores {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
		gap: var(--space-4) var(--space-3);
	}
	section {
		gap: var(--space-4);
	}
</style>
