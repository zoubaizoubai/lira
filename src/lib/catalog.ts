export type Pool = 'requirement' | 'task' | 'bug';

export type StateType =
	| 'triage'
	| 'backlog'
	| 'unstarted'
	| 'started'
	| 'completed'
	| 'canceled'
	| 'duplicate';

export const TYPE_GROUP_NAME = 'Type';

export type PoolDefinition = {
	id: Pool;
	labelName: string;
	path: string;
	title: string;
	createLabel: string;
	visibleStateTypes: readonly StateType[];
	relatedHeading: string;
	relatedPool: Pool | null;
};

export const POOLS: Record<Pool, PoolDefinition> = {
	requirement: {
		id: 'requirement',
		labelName: '需求',
		path: 'requirements',
		title: '需求',
		createLabel: '新建需求',
		visibleStateTypes: ['unstarted', 'started', 'completed'],
		relatedHeading: '相关任务',
		relatedPool: 'task'
	},
	task: {
		id: 'task',
		labelName: '任务',
		path: 'tasks',
		title: '任务',
		createLabel: '新建任务',
		visibleStateTypes: ['backlog', 'unstarted', 'started', 'completed'],
		relatedHeading: '来自需求',
		relatedPool: 'requirement'
	},
	bug: {
		id: 'bug',
		labelName: '缺陷',
		path: 'bugs',
		title: '缺陷',
		createLabel: '新建缺陷',
		visibleStateTypes: ['unstarted', 'started', 'completed', 'canceled'],
		relatedHeading: '关联',
		relatedPool: null
	}
};

export const POOL_PATHS = Object.values(POOLS).map((pool) => pool.path);

export function poolFromPath(path: string): Pool | null {
	const found = Object.values(POOLS).find((pool) => pool.path === path);
	return found?.id ?? null;
}

export type WorkflowState = {
	id: string;
	name: string;
	type: string;
	position: number;
};

export function visibleStates(pool: Pool, states: WorkflowState[]): WorkflowState[] {
	const allowed = new Set(POOLS[pool].visibleStateTypes);
	return states
		.filter((state) => allowed.has(state.type as StateType))
		.sort((a, b) => a.position - b.position);
}

export function defaultStateId(pool: Pool, states: WorkflowState[]): string | undefined {
	return visibleStates(pool, states)[0]?.id;
}

export const PRIORITY_LABELS = ['无', '紧急', '高', '中', '低'] as const;

export function priorityLabel(priority: number): string {
	return PRIORITY_LABELS[priority] ?? '无';
}

export type Tone = 'red' | 'yellow' | 'blue' | 'green' | 'mute';

export function priorityTone(priority: number): Tone {
	if (priority === 1) return 'red';
	if (priority === 2) return 'yellow';
	if (priority === 3) return 'blue';
	if (priority === 4) return 'green';
	return 'mute';
}

export function stateTone(type: string): Tone {
	if (type === 'started') return 'blue';
	if (type === 'completed') return 'green';
	if (type === 'canceled' || type === 'duplicate') return 'red';
	if (type === 'backlog') return 'yellow';
	return 'mute';
}

export type IssueCreateFields = {
	title: string;
	description?: string;
	assigneeId?: string | null;
	priority?: number;
	stateId?: string;
};

export function buildIssueCreateInput(
	fields: IssueCreateFields,
	opts: { teamId: string; projectId: string; typeLabelId: string; stateId?: string }
) {
	return {
		title: fields.title.trim(),
		description: fields.description?.trim() || undefined,
		teamId: opts.teamId,
		projectId: opts.projectId,
		labelIds: [opts.typeLabelId],
		assigneeId: fields.assigneeId || undefined,
		priority: fields.priority ?? 0,
		stateId: fields.stateId ?? opts.stateId
	};
}

export function exclusiveTypeLabelIds(
	currentLabelIds: string[],
	typeLabelIds: Iterable<string>,
	nextTypeId: string
): string[] {
	const typeSet = new Set(typeLabelIds);
	const kept = currentLabelIds.filter((id) => !typeSet.has(id));
	return [...kept, nextTypeId];
}

export type RelatedIssue = {
	id: string;
	identifier: string;
	title: string;
	labelIds: string[];
};

export function filterRelatedByTypeLabel(
	issues: RelatedIssue[],
	typeLabelId: string
): RelatedIssue[] {
	return issues.filter((issue) => issue.labelIds.includes(typeLabelId));
}

export type LabelNode = {
	id: string;
	name: string;
	isGroup: boolean;
	parent: { id: string; name: string } | null;
	children?: { id: string; name: string; isGroup: boolean }[];
};

export function sameLabelName(a: string, b: string): boolean {
	return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function pickTypeGroup(labels: LabelNode[]): LabelNode | undefined {
	return (
		labels.find((label) => sameLabelName(label.name, TYPE_GROUP_NAME) && label.isGroup) ??
		labels.find((label) => sameLabelName(label.name, TYPE_GROUP_NAME) && !label.parent)
	);
}

export function pickExistingPoolLabel(
	labels: LabelNode[],
	name: string,
	groupId?: string
): LabelNode | undefined {
	const applyable = labels.filter((label) => !label.isGroup);
	const sameName = applyable.filter((label) => sameLabelName(label.name, name));
	const direct =
		(groupId ? sameName.find((label) => label.parent?.id === groupId) : undefined) ??
		sameName.find((label) => !label.parent) ??
		sameName[0];
	if (direct) return direct;

	const namedGroup = labels.find((label) => label.isGroup && sameLabelName(label.name, name));
	if (!namedGroup) return undefined;
	const child =
		applyable.find((label) => label.parent?.id === namedGroup.id) ??
		namedGroup.children?.find((label) => !label.isGroup);
	if (!child) return undefined;
	return {
		id: child.id,
		name: child.name,
		isGroup: false,
		parent: { id: namedGroup.id, name: namedGroup.name }
	};
}
