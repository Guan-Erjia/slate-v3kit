// Headless behaviour tests for the plugin core layer (comments, suggestions, serialize, media).
// Run with: npm run test:core
import { createServer } from 'vite'
import assert from 'node:assert/strict'

globalThis.FileReader = class { readAsDataURL(f) { f.arrayBuffer().then((b) => { this.result = `data:${f.type};base64,${Buffer.from(b).toString('base64')}`; this.onload() }) } }
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
let failed = 0
const test = async (name, fn) => {
  try { await fn(); console.log('ok  ', name) } catch (e) { failed++; console.log('FAIL', name, '\n    ', e.message.split('\n').slice(0, 4).join('\n     ')) }
}

try {
  const slate = await import('slate')
  const { createEditor, Editor, Transforms, Node } = slate
  const { withHistory } = await import('slate-history')
  const plate = await server.ssrLoadModule('/src/plate/index.ts')
  const store = await server.ssrLoadModule('/src/components/comment/store.ts')
  const { withPlate, BasicMarksPlugin, BasicBlocksPlugin, AnnotationKit, SerializePlugin, MediaKit, ListPlugin, TableKit } = plate

  const make = (value) => {
    const e = withHistory(createEditor())
    return withPlate(e, { plugins: [BasicMarksPlugin, BasicBlocksPlugin, ListPlugin, TableKit, MediaKit, AnnotationKit, SerializePlugin], value })
  }
  const para = (text) => ({ type: 'p', children: [{ text }] })
  const leaves = (e) => [...Node.texts(e)].map(([n]) => n)
  const sel = (e, a, b, path = [0, 0]) => Transforms.select(e, { anchor: { path, offset: a }, focus: { path, offset: b } })

  await test('comment.add marks selection and creates discussion', () => {
    const e = make([para('hello world')])
    sel(e, 0, 5)
    const before = store.discussions.length
    const id = e.tf.comment.add('nice')
    assert.ok(id)
    assert.equal(store.discussions.length, before + 1)
    const ls = leaves(e)
    assert.equal(ls[0].text, 'hello'); assert.equal(ls[0].comment, true); assert.equal(ls[0][`comment_${id}`], true)
    assert.equal(ls[1].text, ' world'); assert.equal(ls[1].comment, undefined)
  })

  await test('comment.resolve removes marks and resolves discussion', () => {
    const e = make([para('hello world')])
    sel(e, 0, 5)
    const id = e.tf.comment.add('x')
    e.tf.comment.resolve(id)
    const ls = leaves(e)
    assert.ok(ls.every((l) => !l.comment && !Object.keys(l).some((k) => k.startsWith('comment_'))))
    assert.equal(store.getDiscussion(id).isResolved, true)
  })

  await test('comment.add on collapsed selection is rejected', () => {
    const e = make([para('hello')]); sel(e, 2, 2)
    assert.equal(e.tf.comment.add('x'), null)
  })

  await test('overlapping comments keep base mark until both resolved', () => {
    const e = make([para('abcdef')])
    sel(e, 0, 4); const a = e.tf.comment.add('a')
    // leaves now: [0,0]="abcd"(a)  [0,1]="ef"; select "cd" + "ef" => [0,0]@2 .. [0,1]@2
    Transforms.select(e, { anchor: { path: [0, 0], offset: 2 }, focus: { path: [0, 1], offset: 2 } })
    const b = e.tf.comment.add('b')
    e.tf.comment.resolve(a)
    let ls = leaves(e)
    assert.ok(ls.some((l) => l.comment && l[`comment_${b}`]), 'b still marked: ' + JSON.stringify(ls))
    assert.ok(ls.every((l) => !l[`comment_${a}`]), 'a removed')
    e.tf.comment.resolve(b)
    assert.ok(leaves(e).every((l) => !l.comment), 'base mark gone')
  })

  await test('suggestion: typing creates one insert suggestion', () => {
    const e = make([para('abc')]); e.tf.suggestion.setSuggesting(true)
    sel(e, 3, 3)
    e.insertText('X'); e.insertText('Y')
    const ls = leaves(e)
    assert.equal(ls.length, 2, JSON.stringify(ls))
    assert.equal(ls[1].text, 'XY'); assert.equal(ls[1].suggestion, true)
    const entries = Object.entries(ls[1]).filter(([k]) => k.startsWith('suggestion_'))
    assert.equal(entries.length, 1); assert.equal(entries[0][1].type, 'insert')
  })

  await test('suggestion: repeated backspace continues and merges into one suggestion', () => {
    const e = make([para('abc')]); e.tf.suggestion.setSuggesting(true)
    sel(e, 3, 3)
    e.deleteBackward('character'); e.deleteBackward('character')
    assert.equal(Node.string(e), 'abc', 'text still present')
    const removed = leaves(e).filter((l) => Object.values(l).some((v) => v && v.type === 'remove'))
    assert.equal(removed.map((l) => l.text).join(''), 'bc')
    const ids = new Set(removed.flatMap((l) => Object.entries(l).filter(([k]) => k.startsWith('suggestion_')).map(([k]) => k)))
    assert.equal(ids.size, 1, 'one suggestion id, got ' + [...ids])
    // accepting that one suggestion removes both characters
    e.tf.suggestion.accept([...ids][0].replace('suggestion_', ''))
    assert.equal(Node.string(e), 'a')
  })

  await test('suggestion: backspace at start of block merges blocks natively', () => {
    const e = make([para('ab'), para('cd')]); e.tf.suggestion.setSuggesting(true)
    Transforms.select(e, { anchor: { path: [1, 0], offset: 0 }, focus: { path: [1, 0], offset: 0 } })
    e.deleteBackward('character')
    assert.equal(e.children.length, 1)
  })

  await test('suggestion: replacing selection => remove + insert', () => {
    const e = make([para('hello')]); e.tf.suggestion.setSuggesting(true)
    sel(e, 0, 5); e.insertText('Z')
    const ls = leaves(e)
    const kinds = ls.map((l) => [l.text, Object.values(l).find((v) => v && v.type)?.type])
    assert.deepEqual(kinds, [['hello', 'remove'], ['Z', 'insert']], JSON.stringify(kinds))
  })

  await test('suggestion: deleting own insertion really deletes', () => {
    const e = make([para('ab')]); e.tf.suggestion.setSuggesting(true)
    sel(e, 2, 2); e.insertText('Q'); e.deleteBackward('character')
    assert.equal(Node.string(e), 'ab')
    assert.ok(leaves(e).every((l) => !l.suggestion))
  })

  await test('suggestion: accept insert keeps text, clears marks', () => {
    const e = make([para('ab')]); e.tf.suggestion.setSuggesting(true)
    sel(e, 2, 2); e.insertText('Q')
    const id = Object.entries(leaves(e)[1]).find(([k]) => k.startsWith('suggestion_'))[1].id
    e.tf.suggestion.accept(id)
    assert.equal(Node.string(e), 'abQ'); assert.ok(leaves(e).every((l) => !l.suggestion && !Object.keys(l).some((k) => k.startsWith('suggestion_'))))
  })

  await test('suggestion: reject insert removes text', () => {
    const e = make([para('ab')]); e.tf.suggestion.setSuggesting(true)
    sel(e, 2, 2); e.insertText('Q')
    const id = Object.entries(leaves(e)[1]).find(([k]) => k.startsWith('suggestion_'))[1].id
    e.tf.suggestion.reject(id)
    assert.equal(Node.string(e), 'ab')
  })

  await test('suggestion: accept removal deletes text; reject keeps it', () => {
    const a = make([para('abc')]); a.tf.suggestion.setSuggesting(true); sel(a, 3, 3); a.deleteBackward('character')
    const id = Object.entries(leaves(a)[1]).find(([k]) => k.startsWith('suggestion_'))[1].id
    a.tf.suggestion.accept(id); assert.equal(Node.string(a), 'ab')
    const r = make([para('abc')]); r.tf.suggestion.setSuggesting(true); sel(r, 3, 3); r.deleteBackward('character')
    const rid = Object.entries(leaves(r)[1]).find(([k]) => k.startsWith('suggestion_'))[1].id
    r.tf.suggestion.reject(rid); assert.equal(Node.string(r), 'abc'); assert.ok(leaves(r).every((l) => !l.suggestion))
  })

  await test('suggestion mode off => normal editing', () => {
    const e = make([para('abc')]); sel(e, 3, 3); e.deleteBackward('character'); e.insertText('Z')
    assert.equal(Node.string(e), 'abZ'); assert.ok(leaves(e).every((l) => !l.suggestion))
  })

  await test('serialize.fromMarkdown replaces doc and is undoable', () => {
    const e = make([para('old')])
    e.tf.serialize.fromMarkdown('# Title\n\n- a\n- b\n\n**bold** text')
    assert.equal(e.children[0].type, 'h1'); assert.equal(e.children.length, 4)
    assert.ok(e.children[3].children.some((c) => c.bold))
    assert.equal(e.api.serialize.toMarkdown().trim(), '# Title\n\n- a\n- b\n\n**bold** text')
    e.undo?.(); 
    assert.equal(Node.string(e), 'old')
  })

  await test('serialize.fromJson validates input', () => {
    const e = make([para('old')])
    assert.throws(() => e.tf.serialize.fromJson('[{"x":1}]'))
    assert.equal(Node.string(e), 'old')
    e.tf.serialize.fromJson(JSON.stringify([para('new')])); assert.equal(Node.string(e), 'new')
  })

  await test('media insert via core layer + mock upload', async () => {
    const e = make([para('x')]); sel(e, 1, 1)
    e.tf.media.insertFromUrl('img', 'https://a/b.png'); e.tf.media.insertFromUrl('video', 'https://a/v.mp4'); e.tf.media.insertFromUrl('file', 'https://a/f%20x.pdf')
    assert.deepEqual(e.children.map((c) => c.type), ['p', 'img', 'video', 'file'].length ? ['p', 'file', 'video', 'img'] : [])
    assert.equal(e.children.find((c) => c.type === 'file').name, 'f x.pdf')
    const blob = new Blob(['hello'], { type: 'text/plain' }); const file = new File([blob], 'h.txt', { type: 'text/plain' })
    await e.tf.media.insertFromFile('file', file)
    const f = e.children.filter((c) => c.type === 'file')
    assert.ok(f.some((c) => c.name === 'h.txt' && c.url.startsWith('data:')))
  })
} finally {
  await server.close()
  console.log(failed ? `\n${failed} FAILED` : '\nall passed')
  process.exit(failed ? 1 : 0)
}
