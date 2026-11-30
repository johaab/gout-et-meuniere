<script lang="ts">
	import { enhance } from '$app/forms';
	import TextArea from '#lib/components/TextArea.svelte';
	import { cookings, sauces, starters } from '#lib/enums.js';
	import {
		cookingLabels,
		countryName,
		perchOrigins,
		sauceLabels,
		starterLabels
	} from '#lib/labels.js';

	type Values = Record<string, string | string[] | undefined>;
	let {
		restaurants,
		values = {},
		errors = {},
		submitLabel
	}: {
		restaurants: { id: number; name: string }[];
		values?: Values;
		errors?: Record<string, string>;
		submitLabel: string;
	} = $props();

	const v = (key: string) => (values[key] as string | undefined) ?? '';
	let restaurantId = $derived(v('restaurantId'));
	let selectedSauces = $derived((values.sauces as string[] | undefined) ?? []);
</script>

{#snippet err(key: string)}
	{#if errors[key]}<p class="error">{errors[key]}</p>{/if}
{/snippet}

<form method="POST" class="stack" use:enhance>
	<fieldset>
		<legend>Où et quand</legend>
		<label>
			Restaurant
			<select name="restaurantId" bind:value={restaurantId} required>
				<option value="" disabled>Choisir…</option>
				{#each restaurants as r (r.id)}
					<option value={String(r.id)}>{r.name}</option>
				{/each}
				<option value="new">➕ Nouveau restaurant…</option>
			</select>
			{@render err('restaurantId')}
		</label>
		{#if restaurantId === 'new'}
			<label>
				Nom du restaurant
				<input name="newRestaurantName" value={v('newRestaurantName')} maxlength="100" required />
				{@render err('newRestaurantName')}
			</label>
			<label>
				Adresse
				<input name="newRestaurantAddress" value={v('newRestaurantAddress')} maxlength="200" />
			</label>
			<label>
				Site web
				<input name="newRestaurantWebsite" type="url" value={v('newRestaurantWebsite')} />
				{@render err('newRestaurantWebsite')}
			</label>
		{/if}
		<label>
			Date
			<input name="date" type="date" value={v('date')} required />
			{@render err('date')}
		</label>
		<label>
			Prix du menu (CHF)
			<input name="priceChf" type="number" min="0" max="500" step="0.5" value={v('priceChf')} />
			{@render err('priceChf')}
		</label>
	</fieldset>

	<fieldset>
		<legend>Le plat</legend>
		<label>
			Origine des perches
			<select name="perchOrigin" value={v('perchOrigin')}>
				<option value="">On ne sait pas</option>
				{#each perchOrigins as code (code)}
					<option value={code}>{countryName(code)}</option>
				{/each}
			</select>
		</label>
		<label>
			Cuisson
			<select name="cooking" value={v('cooking')}>
				<option value="">Non renseigné</option>
				{#each cookings as c (c)}
					<option value={c}>{cookingLabels[c]}</option>
				{/each}
			</select>
		</label>
		<fieldset class="group">
			<legend>Sauces</legend>
			{#each sauces as s (s)}
				<label class="inline">
					<input type="checkbox" name="sauces" value={s} checked={selectedSauces.includes(s)} />
					{sauceLabels[s]}
				</label>
			{/each}
		</fieldset>
		<fieldset class="group">
			<legend>Servi avec des frites ?</legend>
			<div class="actions">
				<label class="inline"
					><input type="radio" name="hasFries" value="yes" checked={v('hasFries') === 'yes'} /> Oui</label
				>
				<label class="inline"
					><input type="radio" name="hasFries" value="no" checked={v('hasFries') === 'no'} /> Non</label
				>
				<label class="inline"
					><input type="radio" name="hasFries" value="" checked={!v('hasFries')} /> On ne sait pas encore</label
				>
			</div>
		</fieldset>
		<label>
			Autres accompagnements
			<input
				name="otherSides"
				value={v('otherSides')}
				maxlength="200"
				placeholder="salade, légumes…"
			/>
		</label>
		<label>
			Entrée
			<select name="starter" value={v('starter')}>
				<option value="">Non renseigné</option>
				{#each starters as s (s)}
					<option value={s}>{starterLabels[s]}</option>
				{/each}
			</select>
		</label>
		<TextArea
			name="preparationNotes"
			label="Précisions"
			hint="Pour tout « autre » ci-dessus."
			value={v('preparationNotes')}
			maxlength={500}
		/>
	</fieldset>

	<button>{submitLabel}</button>
</form>
