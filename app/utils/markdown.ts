import MarkdownIt from 'markdown-it'

const md = new MarkdownIt('default', {
  linkify: true,
  typographer: true,
})

/** Render a markdown string from our own content files to HTML. */
export function renderMarkdown(source?: string): string {
  return source ? md.render(source) : ''
}
