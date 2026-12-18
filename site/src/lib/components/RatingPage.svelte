<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '$app/forms';
	import { beforeNavigate } from '$app/navigation';
	import { onMount, tick, type Snippet } from 'svelte';
	import ActionBar from './ActionBar.svelte';
	import RatingFields from './RatingFields.svelte';
	import Alert from './ui/Alert.svelte';
	import Button from './ui/Button.svelte';
	import Facts from './ui/Facts.svelte';
	import PageHeader from './ui/PageHeader.svelte';
	import { countryName, formatDate, scoreLabels } from '../labels.js';

	// The « Mon avis » page, for members and for guests with their personal link.
	let {
		restaurant,
		date,
		price,
		origin,
		guest,
		blocked,
		notice,
		values,
		errors,
		destinyAnswers,
		friesApply,
		submit
	}: {
		restaurant: string;
		date: string;
		price?: number | null;
		origin?: string | null;
		guest?: string; // the guest's nickname: they rate under it, it can't be changed
		blocked?: string; // why this person can't rate: replaces the form
		notice?: Snippet; // message above the form
		values?: Record<string, string>;
		errors?: Record<string, string>;
		destinyAnswers: { id: number; label: string }[];
		friesApply: boolean;
		submit?: SubmitFunction;
	} = $props();

	// Required answers (fries only when served).
	let required = $derived([
		'filletCount',
		...Object.keys(scoreLabels).filter((k) => k !== 'fries' || friesApply),
		'wouldReturn',
		'destinyId'
	]);
	let form = $state<HTMLFormElement>();
	let answered = $state<string[]>([]);
	let missing = $state<Record<string, string>>({}); // client side, before sending
	let remaining = $derived(required.filter((n) => !answered.includes(n)).length);
	let shown = $derived({ ...errors, ...missing });
	let errorCount = $derived(Object.keys(shown).length);

	const filled = (data: FormData) => required.filter((n) => data.get(n));
	function refresh() {
		if (!form) return;
		answered = filled(new FormData(form));
		missing = Object.fromEntries(Object.entries(missing).filter(([n]) => !answered.includes(n)));
	}
	$effect(() => {
		void values;
		tick().then(() => {
			if (form) answered = filled(new FormData(form)); // after the fields update
		});
	});

	// Leaving with unsaved answers asks first (no draft is kept).
	const snapshot = () => (form ? JSON.stringify([...new FormData(form)]) : '');
	let initial = '';
	let sending = false;
	onMount(() => tick().then(() => (initial = snapshot())));
	beforeNavigate(({ cancel, willUnload }) => {
		if (sending || snapshot() === initial) return;
		if (willUnload)
			cancel(); // the browser asks with its own dialog
		else if (!confirm('Quitter sans enregistrer ? Tes réponses seront perdues.')) cancel();
	});

	// Scroll to and focus the first invalid field. On touch, a typed field's question gets the
	// focus instead: its keyboard would hide the errors.
	async function showFirstError() {
		await tick();
		const field = form?.querySelector<HTMLElement>('[data-invalid], [aria-invalid="true"]');
		if (!field) return;
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		field.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
		const typed = field.matches('input:not([type=radio]), textarea');
		let target = typed ? field : field.querySelector('input');
		if (typed && matchMedia('(pointer: coarse)').matches) {
			target = field.closest<HTMLElement>('.field, label');
			target?.setAttribute('tabindex', '-1');
		}
		target?.focus({ preventScroll: true });
	}

	const gapMessage = (n: string) =>
		n === 'filletCount'
			? 'Indique le nombre de filets.'
			: n in scoreLabels
				? 'Choisis une note.'
				: 'Choisis une réponse.';

	// Mark every missing answer instead of the browser's single bubble.
	const guard: SubmitFunction = (input) => {
		const done = filled(input.formData);
		const gaps = required.filter((n) => !done.includes(n));
		if (gaps.length) {
			input.cancel();
			missing = Object.fromEntries(gaps.map((n) => [n, gapMessage(n)]));
			showFirstError();
			return;
		}
		missing = {};
		sending = true;
		const after = submit?.(input);
		return async (opts) => {
			const then = await after;
			if (then) await then(opts);
			else await opts.update();
			sending = false;
			if (opts.result.type === 'success') initial = snapshot(); // saved: nothing to lose
			if (opts.result.type === 'failure') showFirstError();
		};
	};
</script>

{#snippet left()}
	{remaining} réponse{remaining > 1 ? 's' : ''} manquante{remaining > 1 ? 's' : ''}
{/snippet}

<main class="page narrow">
	<PageHeader title="Mon avis">
		<Facts
			facts={[
				{ text: restaurant, strong: true },
				{ text: formatDate(date) },
				price != null && { text: `CHF ${price}` },
				{ text: `Provenance\u00a0: ${origin ? countryName(origin) : 'Inconnue'}` }
			]}
		/>
		{#if guest}<p class="hint">
				Bienvenue à la table de Goût&amp;Meunière. Tu donnes ton avis sous le surnom {guest}, le
				seul nom visible sur le site.
			</p>{/if}
	</PageHeader>

	{#if blocked}
		<Alert>{blocked}</Alert>
	{:else}
		{@render notice?.()}
		{#if errorCount}
			<Alert>
				{errorCount === 1
					? 'Une réponse manquante, elle est marquée en rouge.'
					: `${errorCount} réponses manquantes, elles sont marquées en rouge.`}
			</Alert>
		{/if}
		<form
			id="rating-form"
			method="POST"
			class="stack"
			novalidate
			bind:this={form}
			onchange={refresh}
			use:enhance={guard}
		>
			<RatingFields {values} errors={shown} {destinyAnswers} {friesApply} />
			<div class="wide-only save">
				<Button>Enregistrer mon avis</Button>
				{#if remaining}<p class="hint">{@render left()}</p>{/if}
			</div>
		</form>
		<ActionBar>
			<Button form="rating-form" class="save">
				Enregistrer mon avis
				{#if remaining}<small>{@render left()}</small>{/if}
			</Button>
		</ActionBar>
	{/if}
</main>

<style>
	:global(button.save) {
		flex-direction: column;
		gap: 0;
		line-height: 1.2;
	}
	div.save {
		display: grid;
		justify-items: start;
		gap: var(--space-1);
	}
	small {
		font-size: var(--text-sm);
		font-weight: 400;
		opacity: 0.85;
	}
</style>
