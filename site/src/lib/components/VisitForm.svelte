<script lang="ts">
	import { enhance } from '$app/forms';
	import ActionBar from './ActionBar.svelte';
	import { page } from '$app/state';
	import ChoiceGroup from './ChoiceGroup.svelte';
	import Button from './ui/Button.svelte';
	import Field from './ui/Field.svelte';
	import { dipSauces, fishSauces, preparations, sides, starters } from '#lib/enums.js';
	import {
		countryName,
		formatDayInput,
		dipSauceLabels,
		fishSauceLabels,
		perchOrigins,
		pointsHint,
		preparationLabels,
		sideLabels,
		starterLabels
	} from '#lib/labels.js';
	import { originScore, priceScore } from '#lib/scores.js';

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
	const other = (key: string) => ({ name: key, value: v(key), error: errors[key] });

	// What the price and origin will bring to the score, updated as they are filled in.
	let price = $state(v('priceChf'));
	let origin = $state(v('perchOrigin'));
	let priceHint = $derived(
		pointsHint(
			priceScore(price === '' ? null : Number(price)),
			price !== '',
			'du prix',
			'Prix inconnu'
		)
	);
	let originHint = $derived(
		pointsHint(originScore(origin || null), !!origin, 'de la provenance', 'Provenance inconnue')
	);
</script>

<form id={formId} method="POST" class="stack" use:enhance>
	<fieldset>
		<legend>Où et quand</legend>
		<Field label="Restaurant" error={errors.restaurantId}>
			{#snippet children(a)}
				<select name="restaurantId" value={v('restaurantId')} required {...a}>
					<option value="" disabled>Choisir…</option>
					{#each restaurants as r (r.id)}
						<option value={String(r.id)}>{r.name}</option>
					{/each}
				</select>
			{/snippet}
			{#snippet after()}
				<span class="hint">
					Absent de la liste ? <a href="/restaurants/new?next={page.url.pathname}">
						Ajouter un restaurant
					</a>
				</span>
			{/snippet}
		</Field>
		<Field label="Date" error={errors.date}>
			{#snippet children(a)}
				<input
					name="date"
					{...a}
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
			{/snippet}
		</Field>
		<Field label="Prix du menu (CHF)" error={errors.priceChf}>
			{#snippet children(a)}
				<input
					name="priceChf"
					{...a}
					type="number"
					min="5"
					max="200"
					step="0.05"
					inputmode="decimal"
					value={v('priceChf')}
					oninput={(e) => (price = e.currentTarget.value)}
				/>
			{/snippet}
			{#snippet after()}<span class="hint">{priceHint}</span>{/snippet}
		</Field>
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
		<Field label="Provenance des perches" error={errors.perchOrigin}>
			{#snippet children(a)}
				<select
					name="perchOrigin"
					value={v('perchOrigin')}
					{...a}
					onchange={(e) => (origin = e.currentTarget.value)}
				>
					<option value="">On ne sait pas</option>
					{#each perchOrigins as code (code)}
						<option value={code}>{countryName(code)}</option>
					{/each}
				</select>
			{/snippet}
			{#snippet after()}<span class="hint">{originHint}</span>{/snippet}
		</Field>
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

	<Button class="wide-only">{submitLabel}</Button>
</form>

<ActionBar><Button form={formId}>{submitLabel}</Button></ActionBar>
