import { h, type FunctionalComponent } from 'vue'
import { Editor, Element, Node, Path, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor, PlateElementProps, PlatePlugin } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'

export const TableElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const attributes = props.attributes ?? {}

  return h(
    'table',
    {
      ...attributes,
      style: mergeStyle(attributes.style, {
        position: 'relative',
      }),
    },
    h('tbody', null, slots.default?.()),
  )
}

function createCell(type: string) {
  return {
    type,
    children: [{ type: KEYS.p, children: [{ text: '' }] }],
  }
}

function createCellComponent(tag: 'td' | 'th'): FunctionalComponent<PlateElementProps> {
  return (props, { slots }) => {
    const element = props.element as any
    const attributes = props.attributes ?? {}

    return h(
      tag,
      {
        ...attributes,
        colSpan: element.colSpan,
        rowSpan: element.rowSpan,
      },
      slots.default?.(),
    )
  }
}

export const TableCellElement = createCellComponent('td')
export const TableHeaderCellElement = createCellComponent('th')

function getTableInfo(editor: PlateEditor) {
  const tableEntry = Editor.above(editor as any, {
    match: (node: any) => Element.isElement(node) && node.type === KEYS.table,
  }) as [any, number[]] | undefined

  const cellEntry = Editor.above(editor as any, {
    match: (node: any) =>
      Element.isElement(node) &&
      (node.type === KEYS.tableCell || node.type === KEYS.tableHeaderCell),
  }) as [any, number[]] | undefined

  if (!tableEntry || !cellEntry) return undefined

  const [table, tablePath] = tableEntry
  const [, cellPath] = cellEntry
  const rowIndex = cellPath[cellPath.length - 2]
  const colIndex = cellPath[cellPath.length - 1]
  const rowCount = table.children.length
  const colCount = table.children[rowIndex]?.children?.length ?? 0

  return { table, tablePath, rowIndex, colIndex, rowCount, colCount }
}

function insertTable(editor: PlateEditor) {
  const { selection } = editor
  if (!selection) return false

  const blockEntry = Editor.above(editor as any, {
    match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
  }) as [any, number[]] | undefined

  if (!blockEntry) return false

  const table = {
    type: KEYS.table,
    children: Array.from({ length: 3 }, () => ({
      type: KEYS.tableRow,
      children: Array.from({ length: 3 }, () => createCell(KEYS.tableCell)),
    })),
  }

  Transforms.insertNodes(editor as any, table, {
    at: Path.next(blockEntry[1] as any),
  })
  return true
}

function insertRow(editor: PlateEditor, offset: number) {
  const info = getTableInfo(editor)
  if (!info) return false

  Transforms.insertNodes(
    editor as any,
    {
      type: KEYS.tableRow,
      children: Array.from({ length: info.colCount }, () => createCell(KEYS.tableCell)),
    },
    { at: [...info.tablePath, info.rowIndex + offset] },
  )
  return true
}

function insertColumn(editor: PlateEditor, offset: number) {
  const info = getTableInfo(editor)
  if (!info) return false

  Editor.withoutNormalizing(editor as any, () => {
    for (let rowIndex = 0; rowIndex < info.rowCount; rowIndex += 1) {
      const row = info.table.children[rowIndex] as any
      const type =
        row?.children?.[0]?.type === KEYS.tableHeaderCell
          ? KEYS.tableHeaderCell
          : KEYS.tableCell

      Transforms.insertNodes(editor as any, createCell(type), {
        at: [...info.tablePath, rowIndex, info.colIndex + offset],
      })
    }
  })
  return true
}

function deleteRow(editor: PlateEditor) {
  const info = getTableInfo(editor)
  if (!info || info.rowCount <= 1) return false

  Transforms.removeNodes(editor as any, { at: [...info.tablePath, info.rowIndex] })
  return true
}

function deleteColumn(editor: PlateEditor) {
  const info = getTableInfo(editor)
  if (!info || info.colCount <= 1) return false

  Editor.withoutNormalizing(editor as any, () => {
    for (let rowIndex = 0; rowIndex < info.rowCount; rowIndex += 1) {
      Transforms.removeNodes(editor as any, {
        at: [...info.tablePath, rowIndex, info.colIndex],
      })
    }
  })
  return true
}

function deleteTable(editor: PlateEditor) {
  const info = getTableInfo(editor)
  if (!info) return false

  Transforms.removeNodes(editor as any, { at: info.tablePath })
  return true
}

function appendCellChildren(editor: PlateEditor, path: number[], cell: any) {
  const children = JSON.parse(JSON.stringify(cell?.children ?? []))
  if (!children.length) return

  Transforms.insertNodes(editor as any, children, {
    at: [...path, cell.children.length],
  })
}

function mergeRight(editor: PlateEditor) {
  const info = getTableInfo(editor)
  if (!info) return false

  const row = info.table.children[info.rowIndex] as any
  const current = row?.children?.[info.colIndex]
  const next = row?.children?.[info.colIndex + 1]
  if (!current || !next) return false

  const cellPath = [...info.tablePath, info.rowIndex, info.colIndex]

  Transforms.setNodes(
    editor as any,
    { colSpan: (current.colSpan ?? 1) + (next.colSpan ?? 1) },
    { at: cellPath },
  )
  appendCellChildren(editor, cellPath, next)
  Transforms.removeNodes(editor as any, {
    at: [...info.tablePath, info.rowIndex, info.colIndex + 1],
  })
  return true
}

function mergeDown(editor: PlateEditor) {
  const info = getTableInfo(editor)
  if (!info) return false

  const currentRow = info.table.children[info.rowIndex] as any
  const belowRow = info.table.children[info.rowIndex + 1] as any
  const current = currentRow?.children?.[info.colIndex]
  const below = belowRow?.children?.[info.colIndex]
  if (!current || !below) return false

  const cellPath = [...info.tablePath, info.rowIndex, info.colIndex]

  Transforms.setNodes(
    editor as any,
    { rowSpan: (current.rowSpan ?? 1) + (below.rowSpan ?? 1) },
    { at: cellPath },
  )
  appendCellChildren(editor, cellPath, below)
  Transforms.removeNodes(editor as any, {
    at: [...info.tablePath, info.rowIndex + 1, info.colIndex],
  })
  return true
}

function unmerge(editor: PlateEditor) {
  const info = getTableInfo(editor)
  if (!info) return false

  const row = info.table.children[info.rowIndex] as any
  const current = row?.children?.[info.colIndex]
  if (!current) return false

  const colSpan = current.colSpan ?? 1
  const rowSpan = current.rowSpan ?? 1
  if (colSpan === 1 && rowSpan === 1) return false

  const cellPath = [...info.tablePath, info.rowIndex, info.colIndex]

  Transforms.setNodes(editor as any, { colSpan: 1, rowSpan: 1 }, { at: cellPath })

  for (let index = 1; index < colSpan; index += 1) {
    Transforms.insertNodes(editor as any, createCell(current.type), {
      at: [...cellPath.slice(0, -1), info.colIndex + index],
    })
  }

  for (let rowOffset = 1; rowOffset < rowSpan; rowOffset += 1) {
    Transforms.insertNodes(editor as any, createCell(KEYS.tableCell), {
      at: [...info.tablePath, info.rowIndex + rowOffset, info.colIndex],
    })
  }

  return true
}

function toggleHeaderRow(editor: PlateEditor) {
  const info = getTableInfo(editor)
  if (!info) return false

  const firstRowPath = [...info.tablePath, 0]
  const row = Node.get(editor as any, firstRowPath as any) as any
  if (!row?.children?.length) return false

  const isHeader = row.children.every(
    (cell: any) => cell.type === KEYS.tableHeaderCell,
  )
  const type = isHeader ? KEYS.tableCell : KEYS.tableHeaderCell

  Editor.withoutNormalizing(editor as any, () => {
    row.children.forEach((_: any, columnIndex: number) => {
      Transforms.setNodes(editor as any, { type }, { at: [...firstRowPath, columnIndex] })
    })
  })

  return true
}

export const TablePlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.table,
  node: { isElement: true, type: KEYS.table },
  render: { node: TableElement },
})
  .extendApi(({ editor }) => ({
    table: {
      isInTable: () => !!getTableInfo(editor),
    },
  }))
  .extendTransforms(({ editor }) => ({
    insertTable: () => insertTable(editor),
    insertRowAbove: () => insertRow(editor, 0),
    insertRowBelow: () => insertRow(editor, 1),
    insertColumnLeft: () => insertColumn(editor, 0),
    insertColumnRight: () => insertColumn(editor, 1),
    deleteRow: () => deleteRow(editor),
    deleteColumn: () => deleteColumn(editor),
    deleteTable: () => deleteTable(editor),
    toggleHeaderRow: () => toggleHeaderRow(editor),
    mergeRight: () => mergeRight(editor),
    mergeDown: () => mergeDown(editor),
    unmerge: () => unmerge(editor),
  })) as PlatePlugin

export const TableRowPlugin = createPlatePlugin({
  key: KEYS.tableRow,
  node: { isElement: true, type: KEYS.tableRow },
  render: { as: 'tr' },
})

export const TableCellPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.tableCell,
  node: { isElement: true, type: KEYS.tableCell },
  render: { node: TableCellElement },
})

export const TableHeaderCellPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.tableHeaderCell,
  node: { isElement: true, type: KEYS.tableHeaderCell },
  render: { node: TableHeaderCellElement },
})

export const TableKit = createPlatePlugin({
  key: 'tableKit',
  plugins: [TablePlugin, TableRowPlugin, TableCellPlugin, TableHeaderCellPlugin],
})

