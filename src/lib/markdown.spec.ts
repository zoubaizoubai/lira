import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
	it('turns emphasis and headings into HTML', () => {
		const html = renderMarkdown('# 标题\n\n**粗体** 和 *斜体*');
		expect(html).toContain('<h1>');
		expect(html).toContain('标题');
		expect(html).toMatch(/<strong>粗体<\/strong>/);
		expect(html).toMatch(/<em>斜体<\/em>/);
	});

	it('renders lists and links', () => {
		const html = renderMarkdown('- 一项\n- 二项\n\n[文档](https://example.com)');
		expect(html).toContain('<ul>');
		expect(html).toContain('<li>');
		expect(html).toContain('href="https://example.com"');
		expect(html).toContain('文档');
	});

	it('returns empty string for blank input', () => {
		expect(renderMarkdown('')).toBe('');
		expect(renderMarkdown('   ')).toBe('');
	});

	it('strips script tags and javascript urls', () => {
		const html = renderMarkdown('<script>alert(1)</script>\n\n[x](javascript:alert(1))');
		expect(html.toLowerCase()).not.toContain('<script');
		expect(html.toLowerCase()).not.toContain('javascript:');
		expect(html.toLowerCase()).not.toContain('alert(1)');
	});
});
