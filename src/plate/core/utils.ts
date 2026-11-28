export const isFunction = (value: unknown): value is (...args: any[]) => any =>
  typeof value === 'function'

export const isPlainObject = (value: unknown): value is Record<string, any> => {
  if (value === null || typeof value !== 'object') return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

/**
 * Small deep merge used for plugin configuration. Arrays and Vue components
 * are intentionally treated as values; plugin-specific array handling lives in
 * `mergePluginConfig`.
 */
export function mergeDeep<T extends Record<string, any>>(target: T, ...sources: any[]): T {
  const output: any = { ...target }

  for (const source of sources) {
    if (!isPlainObject(source)) continue

    for (const key of Object.keys(source)) {
      const next = source[key]
      const prev = output[key]

      if (isPlainObject(prev) && isPlainObject(next)) {
        output[key] = mergeDeep(prev, next)
      } else if (Array.isArray(next)) {
        output[key] = [...next]
      } else {
        output[key] = next
      }
    }
  }

  return output
}

export function uniq<T>(values: T[]): T[] {
  return Array.from(new Set(values))
}

export function cx(...values: Array<string | undefined | null | false>): string {
  return values.filter(Boolean).join(' ')
}

export function mergeStyle(...styles: Array<Record<string, any> | undefined>): Record<string, any> {
  return Object.assign({}, ...styles.filter(Boolean))
}
