<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '$app/forms';
	import type { Snippet } from 'svelte';
	import ActionBar from './ActionBar.svelte';
	import RatingFields from './RatingFields.svelte';
	import { formatDate } from '../labels.js';

	// The « Mon avis » page, for members and for guests with their personal link.
	let {
		restaurant,
		date,
		guest,
		blocked,
		notice,
		values,
		errors,
		destinyAnswers,
		friesApply,
		submit
	}: {
		restaurant: string;
		date: string;
		guest?: string; // the guest's nickname: they rate under it, it can't be changed
		blocked?: string; // why this person can't rate: replaces the form
		notice?: Snippet; // message above the form
		values?: Record<string, string>;
		errors?: Record<string, string>;
		destinyAnswers: { id: number; label: string }[];
		friesApply: boolean;
		submit?: SubmitFunction;
	} = $props();
</script>

<main class="page">
	<header class="page-header">
		<h1>Mon avis</h1>
		<p class="meta">
			<strong>{restaurant}</strong>
			<span class="sep" aria-hidden="true">·</span>
			<span>{formatDate(date)}</span>
		</p>
		{#if guest}<p class="hint">En tant qu’invité, sous le surnom {guest}</p>{/if}
	</header>

	{#if blocked}
		<p class="alert" role="alert">{blocked}</p>
	{:else}
		{@render notice?.()}
		<form id="rating-form" method="POST" class="stack" use:enhance={submit}>
			<RatingFields {values} {errors} {destinyAnswers} {friesApply} />
			<button class="wide-only">Enregistrer mon avis</button>
		</form>
		<ActionBar><button form="rating-form">Enregistrer mon avis</button></ActionBar>
	{/if}
</main>
