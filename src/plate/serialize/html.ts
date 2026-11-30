import { KEYS } from '../plugins/keys'

type AnyNode = Record<string, any>

const isText = (node: AnyNode) => typeof node.text === 'string'

const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function leafHtml(leaf: AnyNode): string {
  let html = escapeHtml(leaf.text).replace(/\n/g, '<br>')
  if (!html) return ''

  const style: string[] = []
  if (leaf.color) style.push(`color:${escapeHtml(leaf.color)}`)
  if (leaf.backgroundColor) style.push(`background-color:${escapeHtml(leaf.backgroundColor)}`)
  if (leaf.fontSize) style.push(`font-size:${escapeHtml(leaf.fontSize)}`)
  if (style.length) html = `<span style="${style.join(';')}">${html}</span>`

  if (leaf.code) html = `<code>${html}</code>`
  if (leaf.kbd) html = `<kbd>${html}</kbd>`
  if (leaf.bold) html = `<strong>${html}</strong>`
  if (leaf.italic) html = `<em>${html}</em>`
  if (leaf.underline) html = `<u>${html}</u>`
  if (leaf.strikethrough) html = `<s>${html}</s>`
  if (leaf.highlight) html = `<mark>${html}</mark>`
  if (leaf.superscript) html = `<sup>${html}</sup>`
  if (leaf.subscript) html = `<sub>${html}</sub>`

  return html
}

function inlineHtml(nodes: AnyNode[]): string {
  return nodes
    .map((node) => {
      if (isText(node)) return leafHtml(node)

      switch (node.type) {
        case KEYS.link:
          return `<a href="${escapeHtml(node.url)}">${inlineHtml(node.children)}</a>`
        case KEYS.mention:
          return `<span class="mention">@${escapeHtml(node.value)}</span>`
        case KEYS.date:
          return `<time>${escapeHtml(node.date)}</time>`
        case KEYS.inlineEquation:
          return `<code class="equation">${escapeHtml(node.texExpression)}</code>`
        case KEYS.footnote:
          return `<sup>[${escapeHtml(node.index)}]</sup>`
        default:
          return inlineHtml(node.children ?? [])
      }
    })
    .join('')
}

function hasInlineChildren(node: AnyNode) {
  const first = node.children?.[0]
  return !first || isText(first) || first.type === KEYS.link || first.type === KEYS.mention
}

const innerHtml = (node: AnyNode) =>
  hasInlineChildren(node) ? inlineHtml(node.children ?? []) : blocksHtml(node.children ?? [])

const alignStyle = (node: AnyNode) => {
  const align = node.align ?? node.attributes?.align
  return align ? ` style="text-align:${escapeHtml(align)}"` : ''
}

function blockHtml(node: AnyNode): string {
  switch (node.type) {
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return `<${node.type}${alignStyle(node)}>${inlineHtml(node.children)}</${node.type}>`
    case KEYS.blockquote:
      return `<blockquote>${innerHtml(node)}</blockquote>`
    case KEYS.callout:
      return `<div class="callout"><span>${escapeHtml(node.icon ?? '💡')}</span> ${innerHtml(node)}</div>`
    case KEYS.toggle:
      return `<details${node.open === false ? '' : ' open'}><summary>${innerHtml(node)}</summary></details>`
    case KEYS.codeBlock: {
      const code = (node.children ?? [])
        .map((line: AnyNode) => escapeHtml(line.children?.map((c: AnyNode) => c.text).join('') ?? ''))
        .join('\n')
      return `<pre><code${node.lang ? ` class="language-${escapeHtml(node.lang)}"` : ''}>${code}</code></pre>`
    }
    case 'hr':
      return '<hr>'
    case KEYS.image:
      return `<figure${alignStyle(node)}><img src="${escapeHtml(node.url)}" alt="${escapeHtml(node.alt)}" style="max-width:100%;width:${escapeHtml(node.width ?? '100%')}"></figure>`
    case KEYS.video:
      return `<video src="${escapeHtml(node.url)}" controls style="max-width:100%"></video>`
    case KEYS.audio:
      return `<audio src="${escapeHtml(node.url)}" controls></audio>`
    case KEYS.file:
      return `<p><a href="${escapeHtml(node.url)}">${escapeHtml(node.name ?? 'file')}</a></p>`
    case KEYS.table:
      return `<table>${(node.children ?? [])
        .map(
          (row: AnyNode) =>
            `<tr>${(row.children ?? [])
              .map((cell: AnyNode) => {
                const tag = cell.type === KEYS.tableHeaderCell ? 'th' : 'td'
                return `<${tag}>${innerHtml(cell)}</${tag}>`
              })
              .join('')}</tr>`,
        )
        .join('')}</table>`
    case KEYS.equation:
      return `<pre class="equation">${escapeHtml(node.texExpression)}</pre>`
    case KEYS.columnGroup:
      return `<div style="display:flex;gap:16px">${(node.children ?? [])
        .map((column: AnyNode) => `<div style="flex:1">${blocksHtml(column.children ?? [])}</div>`)
        .join('')}</div>`
    case KEYS.toc:
      return ''
    case KEYS.footnoteDefinition:
      return `<p class="footnote"><sup>${escapeHtml(node.index)}</sup> ${innerHtml(node)}</p>`
    default:
      return `<p${alignStyle(node)}>${innerHtml(node)}</p>`
  }
}

const isListItem = (node: AnyNode) => node.type === KEYS.p && !!node.listStyleType

function listHtml(items: AnyNode[]): string {
  const min = Math.min(...items.map((item) => item.indent ?? 0))
  const groups: Array<{ tag: 'ul' | 'ol'; items: AnyNode[] }> = []

  for (const item of items) {
    const tag = item.listStyleType === 'decimal' ? 'ol' : 'ul'
    const last = groups[groups.length - 1]
    if (last && last.tag === tag) last.items.push(item)
    else groups.push({ tag, items: [item] })
  }

  return groups
    .map(
      (group) =>
        `<${group.tag} style="list-style:${group.items[0].listStyleType === 'todo' ? 'none' : 'inherit'}">${group.items
          .map((item) => {
            const margin = ((item.indent ?? 0) - min) * 24
            const checkbox =
              item.listStyleType === 'todo'
                ? `<input type="checkbox" disabled${item.checked ? ' checked' : ''}> `
                : ''
            return `<li${margin ? ` style="margin-left:${margin}px"` : ''}>${checkbox}${inlineHtml(item.children)}</li>`
          })
          .join('')}</${group.tag}>`,
    )
    .join('')
}

function blocksHtml(nodes: AnyNode[]): string {
  const out: string[] = []
  let run: AnyNode[] = []

  const flush = () => {
    if (run.length) out.push(listHtml(run))
    run = []
  }

  for (const node of nodes) {
    if (isListItem(node)) {
      run.push(node)
      continue
    }
    flush()
    out.push(blockHtml(node))
  }
  flush()

  return out.join('\n')
}

export function serializeHtml(nodes: AnyNode[], options: { title?: string } = {}): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>${escapeHtml(options.title ?? 'Document')}</title>
<style>
body{max-width:720px;margin:40px auto;padding:0 16px;font:16px/1.6 system-ui,sans-serif;color:#111}
blockquote{margin:8px 0;padding-left:16px;border-left:3px solid #ddd;color:#555}
pre{padding:12px 16px;background:#f6f6f6;border-radius:6px;overflow:auto}
code{font-family:ui-monospace,Menlo,monospace}
table{width:100%;border-collapse:collapse;margin:16px 0}
th,td{border:1px solid #ddd;padding:6px 8px;text-align:left;vertical-align:top}
th{background:#f6f6f6}
.callout{margin:8px 0;padding:12px 16px;background:#f6f6f6;border-radius:6px}
.mention{padding:1px 6px;background:#eee;border-radius:4px}
</style>
</head>
<body>
${blocksHtml(nodes)}
</body>
</html>
`
}
