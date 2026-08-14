<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import AppShell from '$lib/ui/AppShell.svelte';
	import CreatePanel from '$lib/ui/CreatePanel.svelte';
	import { priorityLabel, priorityTone, stateTone } from '$lib/catalog';

	let { data, form } = $props();

	function hrefFor(view: string) {
		const next = new URL(page.url);
		next.searchParams.set('view', view);
		return next.pathname + next.search;
	}

	function onDrop(stateId: string, event: DragEvent) {
		const issueId = event.dataTransfer?.getData('text/plain');
		if (!issueId) return;
		const formEl = document.getElementById(`move-${issueId}`) as HTMLFormElement | null;
		const stateInput = formEl?.elements.namedItem('stateId') as HTMLInputElement | null;
		if (formEl && stateInput) {
			stateInput.value = stateId;
			formEl.requestSubmit();
		}
	}
</script>

<svelte:head><title>{data.pool.title} · {data.project.name}</title></svelte:head>

<AppShell
	user={data.user}
	projectId={data.project.id}
	projectName={data.project.name}
	active={data.pool.path}
>
	<div class="page-head">
		<h1>{data.pool.title}</h1>
		<nav class="tabs" aria-label="视图">
			<a class:active={data.view === 'board'} href={hrefFor('board')}>看板</a>
			<a class:active={data.view === 'list'} href={hrefFor('list')}>列表</a>
		</nav>
	</div>
	<CreatePanel label={data.pool.createLabel} error={form?.error}>
		<form method="POST" action="?/create" use:enhance>
			<div class="row">
				<label>标题 <input name="title" required /></label>
				<label
					>指派
					<select name="assigneeId">
						<option value="">未指派</option>
						{#each data.members as member (member.id)}
							<option value={member.id}>{member.name}</option>
						{/each}
					</select>
				</label>
				<label
					>优先级
					<select name="priority">
						<option value="0">无</option>
						<option value="1">紧急</option>
						<option value="2">高</option>
						<option value="3">中</option>
						<option value="4">低</option>
					</select>
				</label>
			</div>
			<label>描述 <textarea name="description" rows="4"></textarea></label>
			<p class="actions"><button type="submit">{data.pool.createLabel}</button></p>
		</form>
	</CreatePanel>

	<form class="toolbar" method="GET">
		<input type="hidden" name="view" value={data.view} />
		<div class="row">
			<label>关键词 <input name="q" value={data.filters.q} /></label>
			<label
				>指派
				<select name="assignee">
					<option value="">全部</option>
					{#each data.members as member (member.id)}
						<option value={member.id} selected={member.id === data.filters.assigneeId}>{member.name}</option>
					{/each}
				</select>
			</label>
			<label
				>状态
				<select name="state">
					<option value="">全部</option>
					{#each data.states as state (state.id)}
						<option value={state.id} selected={state.id === data.filters.stateId}>{state.name}</option>
					{/each}
				</select>
			</label>
			<label
				>优先级
				<select name="priority">
					<option value="">全部</option>
					<option value="0" selected={data.filters.priority === '0'}>无</option>
					<option value="1" selected={data.filters.priority === '1'}>紧急</option>
					<option value="2" selected={data.filters.priority === '2'}>高</option>
					<option value="3" selected={data.filters.priority === '3'}>中</option>
					<option value="4" selected={data.filters.priority === '4'}>低</option>
				</select>
			</label>
		</div>
		<p class="actions"><button type="submit">筛选</button></p>
	</form>

	{#if data.view === 'list'}
		<table>
			<thead>
				<tr><th>编号</th><th>标题</th><th>状态</th><th>指派</th><th>优先级</th></tr>
			</thead>
			<tbody>
				{#each data.issues as issue (issue.id)}
					<tr>
						<td class="mono">{issue.identifier}</td>
						<td><a href="/projects/{data.project.id}/issues/{issue.id}">{issue.title}</a></td>
						<td><span class="tag tag-{stateTone(issue.state.type)}">{issue.state.name}</span></td>
						<td>{issue.assignee?.name ?? '—'}</td>
						<td>
							{#if issue.priority}
								<span class="tag tag-{priorityTone(issue.priority)}">{priorityLabel(issue.priority)}</span>
							{:else}
								<span class="muted">—</span>
							{/if}
						</td>
					</tr>
				{:else}
					<tr><td colspan="5">
						<div class="empty">
							<strong>这个池还是空的</strong>
							用上面的按钮记第一条{data.pool.title}。
						</div>
					</td></tr>
				{/each}
			</tbody>
		</table>
	{:else if data.issues.length === 0}
		<div class="empty">
			<strong>这个池还是空的</strong>
			用上面的按钮记第一条{data.pool.title}。
		</div>
	{:else}
		<div class="board">
			{#each data.columns as column (column.id)}
				<div
					class="col"
					role="region"
					ondragover={(e) => e.preventDefault()}
					ondrop={(e) => onDrop(column.id, e)}
				>
					<h3>{column.name}</h3>
					{#each data.issues.filter((issue) => issue.state.id === column.id) as issue (issue.id)}
						<a
							class="ticket"
							href="/projects/{data.project.id}/issues/{issue.id}"
							draggable="true"
							ondragstart={(e) => e.dataTransfer?.setData('text/plain', issue.id)}
						>
							<div class="mono muted">{issue.identifier}</div>
							<div>{issue.title}</div>
							<div class="muted">{issue.assignee?.name ?? '未指派'}</div>
							{#if issue.priority}
								<span class="tag tag-{priorityTone(issue.priority)}">{priorityLabel(issue.priority)}</span>
							{/if}
						</a>
						<form id="move-{issue.id}" method="POST" action="?/move" use:enhance>
							<input type="hidden" name="issueId" value={issue.id} />
							<input type="hidden" name="stateId" value={issue.state.id} />
						</form>
					{/each}
				</div>
			{/each}
		</div>
	{/if}
</AppShell>
