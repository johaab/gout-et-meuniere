<script lang="ts">
	import { enhance } from '$app/forms';
	import ListCount from '#lib/components/ListCount.svelte';
	import VisitCards from '#lib/components/VisitCards.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import ConfirmIconButton from '#lib/components/ConfirmIconButton.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { accessLabels, formatDate, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let promoteDialog = $state<HTMLDialogElement>();
</script>

{#snippet pageActions(bar: boolean)}
	{#if data.member.guest}
		<IconButton
			icon="user-plus"
			label="Ajouter comme membre"
			text={bar ? 'Ajouter comme membre' : undefined}
			onclick={() => promoteDialog?.showModal()}
		/>
	{/if}
	{#if data.member.deactivatable && !data.member.deactivated}
		<ConfirmIconButton
			icon="user-x"
			text={bar ? 'Désactiver' : undefined}
			action="?/deactivate"
			label="Désactiver {data.member.nickname}"
			question="Désactiver {data.member.nickname} ?"
			detail="Ses avis restent et comptent toujours, mais son accès au site est coupé."
			confirmLabel="Désactiver"
			danger
		/>
	{:else if data.member.deactivated}
		<ConfirmIconButton
			icon="user-check"
			text={bar ? 'Réactiver' : undefined}
			action="?/reactivate"
			label="Réactiver {data.member.nickname}"
			question="Réactiver {data.member.nickname} ?"
			detail="Son accès au site revient, une fois son e-mail dans MEMBER_EMAILS."
			confirmLabel="Réactiver"
		/>
	{/if}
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
	<PageHeader title={data.member.name}>
		{#snippet actions()}{@render pageActions(false)}{/snippet}
		<p class="hint">{data.member.email}</p>
		<p class="hint">Inscrit le {formatDate(data.member.since)}</p>
		{#if data.member.deactivated}<Badge>Désactivé</Badge>{/if}
	</PageHeader>

	{#if form?.promoted}
		<Card as="p" role="status">
			Ajouté comme membre.
			{form.notAllowedYet ? '' : 'Sa première connexion retrouvera son surnom et ses avis.'}
		</Card>
	{/if}

	{#if data.member.access}
		<Card class="todo">
			<strong>
				<span class="dot" aria-hidden="true"></span>{accessLabels[data.member.access]}
			</strong>
			<p>
				{#if data.member.access === 'add'}
					Son e-mail n’est pas encore dans MEMBER_EMAILS, donc pas de connexion possible. Ajoute {data
						.member.email} à ce secret GitHub, puis relance les GitHub Actions.
				{:else}
					Le site refuse déjà son accès, mais Cloudflare lui envoie encore des codes de connexion.
					Retire {data.member.email} du secret GitHub MEMBER_EMAILS, puis relance les GitHub Actions.
				{/if}
			</p>
		</Card>
	{/if}

	<section>
		<h2>Avis</h2>
		<CardList items={data.ratings} key={(r) => r.visitId} empty="Pas encore d’avis.">
			{#snippet card(r)}
				<Card href="/visits/{r.visitId}">
					<strong>{r.restaurant}</strong>
					<span class="hint">{formatDate(r.date)}</span>
					<span>Filets {r.fish} sur 5 · Y retourner : {wouldReturnLabels[r.wouldReturn]}</span>
					{#if r.destiny}<span class="hint">{r.destiny}</span>{/if}
					{#if r.comment}<span class="comment">« {r.comment} »</span>{/if}
				</Card>
			{/snippet}
		</CardList>
		<ListCount count={data.ratings.length} one="avis" many="avis" />
	</section>

	<!-- Guests can't create visits. -->
	{#if !data.member.guest}
		<section>
			<h2>Visites créées</h2>
			<VisitCards visits={data.visits} />
			<ListCount count={data.visits.length} one="visite" many="visites" />
		</section>
	{/if}
	{#if data.member.guest}
		<!-- Stays open on an error, closes once promoted. -->
		<dialog bind:this={promoteDialog} aria-labelledby="promote-title">
			<form
				method="POST"
				action="?/promote"
				class="stack"
				use:enhance={() =>
					async ({ result, update }) => {
						await update({ reset: false });
						if (result.type === 'success') promoteDialog?.close();
					}}
			>
				<p id="promote-title">
					<strong>Ajouter {data.member.nickname} comme membre&nbsp;?</strong>
				</p>
				<p class="hint">Même surnom, mêmes avis. Il se connectera avec cet e-mail.</p>
				<Field label="E-mail" error={form?.error}>
					{#snippet children(a)}
						<input
							name="email"
							type="email"
							required
							autocomplete="off"
							value={form?.email ?? ''}
							{...a}
						/>
					{/snippet}
				</Field>
				<div class="actions">
					<Button>Ajouter</Button>
					<Button variant="secondary" type="button" onclick={() => promoteDialog?.close()}>
						Annuler
					</Button>
				</div>
			</form>
		</dialog>
	{/if}
	<ActionBar>{@render pageActions(true)}</ActionBar>
</main>

<style>
	.comment {
		font-style: italic;
	}
	main > :global(.todo) {
		border-color: var(--accent);
	}
	main :global(.todo p) {
		margin: 0;
	}
	.dot {
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		margin-right: var(--space-2);
		border-radius: 50%;
		background: var(--accent);
		vertical-align: middle;
	}
</style>
