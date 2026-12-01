<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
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
		members,
		values = {},
		errors = {},
		submitLabel
	}: {
		restaurants: { id: number; name: string }[];
		members: { id: number; nickname: string | null }[];
		values?: Values;
		errors?: Record<string, string>;
		submitLabel: string;
	} = $props();

	const v = (key: string) => (values[key] as string | undefined) ?? '';
	let selectedSauces = $derived((values.sauces as string[] | undefined) ?? []);
	let selectedAttendees = $derived((values.attendees as string[] | undefined) ?? []);
</script>

{#snippet err(key: string)}
	{#if errors[key]}<p class="error">{errors[key]}</p>{/if}
{/snippet}

<form method="POST" class="stack" use:enhance>
	<fieldset>
		<legend>Où et quand</legend>
		<label>
			Restaurant
			<select name="restaurantId" value={v('restaurantId')} required>
				<option value="" disabled>Choisir…</option>
				{#each restaurants as r (r.id)}
					<option value={String(r.id)}>{r.name}</option>
				{/each}
			</select>
			{@render err('restaurantId')}
			<span class="hint">
				Absent de la liste ? <a href="/restaurants/new?next={page.url.pathname}"
					>Ajouter un restaurant</a
				>
			</span>
		</label>
		<label>
			Date
			<input name="date" type="date" value={v('date')} min="2026-01-01" required />
			{@render err('date')}
		</label>
		<label>
			Prix du menu (CHF)
			<input
				name="priceChf"
				type="number"
				min="5"
				max="200"
				step="0.05"
				inputmode="decimal"
				value={v('priceChf')}
			/>
			{@render err('priceChf')}
		</label>
		<fieldset class="group">
			<legend>Présents (optionnel)</legend>
			<span class="hint">Pour savoir combien de critiques attendre.</span>
			<div class="actions">
				{#each members as m (m.id)}
					<label class="inline">
						<input
							type="checkbox"
							name="attendees"
							value={String(m.id)}
							checked={selectedAttendees.includes(String(m.id))}
						/>
						{m.nickname}
					</label>
				{/each}
			</div>
			{@render err('attendees')}
		</fieldset>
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
			{@render err('perchOrigin')}
		</label>
		<label>
			Cuisson
			<select name="cooking" value={v('cooking')}>
				<option value="">Non renseigné</option>
				{#each cookings as c (c)}
					<option value={c}>{cookingLabels[c]}</option>
				{/each}
			</select>
			{@render err('cooking')}
		</label>
		<fieldset class="group">
			<legend>Sauces</legend>
			{#each sauces as s (s)}
				<label class="inline">
					<input type="checkbox" name="sauces" value={s} checked={selectedSauces.includes(s)} />
					{sauceLabels[s]}
				</label>
			{/each}
			{@render err('sauces')}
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
			{@render err('otherSides')}
		</label>
		<label>
			Entrée
			<select name="starter" value={v('starter')}>
				<option value="">Non renseigné</option>
				{#each starters as s (s)}
					<option value={s}>{starterLabels[s]}</option>
				{/each}
			</select>
			{@render err('starter')}
		</label>
		<TextArea
			name="preparationNotes"
			label="Précisions"
			hint="Pour tout « autre » ci-dessus."
			value={v('preparationNotes')}
			maxlength={500}
			error={errors.preparationNotes}
		/>
	</fieldset>

	<button>{submitLabel}</button>
</form>
