import type { InjectionKey, Ref } from 'vue'
import type { PlateEditor } from './types'

export const PLATE_EDITOR: InjectionKey<PlateEditor> = Symbol('plate-editor')

export const PLATE_VERSION: InjectionKey<Ref<number>> = Symbol('plate-version')
