import { describe, expect, it } from 'vitest';
import {
	POOLS,
	buildIssueCreateInput,
	defaultStateId,
	exclusiveTypeLabelIds,
	filterRelatedByTypeLabel,
	pickExistingPoolLabel,
	pickTypeGroup,
	poolFromPath,
	priorityLabel,
	priorityTone,
	stateTone,
	visibleStates,
	type WorkflowState
} from './catalog';

const states: WorkflowState[] = [
	{ id: 'triage', name: 'Triage', type: 'triage', position: 0 },
	{ id: 'backlog', name: 'Backlog', type: 'backlog', position: 1 },
	{ id: 'todo', name: 'Todo', type: 'unstarted', position: 2 },
	{ id: 'doing', name: 'Doing', type: 'started', position: 3 },
	{ id: 'done', name: 'Done', type: 'completed', position: 4 },
	{ id: 'canceled', name: 'Canceled', type: 'canceled', position: 5 },
	{ id: 'dup', name: 'Duplicate', type: 'duplicate', position: 6 }
];

describe('catalog', () => {
	it('maps pool paths', () => {
		expect(poolFromPath('requirements')).toBe('requirement');
		expect(poolFromPath('tasks')).toBe('task');
		expect(poolFromPath('bugs')).toBe('bug');
		expect(poolFromPath('nope')).toBeNull();
	});

	it('shows the configured columns and default state per pool', () => {
		expect(visibleStates('requirement', states).map((s) => s.type)).toEqual([
			'unstarted',
			'started',
			'completed'
		]);
		expect(visibleStates('task', states).map((s) => s.type)).toEqual([
			'backlog',
			'unstarted',
			'started',
			'completed'
		]);
		expect(visibleStates('bug', states).map((s) => s.type)).toEqual([
			'unstarted',
			'started',
			'completed',
			'canceled'
		]);
		expect(defaultStateId('requirement', states)).toBe('todo');
		expect(defaultStateId('task', states)).toBe('backlog');
		expect(defaultStateId('bug', states)).toBe('todo');
	});

	it('creates a 任务 with project and exclusive Type label', () => {
		const input = buildIssueCreateInput(
			{ title: '  修登录  ', description: 'desc', priority: 2 },
			{ teamId: 'team-1', projectId: 'proj-1', typeLabelId: 'label-task', stateId: 'backlog' }
		);
		expect(input).toEqual({
			title: '修登录',
			description: 'desc',
			teamId: 'team-1',
			projectId: 'proj-1',
			labelIds: ['label-task'],
			assigneeId: undefined,
			priority: 2,
			stateId: 'backlog'
		});
		expect(input.labelIds).toEqual(['label-task']);
		expect(POOLS.task.labelName).toBe('任务');
	});

	it('changing type leaves exactly one Type label', () => {
		const typeIds = ['type-req', 'type-task', 'type-bug'];
		expect(exclusiveTypeLabelIds(['type-req', 'other'], typeIds, 'type-task')).toEqual([
			'other',
			'type-task'
		]);
		expect(exclusiveTypeLabelIds(['type-task'], typeIds, 'type-bug')).toEqual(['type-bug']);
	});

	it('需求 related list excludes 缺陷', () => {
		const task = 'type-task';
		const related = filterRelatedByTypeLabel(
			[
				{ id: '1', identifier: 'A-1', title: '任务', labelIds: [task] },
				{ id: '2', identifier: 'A-2', title: '缺陷', labelIds: ['type-bug'] }
			],
			task
		);
		expect(related.map((i) => i.id)).toEqual(['1']);
	});

	it('maps Linear priority numbers', () => {
		expect(priorityLabel(0)).toBe('无');
		expect(priorityLabel(1)).toBe('紧急');
		expect(priorityLabel(2)).toBe('高');
		expect(priorityTone(1)).toBe('red');
		expect(priorityTone(0)).toBe('mute');
		expect(stateTone('started')).toBe('blue');
		expect(stateTone('canceled')).toBe('red');
	});

	it('reuses existing Type children or flat labels', () => {
		const labels = [
			{ id: 'g', name: 'Type', isGroup: true, parent: null },
			{ id: 'flat-bug', name: '缺陷', isGroup: false, parent: null },
			{ id: 'child-task', name: '任务', isGroup: false, parent: { id: 'g', name: 'Type' } }
		];
		expect(pickTypeGroup(labels)?.id).toBe('g');
		expect(pickExistingPoolLabel(labels, '任务', 'g')?.id).toBe('child-task');
		expect(pickExistingPoolLabel(labels, '缺陷', 'g')?.id).toBe('flat-bug');
		expect(pickExistingPoolLabel(labels, '需求', 'g')).toBeUndefined();
		expect(pickExistingPoolLabel([{ ...labels[1], name: '缺陷' }], '缺陷')?.id).toBe('flat-bug');
	});

	it('does not use a parent/group label for 需求', () => {
		const labels = [
			{
				id: 'req-group',
				name: '需求',
				isGroup: true,
				parent: null,
				children: [{ id: 'req-child', name: '功能', isGroup: false }]
			},
			{
				id: 'req-child',
				name: '功能',
				isGroup: false,
				parent: { id: 'req-group', name: '需求' }
			}
		];
		expect(pickExistingPoolLabel(labels, '需求')?.id).toBe('req-child');
		expect(pickExistingPoolLabel(labels, '需求')?.isGroup).toBe(false);
	});
});
