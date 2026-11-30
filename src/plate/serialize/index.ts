export { serializeMarkdown, deserializeMarkdown } from './markdown'
export { serializeHtml } from './html'

/** Triggers a browser download for a text file. */
export function downloadTextFile(filename: string, content: string, mime = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

/** Validates the shape of a Slate value coming from outside (JSON import). */
export function parseSlateValue(input: string | unknown): any[] {
  const value = typeof input === 'string' ? JSON.parse(input) : input

  const valid = (node: any): boolean =>
    !!node &&
    typeof node === 'object' &&
    (typeof node.text === 'string' ||
      (Array.isArray(node.children) && node.children.length > 0 && node.children.every(valid)))

  if (!Array.isArray(value) || !value.length || !value.every(valid)) {
    throw new Error('Invalid document: expected a non-empty array of Slate nodes')
  }

  return value
}
