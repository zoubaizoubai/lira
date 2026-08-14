<script lang="ts">
	import { enhance } from '$app/forms';
	import { POOLS } from '$lib/catalog';
	import AppShell from '$lib/ui/AppShell.svelte';

	let { data, form } = $props();
	const issue = $derived(data.issue);
	const active = $derived(data.pool ? POOLS[data.pool].path : 'home');
</script>

<svelte:head><title>{issue.identifier} · {data.project.name}</title></svelte:head>

<AppShell user={data.user} projectId={data.project.id} projectName={data.project.name} {active}>
	<p class="muted">{issue.identifier}</p>
	{#if form?.error}<p class="err">{form.error}</p>{/if}

	<form method="POST" action="?/save" use:enhance class="card grid">
		<label>标题 <input name="title" value={issue.title} required /></label>
		<div class="row">
			<label
				>状态
				<select name="stateId">
					{#each data.states as state}
						<option value={state.id} selected={state.id === issue.state.id}>{state.name}</option>
					{/each}
				</select>
			</label>
			<label
				>指派
				<select name="assigneeId">
					<option value="">未指派</option>
					{#each data.members as member}
						<option value={member.id} selected={member.id === issue.assignee?.id}>{member.name}</option>
					{/each}
				</select>
			</label>
			<label
				>优先级
				<select name="priority">
					<option value="0" selected={issue.priority === 0}>无</option>
					<option value="1" selected={issue.priority === 1}>紧急</option>
					<option value="2" selected={issue.priority === 2}>高</option>
					<option value="3" selected={issue.priority === 3}>中</option>
					<option value="4" selected={issue.priority === 4}>低</option>
				</select>
			</label>
		</div>
		<label>描述 <textarea name="description" rows="10">{issue.description ?? ''}</textarea></label>
		<p><button type="submit">保存</button></p>
	</form>

	<section class="card" style="margin-top:1rem">
		<h2>类型</h2>
		<form method="POST" action="?/type" use:enhance class="row">
			<select name="pool">
				{#each Object.values(POOLS) as pool}
					<option value={pool.id} selected={pool.id === data.pool}>{pool.title}</option>
				{/each}
			</select>
			<button type="submit">更改类型</button>
		</form>
	</section>

	<section class="card" style="margin-top:1rem">
		<h2>{data.relatedHeading}</h2>
		{#each data.relations as rel}
			<div class="row">
				<a href="/projects/{data.project.id}/issues/{rel.issue.id}">
					{rel.issue.identifier} {rel.issue.title}
				</a>
				<span class="muted">{rel.type}</span>
				<form method="POST" action="?/unrelate" use:enhance>
					<input type="hidden" name="relationId" value={rel.id} />
					<button class="ghost" type="submit">取消</button>
				</form>
			</div>
		{:else}
			<p class="muted">还没有关联。</p>
		{/each}
		<form method="POST" action="?/relate" use:enhance class="row" style="margin-top:0.75rem">
			<label>编号 <input name="identifier" placeholder="ENG-12" /></label>
			<label
				>关系
				<select name="type">
					<option value="related">相关</option>
					<option value="blocks">阻塞</option>
				</select>
			</label>
			<button type="submit">添加关联</button>
		</form>
	</section>

	<section class="card" style="margin-top:1rem">
		<h2>评论</h2>
		{#each data.comments as comment}
			<article>
				<p class="muted">{comment.user?.name ?? '未知'} · {comment.createdAt}</p>
				<div class="prose">{comment.body}</div>
			</article>
		{:else}
			<p class="muted">还没有评论。</p>
		{/each}
		<form method="POST" action="?/comment" use:enhance>
			<label>新评论 <textarea name="body" rows="3" required></textarea></label>
			<p><button type="submit">发表</button></p>
		</form>
	</section>
</AppShell>
