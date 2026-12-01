<script lang="ts">
	import { enhance } from '$app/forms';
	import ActionBar from './ActionBar.svelte';
	import { page } from '$app/state';
	import ChoiceGroup from './ChoiceGroup.svelte';
	import { dipSauces, fishSauces, preparations, sides, starters } from '#lib/enums.js';
	import {
		countryName,
		formatDayInput,
		dipSauceLabels,
		fishSauceLabels,
		perchOrigins,
		preparationLabels,
		sideLabels,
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
	const formId = $props.id();

	const v = (key: string) => (values[key] as string | undefined) ?? '';
	const list = (key: string) => (values[key] as string[] | undefined) ?? [];
	// aria attributes linking a field to its error message
	const invalid = (key: string) => ({
		'aria-invalid': errors[key] ? ('true' as const) : undefined,
		'aria-describedby': errors[key] ? `${formId}-${key}` : undefined
	});
	const other = (key: string) => ({ name: key, value: v(key), error: errors[key] });
</script>

{#snippet err(key: string)}
	{#if errors[key]}<span id="{formId}-{key}" class="error">{errors[key]}</span>{/if}
{/snippet}

<form id={formId} method="POST" class="stack" use:enhance>
	<fieldset>
		<legend>Où et quand</legend>
		<label>
			Restaurant
			<select name="restaurantId" value={v('restaurantId')} required {...invalid('restaurantId')}>
				<option value="" disabled>Choisir…</option>
				{#each restaurants as r (r.id)}
					<option value={String(r.id)}>{r.name}</option>
				{/each}
			</select>
			{@render err('restaurantId')}
			<span class="hint">
				Absent de la liste ? <a href="/restaurants/new?next={page.url.pathname}"
					>Ajouter un restaurant</a
				>
			</span>
		</label>
		<label>
			Date
			<input
				name="date"
				{...invalid('date')}
				value={v('date')}
				inputmode="numeric"
				placeholder="JJ MM AAAA"
				autocomplete="off"
				required
				onchange={(e) => (e.currentTarget.value = formatDayInput(e.currentTarget.value))}
				onkeydown={(e) => {
					// Enter formats the date instead of submitting the whole form.
					if (e.key === 'Enter') {
						e.preventDefault();
						e.currentTarget.value = formatDayInput(e.currentTarget.value);
					}
				}}
			/>
			{@render err('date')}
		</label>
		<label>
			Prix du menu (CHF)
			<input
				name="priceChf"
				{...invalid('priceChf')}
				type="number"
				min="5"
				max="200"
				step="0.05"
				inputmode="decimal"
				value={v('priceChf')}
			/>
			{@render err('priceChf')}
		</label>
		<ChoiceGroup
			type="checkbox"
			name="attendees"
			legend="Participants (optionnel)"
			hint="Pour savoir combien d’avis attendre."
			options={members.map((m) => String(m.id))}
			labels={Object.fromEntries(members.map((m) => [String(m.id), m.nickname ?? '']))}
			selected={list('attendees')}
			error={errors.attendees}
		/>
	</fieldset>

	<fieldset>
		<legend>Le plat</legend>
		<label>
			Origine des perches
			<select name="perchOrigin" value={v('perchOrigin')} {...invalid('perchOrigin')}>
				<option value="">On ne sait pas</option>
				{#each perchOrigins as code (code)}
					<option value={code}>{countryName(code)}</option>
				{/each}
			</select>
			{@render err('perchOrigin')}
		</label>
		<ChoiceGroup
			type="radio"
			name="preparation"
			legend="Préparation"
			options={preparations}
			labels={preparationLabels}
			selected={v('preparation')}
			error={errors.preparation}
			other={other('preparationOther')}
		/>
		<ChoiceGroup
			type="radio"
			name="fishSauce"
			legend="Sauce sur les filets"
			options={fishSauces}
			labels={fishSauceLabels}
			selected={v('fishSauce')}
			error={errors.fishSauce}
			other={other('fishSauceOther')}
		/>
		<ChoiceGroup
			type="checkbox"
			name="dipSauces"
			legend="Sauces servies à part"
			hint="Pour y tremper les filets ou les frites."
			options={dipSauces}
			labels={dipSauceLabels}
			selected={list('dipSauces')}
			error={errors.dipSauces}
			other={other('dipSaucesOther')}
		/>
	</fieldset>

	<fieldset>
		<legend>Autour du plat</legend>
		<ChoiceGroup
			type="checkbox"
			name="sides"
			legend="Accompagnements dans l’assiette"
			hint="Une salade servie avant le plat va dans « Entrée »."
			options={sides}
			labels={sideLabels}
			selected={list('sides')}
			error={errors.sides}
			other={other('sidesOther')}
		/>
		<ChoiceGroup
			type="radio"
			name="starter"
			legend="Entrée servie avant le plat"
			options={starters}
			labels={starterLabels}
			selected={v('starter')}
			error={errors.starter}
			other={other('starterOther')}
		/>
	</fieldset>

	<button class="wide-only">{submitLabel}</button>
</form>

<ActionBar><button form={formId}>{submitLabel}</button></ActionBar>
