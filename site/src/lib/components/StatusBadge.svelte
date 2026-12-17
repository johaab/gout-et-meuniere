<script lang="ts">
	import type { VisitStatus } from '#lib/enums.js';
	import { statusLabels } from '#lib/labels.js';
	import Badge from './ui/Badge.svelte';

	let { status }: { status: VisitStatus } = $props();
</script>

<Badge tone={status === 'open' ? 'accent' : 'neutral'}>{statusLabels[status]}</Badge>
