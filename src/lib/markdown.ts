import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

marked.setOptions({ gfm: true, breaks: true });

const ALLOWED_TAGS = [
	...sanitizeHtml.defaults.allowedTags,
	'h1',
	'h2',
	'img'
];

const ALLOWED_ATTR: sanitizeHtml.IOptions['allowedAttributes'] = {
	...sanitizeHtml.defaults.allowedAttributes,
	a: ['href', 'title'],
	img: ['src', 'alt', 'title'],
	code: ['class']
};

export function renderMarkdown(source: string): string {
	if (!source.trim()) return '';
	const raw = marked.parse(source, { async: false });
	return sanitizeHtml(raw, {
		allowedTags: ALLOWED_TAGS,
		allowedAttributes: ALLOWED_ATTR,
		allowedSchemes: ['http', 'https', 'mailto'],
		allowedSchemesByTag: {
			img: ['http', 'https']
		}
	});
}
