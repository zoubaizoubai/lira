<script lang="ts">
	import Landing from '$lib/ui/Landing.svelte';

	let { data } = $props();
</script>

<Landing error={data.error} configured={data.configured} signedIn={Boolean(data.user)} />
