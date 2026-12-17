<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '$app/forms';
	import { page } from '$app/state';
	import { onMount, tick, type Snippet } from 'svelte';
	import ActionBar from './ActionBar.svelte';
	import RatingFields from './RatingFields.svelte';
	import { formatDate, scoreLabels } from '../labels.js';

	// The « Mon avis » page, for members and for guests with their personal link.
	let {
		restaurant,
		date,
		price,
		guest,
		blocked,
		notice,
		values,
		saved,
		errors,
		destinyAnswers,
		friesApply,
		submit
	}: {
		restaurant: string;
		date: string;
		price?: number | null; // the menu's price, a reminder for the value score
		guest?: string; // the guest's nickname: they rate under it, it can't be changed
		blocked?: string; // why this person can't rate: replaces the form
		notice?: Snippet; // message above the form
		values?: Record<string, string>;
		saved?: Record<string, string>; // the review as last sent, to compare and go back to
		errors?: Record<string, string>;
		destinyAnswers: { id: number; label: string }[];
		friesApply: boolean;
		submit?: SubmitFunction;
	} = $props();

	// The answers a review needs: the fillet count, one score per criterion (fries only when
	// served), whether you would go back, the destiny. Counted live for the progress on the save button.
	let required = $derived([
		'filletCount',
		...Object.keys(scoreLabels).filter((k) => k !== 'fries' || friesApply),
		'wouldReturn',
		'destinyId'
	]);
	// A draft in this browser: the waiter or a locked phone must not cost the answers already
	// tapped. Kept until the review is sent, per page (member visit or guest link).
	const draftKey = `avis-brouillon:${page.url.pathname}`;
	let draft = $state<Record<string, string>>();
	let shownValues = $derived(draft ?? values);

	// What differs from the saved review, marked « modifié » next to each question.
	let current = $state<Record<string, string>>({});
	function read() {
		if (form) current = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v)]));
	}
	let changed = $derived(
		saved ? [...required, 'comment'].filter((k) => (current[k] ?? '') !== (saved[k] ?? '')) : []
	);
	function backToSaved() {
		dropDraft();
		draft = undefined;
	}
	onMount(() => {
		try {
			const saved = localStorage.getItem(draftKey);
			if (saved) draft = JSON.parse(saved);
		} catch {
			// no storage (private window): no draft
		}
	});
	function keepDraft() {
		if (!form) return;
		read();
		const entries = [...new FormData(form)].filter(([, v]) => v !== '');
		try {
			localStorage.setItem(draftKey, JSON.stringify(Object.fromEntries(entries)));
		} catch {
			// storage full or blocked: carry on without a draft
		}
	}
	function dropDraft() {
		try {
			localStorage.removeItem(draftKey);
		} catch {
			// nothing to drop
		}
	}

	let form = $state<HTMLFormElement>();
	let answered = $state<string[]>([]);
	let missing = $state<Record<string, string>>({}); // found by the browser, before sending
	let remaining = $derived(required.filter((n) => !answered.includes(n)).length);
	let shown = $derived({ ...errors, ...missing });
	let errorCount = $derived(Object.keys(shown).length);

	const filled = (data: FormData) => required.filter((n) => data.get(n));
	function refresh() {
		if (!form) return;
		keepDraft();
		answered = filled(new FormData(form));
		// An answer given clears its « missing » mark at once.
		missing = Object.fromEntries(Object.entries(missing).filter(([n]) => !answered.includes(n)));
	}
	// Answers already saved, or sent back after an error, count from the start.
	$effect(() => {
		void shownValues;
		tick().then(() => {
			if (form) answered = filled(new FormData(form)); // once the fields show them
			read();
		});
	});

	// Takes the eye, and the keyboard, to the first answer to fix.
	async function showFirstError() {
		await tick();
		const field = form?.querySelector<HTMLElement>('[data-invalid], [aria-invalid="true"]');
		if (!field) return;
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		field.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
		(field.matches('input, textarea') ? field : field.querySelector('input'))?.focus({
			preventScroll: true
		});
	}

	const gapMessage = (n: string) =>
		n === 'filletCount'
			? 'Indique le nombre de filets.'
			: n in scoreLabels
				? 'Choisis une note.'
				: 'Choisis une réponse.';

	// Every missing answer is marked at once, in French, instead of the browser's one bubble.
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
		const after = submit?.(input);
		return async (opts) => {
			if (opts.result.type !== 'failure' && opts.result.type !== 'error') dropDraft();
			draft = undefined; // from now on the server's answers lead
			const then = await after;
			if (then) await then(opts);
			else await opts.update();
			if (opts.result.type === 'failure') showFirstError();
		};
	};
</script>

{#snippet left()}
	{remaining} réponse{remaining > 1 ? 's' : ''} manquante{remaining > 1 ? 's' : ''}
{/snippet}

<!-- Narrow: one column, the save button right after the last question. -->
<main class="page narrow">
	<header class="page-header">
		<h1>Mon avis</h1>
		<p class="meta">
			<strong>{restaurant}</strong>
			<span class="sep" aria-hidden="true">·</span>
			<span>{formatDate(date)}</span>
			{#if price != null}<span class="sep" aria-hidden="true">·</span><span>CHF {price}</span>{/if}
		</p>
		{#if guest}<p class="hint">En tant qu’invité, sous le surnom {guest}</p>{/if}
	</header>

	{#if blocked}
		<p class="alert" role="alert">{blocked}</p>
	{:else}
		{@render notice?.()}
		{#if errorCount}
			<p class="alert" role="alert">
				{errorCount === 1
					? 'Une réponse est à revoir, elle est marquée en rouge.'
					: `${errorCount} réponses sont à revoir, elles sont marquées en rouge.`}
			</p>
		{/if}
		<form
			id="rating-form"
			method="POST"
			class="stack"
			novalidate
			bind:this={form}
			onchange={refresh}
			oninput={keepDraft}
			use:enhance={guard}
		>
			{#if draft}
				<div class="card draft" role="status">
					<p>Brouillon retrouvé&nbsp;: tes réponses pas encore enregistrées sont revenues.</p>
					{#if saved && changed.length}
						<button type="button" class="secondary" onclick={backToSaved}>
							Revenir à l’avis enregistré
						</button>
					{/if}
				</div>
			{/if}
			<RatingFields values={shownValues} errors={shown} {changed} {destinyAnswers} {friesApply} />
			<div class="wide-only save">
				<button>Enregistrer mon avis</button>
				{#if remaining}<p class="hint">{@render left()}</p>{/if}
			</div>
		</form>
		<!-- Phones: what is left to answer, under the label of the bar's button. -->
		<ActionBar>
			<button form="rating-form" class="save">
				Enregistrer mon avis
				{#if remaining}<small>{@render left()}</small>{/if}
			</button>
		</ActionBar>
	{/if}
</main>

<style>
	/* What is left to answer: inside the phone bar's button, under the button on laptops. */
	button.save {
		flex-direction: column;
		gap: 0;
		line-height: 1.2;
	}
	.draft {
		gap: var(--space-3);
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
