<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link
		rel="stylesheet"
		href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
	/>
</svelte:head>

{@render children()}
