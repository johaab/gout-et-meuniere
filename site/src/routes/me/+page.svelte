<script lang="ts">
	import ListCount from '#lib/components/ListCount.svelte';
	import VisitCards from '#lib/components/VisitCards.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { enhance } from '$app/forms';
	import { formatScore, formatDate, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page">
	<PageHeader title={data.nickname ? `Bonjour ${data.nickname}` : 'Bienvenue !'}>
		{#if !data.nickname}
			<p>Choisis un surnom : c’est lui qui apparaîtra sur le site, jamais ton e-mail.</p>
		{/if}
	</PageHeader>

	<!-- No button: saved on change (leaving the field) or Enter. -->
	<form
		class="nickname"
		method="POST"
		use:enhance={() =>
			({ update }) =>
				update({ reset: false })}
	>
		<label for="nickname">Mon surnom</label>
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
			{form?.error ?? (form?.saved ? 'Enregistré.' : 'Enregistré automatiquement.')}
		</p>
	</form>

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
								Moyenne {formatScore(r.average)} sur 5 · Y retourner : {wouldReturnLabels[
									r.wouldReturn
								]}
							</span>
							{#if r.status === 'open'}<Badge tone="accent">Modifiable</Badge>{/if}
						</Card>
					{/snippet}
				</CardList>
				<ListCount count={data.ratings.length} one="avis" many="avis" />
			</section>

			<section>
				<h2>Mes visites</h2>
				<VisitCards visits={data.visits} />
				<ListCount count={data.visits.length} one="visite" many="visites" />
			</section>
		</div>
	{/if}
</main>

<style>
	/* A short field under the greeting, its label beside it from tablet width. */
	.nickname {
		display: grid;
		gap: var(--space-1) var(--space-3);
		max-width: 28rem;
	}
	.nickname label {
		font-weight: 600;
	}
	/* Avis and visits weigh the same. */
	@media (min-width: 48rem) {
		.columns {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (min-width: 40rem) {
		.nickname {
			grid-template-columns: auto 1fr;
			align-items: center;
		}
		.nickname p {
			grid-column: 2;
		}
	}
</style>
