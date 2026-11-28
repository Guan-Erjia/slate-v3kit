/// <reference types="vite/client" />
import type { BaseEditor, BaseRange, Descendant } from 'slate'
import type { DOMEditor } from 'slate-vue3/dom'

/**
 * The editor stores many heterogeneous node types (Plate's playground content,
 * tables, media, annotations, ...). Keep the Slate custom types permissive so
 * plugins can introduce node props without a central union.
 */
export interface CustomElement {
  type: string
  children: Descendant[]
  [key: string]: unknown
}

export interface CustomText {
  text: string
  [key: string]: unknown
}

export type CustomEditor = BaseEditor & DOMEditor

declare module 'slate' {
  interface CustomTypes {
    Editor: CustomEditor
    Element: CustomElement
    Text: CustomText
    Range: BaseRange & {
      [key: string]: unknown
    }
  }
}

declare module '*.md' {
  const src: string
  export default src
}
