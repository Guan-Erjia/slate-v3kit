import { h, type FunctionalComponent } from 'vue'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps, PlatePlugin } from '../core/types'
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
        width: '100%',
        borderCollapse: 'collapse',
        margin: '12px 0',
      }),
    },
    h('tbody', null, slots.default?.()),
  )
}

export const TablePlugin = createPlatePlugin({
  key: KEYS.table,
  node: { isElement: true, type: KEYS.table },
  render: { node: TableElement },
})

export const TableRowPlugin = createPlatePlugin({
  key: KEYS.tableRow,
  node: { isElement: true, type: KEYS.tableRow },
  render: { as: 'tr' },
})

export const TableCellPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.tableCell,
  node: { isElement: true, type: KEYS.tableCell },
  render: { as: 'td' },
})

export const TableHeaderCellPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.tableHeaderCell,
  node: { isElement: true, type: KEYS.tableHeaderCell },
  render: { as: 'th' },
})

export const TableKit = createPlatePlugin({
  key: 'tableKit',
  plugins: [TablePlugin, TableRowPlugin, TableCellPlugin, TableHeaderCellPlugin],
})
