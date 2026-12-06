<script lang="ts">
	import { enhance } from '$app/forms';
	import ListCount from '#lib/components/ListCount.svelte';
	import VisitCards from '#lib/components/VisitCards.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import { formatDate, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

{#snippet pageActions(bar: boolean)}
	<EditLink
		href="/admin/members/{data.member.id}/edit"
		label={data.member.name}
		text={bar ? 'Modifier' : undefined}
	/>
	{#if data.deletable}
		<DeleteButton action="?/delete" label={data.member.name} text={bar ? 'Supprimer' : undefined} />
	{/if}
{/snippet}

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{data.member.name}</h1>
			<div class="icon-actions wide-only">{@render pageActions(false)}</div>
		</div>
		<p class="hint">{data.member.email}</p>
		<p class="hint">Inscrit le {formatDate(data.member.since)}</p>
	</header>

	{#if form?.promoted}
		<p class={form.notAllowedYet ? 'alert' : 'card'} role="status">
			{form.notAllowedYet
				? 'Passé membre. Ajoute encore son e-mail à MEMBER_EMAILS pour qu’il puisse se connecter.'
				: 'Passé membre. Sa première connexion retrouvera son surnom et ses avis.'}
		</p>
	{/if}

	{#if data.member.guest}
		<section>
			<h2>Passer membre</h2>
			<p class="hint">
				Son compte devient celui d’un membre&nbsp;: même surnom, mêmes avis. Il se connecte ensuite
				avec cet e-mail.
			</p>
			<form method="POST" action="?/promote" class="stack" use:enhance>
				<label>
					E-mail
					<input
						name="email"
						type="email"
						required
						autocomplete="off"
						value={form?.email ?? ''}
						aria-invalid={form?.error ? 'true' : undefined}
						aria-describedby={form?.error ? 'promote-error' : undefined}
					/>
				</label>
				{#if form?.error}<p id="promote-error" class="error">{form.error}</p>{/if}
				<button class="secondary">Passer membre</button>
			</form>
		</section>
	{/if}

	<section>
		<h2>Avis</h2>
		{#if data.ratings.length}
			<ul class="cards">
				{#each data.ratings as r (r.visitId)}
					<li>
						<a class="card" href="/visits/{r.visitId}">
							<strong>{r.restaurant}</strong>
							<span class="hint">{formatDate(r.date)}</span>
							<span>Filets {r.fish} sur 5 · Y retourner : {wouldReturnLabels[r.wouldReturn]}</span>
							{#if r.destiny}<span class="hint">{r.destiny}</span>{/if}
							{#if r.comment}<span class="comment">« {r.comment} »</span>{/if}
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">Pas encore d’avis.</p>
		{/if}
		<ListCount count={data.ratings.length} one="avis" many="avis" />
	</section>

	<section>
		<h2>Visites créées</h2>
		<VisitCards visits={data.visits} />
		<ListCount count={data.visits.length} one="visite" many="visites" />
	</section>
	<ActionBar>{@render pageActions(true)}</ActionBar>
</main>

<style>
	.comment {
		font-style: italic;
	}
</style>
