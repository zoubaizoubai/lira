<script lang="ts">
	import { enhance } from '$app/forms';
	import AppShell from '$lib/ui/AppShell.svelte';
	import CreatePanel from '$lib/ui/CreatePanel.svelte';

	let { data, form } = $props();
</script>

<svelte:head><title>文档 · {data.project.name}</title></svelte:head>

<AppShell user={data.user} projectId={data.project.id} projectName={data.project.name} active="docs">
	<div class="page-head">
		<h1>文档</h1>
	</div>
	<CreatePanel label="新建文档" error={form?.error}>
		<form method="POST" action="?/create" use:enhance>
			<label>标题 <input name="title" required /></label>
			<label>正文 <textarea name="content" rows="8"></textarea></label>
			<p><button type="submit">创建</button></p>
		</form>
	</CreatePanel>
	<div class="grid">
		{#each data.documents as doc (doc.id)}
			<a class="card" href="/projects/{data.project.id}/docs/{doc.id}">
				<strong>{doc.title}</strong>
				<div class="muted">{doc.updatedAt}</div>
			</a>
		{:else}
			<p class="muted">这个项目还没有文档。</p>
		{/each}
	</div>
</AppShell>
