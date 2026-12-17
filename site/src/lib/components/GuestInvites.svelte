<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmIconButton from './ConfirmIconButton.svelte';
	import Icon from './Icon.svelte';
	import Button from './ui/Button.svelte';
	import Card from './ui/Card.svelte';
	import CardList from './ui/CardList.svelte';
	import Field from './ui/Field.svelte';

	// The visit manager's panel: invite a guest by nickname, then send them their link.
	let {
		invited,
		known,
		link,
		error
	}: {
		invited: { id: number; nickname: string; rated: boolean }[];
		known: string[]; // past guests, suggested while typing
		link?: { guestId: number; url: string }; // shown once, right after creating it
		error?: string;
	} = $props();

	let linkFor = $derived(link && invited.find((g) => g.id === link.guestId));
	let copied = $state(false);
	let urlText = $state<HTMLElement>();

	// One tap copies the link. If the clipboard is refused, the text gets selected for a manual copy.
	async function copy(url: string) {
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
		} catch {
			if (urlText) getSelection()?.selectAllChildren(urlText);
		}
	}
</script>

<section>
	<h2>Invités</h2>

	{#if link && linkFor}
		<Card class="link" role="status">
			<strong>Lien pour {linkFor.nickname}</strong>
			<Button variant="secondary" type="button" class="copy" onclick={() => copy(link.url)}>
				<span class="url" bind:this={urlText}>{link.url}</span>
				<Icon name={copied ? 'check' : 'copy'} />
				<span class="sr-only">{copied ? 'Lien copié' : 'Copier le lien'}</span>
			</Button>
			{#if copied}<p class="hint">Lien copié.</p>{/if}
			<p class="hint">Affiché une seule fois. Besoin plus tard&nbsp;? Crée un nouveau lien.</p>
		</Card>
	{/if}

	<div class="guests">
		<CardList items={invited} key={(g) => g.id}>
			{#snippet card(g)}
				<Card class="guest">
					<span>
						<strong>{g.nickname}</strong>
						<span class="hint">{g.rated ? 'avis donné' : 'en attente'}</span>
					</span>
					<form
						method="POST"
						action="?/invite"
						use:enhance={() => {
							copied = false;
							return ({ update }) => update();
						}}
					>
						<input type="hidden" name="guestId" value={g.id} />
						<Button variant="secondary">Nouveau lien</Button>
					</form>
					{#if !g.rated}
						<ConfirmIconButton
							icon="trash"
							action="?/uninvite"
							fields={{ guestId: g.id }}
							label="Retirer {g.nickname}"
							question="Retirer {g.nickname} de la visite ?"
							detail="Son lien ne marchera plus. Un avis déjà donné reste."
							confirmLabel="Retirer"
							danger
						/>
					{/if}
				</Card>
			{/snippet}
		</CardList>
	</div>

	<form
		class="stack"
		method="POST"
		action="?/invite"
		use:enhance={() => {
			copied = false;
			return ({ update }) => update();
		}}
	>
		<Field label="Surnom de l’invité" {error}>
			{#snippet children(a)}
				<input
					name="nickname"
					list="past-guests"
					required
					minlength="2"
					maxlength="30"
					autocomplete="off"
					{...a}
				/>
			{/snippet}
		</Field>
		<datalist id="past-guests">
			{#each known as nickname (nickname)}<option value={nickname}></option>{/each}
		</datalist>
		<Button variant="secondary">Inviter</Button>
	</form>
</section>

<style>
	:global(.card.link) {
		border-color: var(--accent);
	}
	.guests :global(ul) {
		grid-template-columns: 1fr; /* one guest per row, full width */
	}
	.guests :global(.guest) {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}
	.guests :global(.guest > span) {
		flex: 1;
		display: grid;
	}
	:global(.button.copy) {
		justify-self: stretch;
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-width: 0;
		font-weight: 400;
		text-align: left;
	}
	.url {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.guests :global(.button),
	form > :global(.button) {
		justify-self: start;
		white-space: nowrap;
	}
</style>
