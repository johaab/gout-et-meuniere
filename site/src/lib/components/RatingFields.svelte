<script lang="ts">
	import IconButton from './ui/IconButton.svelte';
	import ScorePicker from './ScorePicker.svelte';
	import TextArea from './TextArea.svelte';
	import { wouldReturnAnswers } from '#lib/enums.js';
	import { countryName, pointsHint, scoreLabels, wouldReturnLabels } from '#lib/labels.js';
	import { originScore, priceScore } from '#lib/scores.js';

	// The rating form's fields, editable (Mon avis) or read only (admin).
	let {
		values = {},
		errors = {},
		destinyAnswers,
		friesApply,
		visit,
		readonly = false
	}: {
		values?: Record<string, string>;
		errors?: Record<string, string>;
		destinyAnswers: { id: number; label: string }[];
		friesApply: boolean;
		visit?: { price: number | null; origin: string | null }; // shown, not editable
		readonly?: boolean;
	} = $props();

	const uid = $props.id();
	// Worst first, like the destiny.
	const returnOrder = [...wouldReturnAnswers].reverse();

	// Fillet count, 1 to 30, typed or stepped.
	let fillets = $derived<number | null>(values.filletCount ? Number(values.filletCount) : null);
	function step(by: number, button: HTMLButtonElement) {
		fillets = Math.min(30, Math.max(1, (fillets ?? (by > 0 ? 0 : 1)) + by));
		button.form?.dispatchEvent(new Event('change', { bubbles: true }));
	}
	// Holding « + » or « − » repeats. The keyboard (click without pointer) steps once.
	let repeat: ReturnType<typeof setTimeout> | undefined;
	function press(by: number, button: HTMLButtonElement) {
		step(by, button);
		const again = () => {
			step(by, button);
			repeat = setTimeout(again, 100);
		};
		repeat = setTimeout(again, 400);
	}
	const release = () => clearTimeout(repeat);
	let scores = $derived(
		(Object.keys(scoreLabels) as (keyof typeof scoreLabels)[]).filter(
			(k) => k !== 'fries' || friesApply
		)
	);
</script>

<!-- A disabled fieldset disables every control inside it. -->
<fieldset class="fields" disabled={readonly}>
	<section>
		<h2>Les indiscutables</h2>
		<div class="field">
			<label for="{uid}-count" class={errors.filletCount && 'invalid'}>
				Nombre de filets dans l’assiette
			</label>
			<span class="stepper">
				{#if !readonly}<IconButton
						icon="minus"
						label="Un filet de moins"
						type="button"
						onpointerdown={(e) => press(-1, e.currentTarget as HTMLButtonElement)}
						onpointerup={release}
						onpointerleave={release}
						onpointercancel={release}
						oncontextmenu={(e) => e.preventDefault()}
						onclick={(e) => e.detail === 0 && step(-1, e.currentTarget as HTMLButtonElement)}
					/>{/if}
				<input
					id="{uid}-count"
					name="filletCount"
					aria-invalid={errors.filletCount ? 'true' : undefined}
					aria-describedby={errors.filletCount ? `${uid}-fillets` : undefined}
					type="number"
					min="1"
					max="30"
					inputmode="numeric"
					required
					bind:value={fillets}
				/>
				{#if !readonly}<IconButton
						icon="plus"
						label="Un filet de plus"
						type="button"
						onpointerdown={(e) => press(1, e.currentTarget as HTMLButtonElement)}
						onpointerup={release}
						onpointerleave={release}
						onpointercancel={release}
						oncontextmenu={(e) => e.preventDefault()}
						onclick={(e) => e.detail === 0 && step(1, e.currentTarget as HTMLButtonElement)}
					/>{/if}
			</span>
			{#if errors.filletCount}<span id="{uid}-fillets" class="error">
					{errors.filletCount}
				</span>{/if}
		</div>
		{#if visit}
			<dl class="given">
				<div class="field">
					<dt>Prix du menu</dt>
					<dd class="value">{visit.price === null ? 'Inconnu' : `CHF ${visit.price}`}</dd>
					<dd class="hint">
						{pointsHint(priceScore(visit.price), visit.price !== null, 'du prix', 'Prix inconnu')}
					</dd>
				</div>
				<div class="field">
					<dt>Provenance des perches</dt>
					<dd class="value">{visit.origin ? countryName(visit.origin) : 'Inconnue'}</dd>
					<dd class="hint">
						{pointsHint(
							originScore(visit.origin),
							!!visit.origin,
							'de la provenance',
							'Provenance inconnue'
						)}
					</dd>
				</div>
			</dl>
		{/if}
	</section>

	<section>
		<h2>Les notes</h2>
		<div class="scores">
			{#each scores as key (key)}
				<ScorePicker
					name={key}
					label={scoreLabels[key].label}
					points={scoreLabels[key].points}
					value={values[key]}
					error={errors[key]}
					note={key === 'fish' ? 'compte double' : undefined}
				/>
			{/each}
		</div>
	</section>

	<section>
		<h2>Le verdict</h2>
		<fieldset
			class="group"
			data-invalid={errors.wouldReturn ? '' : undefined}
			aria-describedby={errors.wouldReturn ? `${uid}-return` : undefined}
		>
			<legend>Est-ce que tu y retournerais pour des filets de perche&nbsp;?</legend>
			<div class="rungs">
				{#each returnOrder as a (a)}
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

		<fieldset
			class="group"
			data-invalid={errors.destinyId ? '' : undefined}
			aria-describedby={errors.destinyId ? `${uid}-destiny` : undefined}
		>
			<legend>
				À l’issue de cette dégustation, estimes-tu que ces perches ont accompli leur destinée&nbsp;?
			</legend>
			<div class="rungs">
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
			</div>
			{#if errors.destinyId}<span id="{uid}-destiny" class="error">{errors.destinyId}</span>{/if}
		</fieldset>
	</section>

	<section>
		<h2>Pour finir</h2>

		<TextArea
			name="comment"
			label="Commentaire"
			hint="facultatif"
			value={values.comment}
			maxlength={2000}
			error={errors.comment}
			placeholder={readonly ? '' : 'Cuisson, sauce, frites, ambiance… tout ce qui t’a marqué.'}
		/>
	</section>
</fieldset>

<style>
	.fields {
		border: 0;
		padding: 0;
		margin: 0;
		display: grid;
		gap: var(--space-5);
	}
	/* Scores side by side when the column is wide enough. */
	.scores {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
		gap: var(--space-4) var(--space-3);
	}
	section {
		gap: var(--space-4);
	}
	/* Ordered answers: a line from the first circle to the last, behind the circles. */
	.rungs {
		position: relative;
		display: grid;
		gap: var(--space-1);
	}
	.rungs::before {
		content: '';
		position: absolute;
		left: calc(0.75rem - 0.5px);
		top: calc(var(--tap) / 2);
		bottom: calc(var(--tap) / 2);
		border-left: 1px solid var(--line-strong);
	}
	.rungs label {
		position: relative;
		padding-block: var(--space-1);
	}
	.field {
		display: grid;
		gap: var(--space-1);
	}
	.invalid {
		color: var(--danger);
	}
	/* Set with the visit: read only, like a locked field. */
	.given {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
		gap: var(--space-4) var(--space-3);
		margin: 0;
	}
	.given dd {
		margin: 0;
	}
	/* Label, box and hint share rows, so the two fields line up side by side. */
	.given .field {
		grid-row: span 3;
		grid-template-rows: subgrid;
		align-items: start;
	}
	.given .value {
		min-height: var(--tap);
		display: flex;
		align-items: center;
		padding-inline: 0.75rem;
		border: 1px dashed var(--line-strong);
		border-radius: var(--radius);
		background: var(--panel);
		color: var(--muted);
	}
	.stepper {
		user-select: none; /* a long press must not select text */
		touch-action: manipulation;
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}
	.stepper input {
		width: 5rem;
		text-align: center;
		appearance: textfield; /* no native arrows */
	}
	.stepper input::-webkit-inner-spin-button,
	.stepper input::-webkit-outer-spin-button {
		appearance: none;
		margin: 0;
	}
</style>
