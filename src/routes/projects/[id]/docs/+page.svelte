<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatWhen } from '$lib/format';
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
			<p class="actions"><button type="submit">创建</button></p>
		</form>
	</CreatePanel>
	{#if data.documents.length}
		<div class="ledger">
			{#each data.documents as doc (doc.id)}
				<a href="/projects/{data.project.id}/docs/{doc.id}">
					<strong>{doc.title}</strong>
					<span class="muted">{formatWhen(doc.updatedAt)}</span>
				</a>
			{/each}
		</div>
	{:else}
		<div class="empty">
			<strong>这个项目还没有文档</strong>
			把背景、约定和决议写在这里。
		</div>
	{/if}
</AppShell>
