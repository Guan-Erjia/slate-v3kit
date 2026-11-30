import type { PlatePlugin } from '../core/types'
import { HistoryPlugin } from '../plugins/history'
import { BasicMarksPlugin } from '../plugins/basic'
import { BasicBlocksPlugin } from '../plugins/basic'
import { CodeBlockKit, HorizontalRulePlugin } from '../plugins/block'
import { InlineKit } from '../plugins/inline'
import { TableKit } from '../plugins/table'
import { MediaKit } from '../plugins/media'
import { AnnotationKit } from '../plugins/annotations'
import { ListPlugin } from '../plugins/list'
import { TocPlugin } from '../plugins/toc'
import { AutoformatPlugin } from '../plugins/autoformat'
import { ExitBreakPlugin } from '../plugins/exit-break'
import { TrailingBlockPlugin } from '../plugins/trailing-block'
import { NodeIdPlugin } from '../plugins/node-id'
import { TextStyleKit } from '../plugins/styles'
import { BlockExtrasKit } from '../plugins/blocks-extra'
import { InlineExtrasKit } from '../plugins/inline-extra'
import { SerializePlugin } from '../plugins/serialize'

/**
 * The app's plugin registry. Adding/removing a feature is now a matter of
 * adding/removing a plugin here rather than editing App.vue.
 */
export const appPlugins: PlatePlugin[] = [
  HistoryPlugin,
  BasicMarksPlugin,
  TextStyleKit,
  BasicBlocksPlugin,
  BlockExtrasKit,
  CodeBlockKit,
  HorizontalRulePlugin,
  InlineKit,
  InlineExtrasKit,
  TableKit,
  MediaKit,
  TocPlugin,
  ListPlugin,
  AnnotationKit,
  AutoformatPlugin,
  ExitBreakPlugin,
  TrailingBlockPlugin,
  NodeIdPlugin,
  SerializePlugin,
]
