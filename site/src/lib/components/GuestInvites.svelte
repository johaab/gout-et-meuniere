<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmIconButton from './ConfirmIconButton.svelte';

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
	let linkInput = $state<HTMLInputElement>();

	// Phones: the share sheet (WhatsApp, Signal…). Elsewhere: copy to the clipboard.
	async function send(url: string, nickname: string) {
		if (navigator.share) {
			await navigator
				.share({ title: `Ton avis sur Goût&Meunière, ${nickname}`, url })
				.catch(() => {});
		} else {
			try {
				await navigator.clipboard.writeText(url);
				copied = true;
			} catch {
				linkInput?.select(); // clipboard refused: select it for a manual copy
			}
		}
	}
</script>

<section>
	<h2>Invités</h2>

	{#if link && linkFor}
		<div class="card link" role="status">
			<strong>Lien pour {linkFor.nickname}</strong>
			<input
				bind:this={linkInput}
				readonly
				value={link.url}
				aria-label="Lien d’invitation"
				onfocus={(e) => e.currentTarget.select()}
			/>
			<button type="button" onclick={() => send(link.url, linkFor.nickname)}>
				{copied ? 'Lien copié' : 'Envoyer le lien'}
			</button>
			<p class="hint">Affiché une seule fois. Besoin plus tard&nbsp;? Crée un nouveau lien.</p>
		</div>
	{/if}

	{#if invited.length}
		<ul class="cards">
			{#each invited as g (g.id)}
				<li class="card guest">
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
						<button class="secondary">Nouveau lien</button>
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
				</li>
			{/each}
		</ul>
	{/if}

	<form
		class="stack"
		method="POST"
		action="?/invite"
		use:enhance={() => {
			copied = false;
			return ({ update }) => update();
		}}
	>
		<label>
			Surnom de l’invité
			<input
				name="nickname"
				list="past-guests"
				required
				minlength="2"
				maxlength="30"
				autocomplete="off"
				aria-invalid={error ? 'true' : undefined}
				aria-describedby="guest-error"
			/>
		</label>
		<datalist id="past-guests">
			{#each known as nickname (nickname)}<option value={nickname}></option>{/each}
		</datalist>
		{#if error}<p id="guest-error" class="error">{error}</p>{/if}
		<button class="secondary">Inviter</button>
	</form>
</section>

<style>
	.link {
		border-color: var(--accent);
	}
	ul {
		grid-template-columns: 1fr; /* one guest per row, full width */
	}
	.guest {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}
	.guest > span {
		flex: 1;
		display: grid;
	}
	button {
		justify-self: start;
		white-space: nowrap;
	}
</style>
