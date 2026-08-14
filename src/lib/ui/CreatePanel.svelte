<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		label,
		error,
		children
	}: {
		label: string;
		error?: string;
		children: Snippet;
	} = $props();

	let opened = $state(false);
	const open = $derived(opened || Boolean(error));
</script>

{#if open}
	<section class="sheet create-panel">
		<h2>{label}</h2>
		{#if error}<p class="err">{error}</p>{/if}
		{@render children()}
		{#if !error}
			<p class="actions">
				<button type="button" class="ghost" onclick={() => (opened = false)}>取消</button>
			</p>
		{/if}
	</section>
{:else}
	<p><button type="button" onclick={() => (opened = true)}>{label}</button></p>
{/if}
