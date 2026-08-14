<script lang="ts">
	import { goto } from '$app/navigation';
	import { enhance } from '$app/forms';
	import AppShell from '$lib/ui/AppShell.svelte';
	import CreatePanel from '$lib/ui/CreatePanel.svelte';

	let { data, form } = $props();
</script>

<svelte:head><title>项目 · Lira</title></svelte:head>

<AppShell user={data.user} active="projects">
	<div class="page-head">
		<div>
			<h1>项目</h1>
			{#if data.team}
				<p class="lede muted">Team {data.team.name}</p>
			{/if}
		</div>
	</div>
	{#if 'rateLimited' in data && data.rateLimited}
		<p class="err">Linear 请求过于频繁，请稍后再试。</p>
	{/if}
	<CreatePanel label="新建项目" error={form?.error}>
		<form
			method="POST"
			action="?/create"
			use:enhance={() =>
				async ({ result }) => {
					if (result.type === 'success' && result.data && 'id' in result.data) {
						await goto(`/projects/${result.data.id}`);
					}
				}}
		>
			<div class="row">
				<label>名称 <input name="name" required /></label>
				<label>说明 <input name="description" /></label>
			</div>
			<p class="actions"><button type="submit">创建</button></p>
		</form>
	</CreatePanel>
	{#if data.projects.length}
		<div class="ledger">
			{#each data.projects as project (project.id)}
				<a href="/projects/{project.id}">
					<strong>{project.name}</strong>
					{#if project.description}<span class="muted">{project.description}</span>{/if}
				</a>
			{/each}
		</div>
	{:else if !('rateLimited' in data && data.rateLimited)}
		<div class="empty">
			<strong>还没有项目</strong>
			建一个项目，开始记需求、任务和缺陷。
		</div>
	{/if}
</AppShell>
