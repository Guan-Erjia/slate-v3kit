import { KEYS } from '../plugins/keys'

type AnyNode = Record<string, any>

const isText = (node: AnyNode) => typeof node.text === 'string'

const escapeMd = (value: string) => value.replace(/([\\`*_~[\]])/g, '\\$1')

// ---------------------------------------------------------------- serialize

function serializeLeaf(leaf: AnyNode): string {
  const text: string = leaf.text
  if (!text) return ''

  const match = text.match(/^(\s*)([\s\S]*?)(\s*)$/)!
  const [, pre, rawCore, post] = match
  if (!rawCore) return text

  let core = leaf.code ? `\`${rawCore}\`` : escapeMd(rawCore)

  if (leaf.bold) core = `**${core}**`
  if (leaf.italic) core = `*${core}*`
  if (leaf.strikethrough) core = `~~${core}~~`
  if (leaf.kbd) core = `<kbd>${core}</kbd>`
  if (leaf.underline) core = `<u>${core}</u>`
  if (leaf.highlight) core = `<mark>${core}</mark>`
  if (leaf.superscript) core = `<sup>${core}</sup>`
  if (leaf.subscript) core = `<sub>${core}</sub>`

  return `${pre}${core}${post}`
}

function serializeInline(nodes: AnyNode[]): string {
  return nodes
    .map((node) => {
      if (isText(node)) return serializeLeaf(node)

      switch (node.type) {
        case KEYS.link:
          return `[${serializeInline(node.children)}](${node.url ?? ''})`
        case KEYS.mention:
          return `@${node.value ?? ''}`
        case KEYS.date:
          return node.date ?? ''
        case KEYS.inlineEquation:
          return `$${node.texExpression ?? ''}$`
        case KEYS.footnote:
          return `[^${node.index ?? node.id}]`
        default:
          return serializeInline(node.children ?? [])
      }
    })
    .join('')
}

/** True when the node holds inline content (text / inline elements). */
function hasInlineChildren(node: AnyNode) {
  const first = node.children?.[0]
  return !first || isText(first) || first.type === KEYS.link || first.type === KEYS.mention
}

function blockText(node: AnyNode): string {
  return hasInlineChildren(node)
    ? serializeInline(node.children ?? [])
    : serializeBlocks(node.children ?? []).trim()
}

const prefixLines = (text: string, prefix: string) =>
  text
    .split('\n')
    .map((line) => (line ? `${prefix}${line}` : prefix.trimEnd()))
    .join('\n')

function serializeTable(table: AnyNode): string {
  const rows: string[][] = (table.children ?? []).map((row: AnyNode) =>
    (row.children ?? []).map((cell: AnyNode) =>
      blockText(cell).replace(/\n+/g, ' ').replace(/\|/g, '\\|'),
    ),
  )
  if (!rows.length) return ''

  const width = Math.max(...rows.map((row) => row.length))
  const pad = (row: string[]) => Array.from({ length: width }, (_, i) => row[i] ?? '')
  const line = (row: string[]) => `| ${pad(row).join(' | ')} |`

  return [line(rows[0]), line(Array(width).fill('---')), ...rows.slice(1).map(line)].join('\n')
}

function serializeBlock(node: AnyNode): string {
  switch (node.type) {
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return `${'#'.repeat(Number(node.type.slice(1)))} ${serializeInline(node.children)}`
    case KEYS.blockquote:
      return prefixLines(blockText(node), '> ')
    case KEYS.callout:
      return prefixLines(`${node.icon ?? '💡'} ${blockText(node)}`, '> ')
    case KEYS.codeBlock: {
      const code = (node.children ?? [])
        .map((line: AnyNode) => (isText(line) ? line.text : serializeInline(line.children ?? [])))
        .join('\n')
      return `\`\`\`${node.lang ?? ''}\n${code}\n\`\`\``
    }
    case 'hr':
      return '---'
    case KEYS.image: {
      const caption = Array.isArray(node.caption)
        ? node.caption.map((item: AnyNode) => blockText(item)).join(' ')
        : ''
      return `![${node.alt ?? caption}](${node.url ?? ''})`
    }
    case KEYS.video:
      return `<video src="${node.url ?? ''}" controls></video>`
    case KEYS.audio:
      return `<audio src="${node.url ?? ''}" controls></audio>`
    case KEYS.file:
      return `[${node.name ?? 'file'}](${node.url ?? ''})`
    case KEYS.table:
      return serializeTable(node)
    case KEYS.equation:
      return `$$\n${node.texExpression ?? ''}\n$$`
    case KEYS.toc:
      return '[TOC]'
    case KEYS.footnoteDefinition:
      return `[^${node.index ?? node.id}]: ${blockText(node)}`
    case KEYS.columnGroup:
      return serializeBlocks(
        (node.children ?? []).flatMap((column: AnyNode) => column.children ?? []),
      ).trim()
    default:
      return blockText(node)
  }
}

function serializeBlocks(nodes: AnyNode[]): string {
  const parts: Array<{ text: string; list: boolean }> = []
  const counters: Record<number, number> = {}
  let runStart = 0

  nodes.forEach((node, index) => {
    const isList = node.type === KEYS.p && !!node.listStyleType

    if (!isList) {
      for (const key of Object.keys(counters)) delete counters[Number(key)]
      parts.push({ text: serializeBlock(node), list: false })
      runStart = index + 1
      return
    }

    // Normalise indent against the smallest indent of the contiguous list run.
    let min = Infinity
    for (let i = runStart; i < nodes.length; i++) {
      const item = nodes[i]
      if (item.type !== KEYS.p || !item.listStyleType) break
      min = Math.min(min, item.indent ?? 0)
    }

    const depth = Math.max((node.indent ?? 0) - min, 0)
    for (const key of Object.keys(counters)) {
      if (Number(key) > depth) delete counters[Number(key)]
    }

    let marker = '- '
    if (node.listStyleType === 'decimal') {
      counters[depth] = (counters[depth] ?? 0) + 1
      marker = `${counters[depth]}. `
    } else if (node.listStyleType === 'todo') {
      marker = node.checked ? '- [x] ' : '- [ ] '
    }

    parts.push({
      text: `${'  '.repeat(depth)}${marker}${serializeInline(node.children)}`,
      list: true,
    })
  })

  return parts
    .map((part, index) => {
      if (index === 0) return part.text
      const previous = parts[index - 1]
      return `${previous.list && part.list ? '\n' : '\n\n'}${part.text}`
    })
    .join('')
}

export function serializeMarkdown(nodes: AnyNode[]): string {
  return `${serializeBlocks(nodes).trim()}\n`
}

// -------------------------------------------------------------- deserialize

const LINK_RE = /^\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/

function parseInline(text: string, marks: AnyNode = {}): AnyNode[] {
  const out: AnyNode[] = []
  let buffer = ''
  let i = 0

  const flush = () => {
    if (buffer) {
      out.push({ text: buffer, ...marks })
      buffer = ''
    }
  }

  const wrapped = (open: string, close: string, mark: AnyNode) => {
    if (!text.startsWith(open, i)) return false
    const end = text.indexOf(close, i + open.length)
    if (end <= i + open.length) return false

    flush()
    out.push(...parseInline(text.slice(i + open.length, end), { ...marks, ...mark }))
    i = end + close.length
    return true
  }

  while (i < text.length) {
    const char = text[i]

    if (char === '\\' && i + 1 < text.length) {
      buffer += text[i + 1]
      i += 2
      continue
    }

    if (char === '`') {
      const end = text.indexOf('`', i + 1)
      if (end > i + 1) {
        flush()
        out.push({ text: text.slice(i + 1, end), ...marks, code: true })
        i = end + 1
        continue
      }
    }

    if (
      wrapped('**', '**', { bold: true }) ||
      wrapped('~~', '~~', { strikethrough: true }) ||
      wrapped('<u>', '</u>', { underline: true }) ||
      wrapped('<kbd>', '</kbd>', { kbd: true }) ||
      wrapped('<mark>', '</mark>', { highlight: true }) ||
      wrapped('<sup>', '</sup>', { superscript: true }) ||
      wrapped('<sub>', '</sub>', { subscript: true })
    ) {
      continue
    }

    if (char === '*' && wrapped('*', '*', { italic: true })) continue
    if (char === '_' && !/\w/.test(text[i - 1] ?? '') && wrapped('_', '_', { italic: true })) continue

    if (char === '[') {
      const match = text.slice(i).match(LINK_RE)
      if (match) {
        flush()
        out.push({
          type: KEYS.link,
          url: match[2],
          children: parseInline(match[1] || match[2], marks),
        })
        i += match[0].length
        continue
      }
    }

    buffer += char
    i++
  }

  flush()
  return out.length ? out : [{ text: '' }]
}

const paragraph = (text: string): AnyNode => ({ type: KEYS.p, children: parseInline(text) })

const FENCE_RE = /^```\s*([\w+-]*)\s*$/
const HEADING_RE = /^(#{1,6})\s+(.*?)\s*#*\s*$/
const HR_RE = /^(-{3,}|\*{3,}|_{3,})\s*$/
const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/
const IMAGE_RE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/
const TABLE_SEP_RE = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, '|'))

function startsBlock(line: string, next?: string) {
  return (
    FENCE_RE.test(line) ||
    HEADING_RE.test(line) ||
    HR_RE.test(line) ||
    LIST_RE.test(line) ||
    /^>/.test(line) ||
    /^\$\$/.test(line) ||
    line.trim() === '[TOC]' ||
    IMAGE_RE.test(line) ||
    (line.includes('|') && next !== undefined && TABLE_SEP_RE.test(next))
  )
}

function parseBlocks(source: string): AnyNode[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const nodes: AnyNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    const fence = line.match(FENCE_RE)
    if (fence) {
      const code: string[] = []
      i++
      while (i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++])
      i++
      nodes.push({
        type: KEYS.codeBlock,
        ...(fence[1] ? { lang: fence[1] } : {}),
        children: (code.length ? code : ['']).map((text) => ({
          type: KEYS.codeLine,
          children: [{ text }],
        })),
      })
      continue
    }

    const heading = line.match(HEADING_RE)
    if (heading) {
      nodes.push({ type: `h${heading[1].length}`, children: parseInline(heading[2]) })
      i++
      continue
    }

    if (HR_RE.test(line)) {
      nodes.push({ type: 'hr', children: [{ text: '' }] })
      i++
      continue
    }

    if (line.trim() === '[TOC]') {
      nodes.push({ type: KEYS.toc, children: [{ text: '' }] })
      i++
      continue
    }

    if (/^\$\$/.test(line)) {
      const inline = line.match(/^\$\$(.+)\$\$\s*$/)
      let tex = inline?.[1] ?? ''
      if (!inline) {
        const body: string[] = []
        i++
        while (i < lines.length && !/^\$\$\s*$/.test(lines[i])) body.push(lines[i++])
        tex = body.join('\n')
      }
      i++
      nodes.push({ type: KEYS.equation, texExpression: tex.trim(), children: [{ text: '' }] })
      continue
    }

    if (/^>/.test(line)) {
      const inner: string[] = []
      while (i < lines.length && /^>/.test(lines[i])) inner.push(lines[i++].replace(/^>\s?/, ''))
      const children = parseBlocks(inner.join('\n'))
      nodes.push({
        type: KEYS.blockquote,
        children: children.length ? children : [paragraph('')],
      })
      continue
    }

    if (line.includes('|') && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1])) {
      const rows: string[][] = [splitRow(line)]
      i += 2
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(splitRow(lines[i++]))
      }

      const width = Math.max(...rows.map((row) => row.length))
      nodes.push({
        type: KEYS.table,
        children: rows.map((row, rowIndex) => ({
          type: KEYS.tableRow,
          children: Array.from({ length: width }, (_, col) => ({
            type: rowIndex === 0 ? KEYS.tableHeaderCell : KEYS.tableCell,
            children: [paragraph(row[col] ?? '')],
          })),
        })),
      })
      continue
    }

    const image = line.match(IMAGE_RE)
    if (image) {
      nodes.push({
        type: KEYS.image,
        url: image[2],
        alt: image[1],
        width: '100%',
        children: [{ text: '' }],
      })
      i++
      continue
    }

    const list = line.match(LIST_RE)
    if (list) {
      const ordered = /\d/.test(list[2])
      let content = list[3]
      let listStyleType = ordered ? 'decimal' : 'disc'
      let checked: boolean | undefined

      const todo = content.match(/^\[( |x|X)\]\s+(.*)$/)
      if (todo) {
        listStyleType = 'todo'
        checked = todo[1] !== ' '
        content = todo[2]
      }

      nodes.push({
        type: KEYS.p,
        listStyleType,
        indent: Math.floor(list[1].replace(/\t/g, '  ').length / 2),
        ...(checked === undefined ? {} : { checked }),
        children: parseInline(content),
      })
      i++
      continue
    }

    const text: string[] = [line.trim()]
    i++
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) {
      text.push(lines[i++].trim())
    }
    nodes.push(paragraph(text.join(' ')))
  }

  return nodes
}

export function deserializeMarkdown(source: string): AnyNode[] {
  const nodes = parseBlocks(source)
  return nodes.length ? nodes : [paragraph('')]
}
