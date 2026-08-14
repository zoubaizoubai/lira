<script lang="ts">
	import { enhance } from '$app/forms';
	import AppShell from '$lib/ui/AppShell.svelte';
	import Prose from '$lib/ui/Prose.svelte';

	let { data, form } = $props();
	let editing = $state(false);
</script>

<svelte:head><title>{data.document.title} · {data.project.name}</title></svelte:head>

<AppShell user={data.user} projectId={data.project.id} projectName={data.project.name} active="docs">
	<p><a href="/projects/{data.project.id}/docs">文档</a></p>
	{#if form?.error}<p class="err">{form.error}</p>{/if}
	{#if editing}
		<form
			method="POST"
			action="?/save"
			use:enhance={() => {
				return async ({ result, update }) => {
					await update();
					if (result.type === 'success') editing = false;
				};
			}}
			class="sheet grid readable"
		>
			<label>标题 <input class="title-input" name="title" value={data.document.title} required /></label>
			<label>正文 <textarea name="content" rows="20">{data.document.content ?? ''}</textarea></label>
			<p class="actions">
				<button type="submit">保存</button>
				<button type="button" class="ghost" onclick={() => (editing = false)}>取消</button>
			</p>
		</form>
	{:else}
		<article class="sheet readable">
			<h1>{data.document.title}</h1>
			<Prose source={data.document.content} />
			<p class="actions"><button type="button" class="ghost" onclick={() => (editing = true)}>编辑</button></p>
		</article>
	{/if}
</AppShell>
