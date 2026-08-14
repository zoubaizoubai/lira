<script lang="ts">
	import { enhance } from '$app/forms';
	import AppShell from '$lib/ui/AppShell.svelte';

	let { data, form } = $props();
</script>

<svelte:head><title>{data.document.title} · {data.project.name}</title></svelte:head>

<AppShell user={data.user} projectId={data.project.id} projectName={data.project.name} active="docs">
	<p><a href="/projects/{data.project.id}/docs">← 文档</a></p>
	{#if form?.error}<p class="err">{form.error}</p>{/if}
	<form method="POST" action="?/save" use:enhance class="card grid">
		<label>标题 <input name="title" value={data.document.title} required /></label>
		<label>正文 <textarea name="content" rows="20">{data.document.content ?? ''}</textarea></label>
		<p><button type="submit">保存</button></p>
	</form>
</AppShell>
