<script lang="ts">
	import ListCount from '#lib/components/ListCount.svelte';
	import VisitCards from '#lib/components/VisitCards.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import LockedField from '#lib/components/ui/LockedField.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { enhance, type SubmitFunction } from '$app/forms';
	import { formatScore, formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// Autosave keeps focus on the control that saved, for keyboard and screen reader users.
	const keepFocus: SubmitFunction = () => {
		const control = document.activeElement as HTMLElement | null;
		return async ({ update }) => {
			await update({ reset: false });
			control?.focus();
		};
	};

	// The switch shows its own state at once, and goes back if saving fails.
	let reminders = $derived(data.reminders);
	let remindersFailed = $state(false);
	let moved = $state(false); // squash only after a click, not on page load
	const saveReminders: SubmitFunction = ({ formData }) => {
		const control = document.activeElement as HTMLElement | null;
		const wanted = formData.has('reminders');
		reminders = wanted;
		remindersFailed = false;
		return async ({ result, update }) => {
			if (result.type === 'success') await update({ reset: false });
			else {
				reminders = !wanted;
				remindersFailed = true;
			}
			control?.focus();
		};
	};
</script>

<main class="page">
	<PageHeader title={data.nickname ? `Bonjour ${data.nickname}` : 'Bienvenue !'}>
		{#if !data.nickname}
			<p>Choisis un surnom : c’est lui qui apparaîtra sur le site, jamais ton e-mail.</p>
		{/if}
	</PageHeader>

	<!-- One block, every row label then value. Saved on change: no button. -->
	<dl class="settings" id="rappels">
		<div class="row">
			<dt><label for="nickname">Surnom</label></dt>
			<dd>
				<form method="POST" use:enhance={keepFocus}>
					<input
						id="nickname"
						name="nickname"
						value={form?.nickname ?? data.nickname ?? ''}
						required
						minlength="2"
						maxlength="30"
						autocomplete="nickname"
						enterkeyhint="done"
						aria-invalid={form?.error ? 'true' : undefined}
						aria-describedby="nickname-status"
						onchange={(e) => e.currentTarget.form?.requestSubmit()}
					/>
					<p id="nickname-status" class={form?.error ? 'error' : 'hint'} role="status">
						<!-- Empty until something happens: kept in place so the result is announced. -->
						{form?.error ?? (form?.saved ? 'Enregistré' : '')}
					</p>
				</form>
			</dd>
		</div>
		{#if data.nickname}
			{#if data.email}<LockedField label="E-mail" value={data.email} />{/if}
			<div class="row">
				<dt><label for="reminders">Rappels</label></dt>
				<dd>
					<form class="reminders" method="POST" use:enhance={saveReminders}>
						<input type="hidden" name="remindersForm" value="" />
						<input
							id="reminders"
							type="checkbox"
							role="switch"
							class="switch"
							class:moved
							name="reminders"
							checked={reminders}
							aria-describedby="reminders-status"
							onchange={(e) => {
								moved = true;
								e.currentTarget.form?.requestSubmit();
							}}
						/>
						<p id="reminders-status" class={remindersFailed ? 'error' : 'hint'} role="status">
							{remindersFailed ? 'Pas enregistré, réessaie' : reminders ? 'Activés' : 'Désactivés'}
						</p>
					</form>
				</dd>
			</div>
		{/if}
	</dl>

	{#if data.nickname}
		<div class="columns">
			<section>
				<h2>Mes avis</h2>
				<CardList items={data.ratings} key={(r) => r.visitId} empty="Pas encore d’avis.">
					{#snippet card(r)}
						<Card
							href={r.status === 'open' ? `/visits/${r.visitId}/rating` : `/visits/${r.visitId}`}
						>
							<strong>{r.restaurant}</strong>
							<span class="hint">{formatDate(r.date)}</span>
							<span>
								Ta note : {formatScore(r.average)} sur 5
							</span>
							{#if r.status === 'open'}<Badge tone="accent">Modifiable</Badge>{/if}
						</Card>
					{/snippet}
				</CardList>
				<ListCount count={data.ratings.length} one="avis" many="avis" />
			</section>

			<section>
				<h2>Visites organisées</h2>
				<VisitCards visits={data.visits} />
				<ListCount count={data.visits.length} one="visite" many="visites" />
			</section>
		</div>
	{/if}
</main>

<style>
	/* Each label above its value, at every width. */
	.settings {
		display: grid;
		gap: var(--space-3) var(--space-4);
		max-width: 32rem;
		margin-bottom: 0;
		scroll-margin-top: 5rem; /* below the sticky header, from the email's link */
	}
	.row,
	.settings > :global(.locked) {
		display: grid;
		gap: var(--space-1);
	}
	.settings :global(dt) {
		font-weight: 500; /* like every form label */
	}
	.settings dd {
		margin: 0;
	}
	.settings form {
		display: grid;
		gap: var(--space-1);
	}
	.reminders {
		grid-template-columns: auto 1fr;
		align-items: center;
		column-gap: var(--space-2);
		min-height: var(--tap);
	}
	.reminders p {
		margin: 0;
	}
	/* A checkbox drawn as a switch: same input, same form, only the look changes. */
	.switch {
		appearance: none;
		position: relative;
		width: 2.75rem;
		height: 1.5rem;
		margin: 0;
		border-radius: 999px;
		background: var(--line-strong);
		cursor: pointer;
		transition: background-color 0.15s;
	}
	.switch::before {
		content: '';
		position: absolute;
		inset: 0.1875rem auto 0.1875rem 0.1875rem;
		aspect-ratio: 1;
		border-radius: 999px;
		background: var(--surface);
		box-shadow: 0 1px 2px var(--shadow);
	}
	.switch:checked {
		background: var(--accent);
	}
	.switch:checked::before {
		translate: 1.25rem 0;
	}
	/* Toggle squash: the knob stretches toward where it goes, then lands round. */
	.moved::before {
		animation: squash-off 0.25s ease-in-out;
		transform-origin: right;
	}
	.moved:checked::before {
		animation-name: squash-on;
		transform-origin: left;
	}
	@keyframes squash-on {
		from {
			translate: 0 0;
		}
		50% {
			translate: 0.625rem 0;
			scale: 1.4 1;
		}
		to {
			translate: 1.25rem 0;
		}
	}
	@keyframes squash-off {
		from {
			translate: 1.25rem 0;
		}
		50% {
			translate: 0.625rem 0;
			scale: 1.4 1;
		}
		to {
			translate: 0 0;
		}
	}
	.switch:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		.switch,
		.switch::before {
			transition: none;
			animation: none;
		}
	}
	/* Avis and visits weigh the same. */
	@media (min-width: 48rem) {
		.columns {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
