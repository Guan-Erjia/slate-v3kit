import { computed, nextTick, ref, watch, type CSSProperties } from 'vue'
import { useFocused, useSelection } from 'slate-vue3'
import { DOMEditor } from 'slate-vue3/dom'
import { Path } from 'slate'
import { useEditorRef } from '../plate/core/hooks'

/**
 * Shared logic for leaf popovers (comments, suggestions): the popover is shown
 * while the caret is inside the leaf, and stays open while the pointer or the
 * keyboard focus is inside the popover itself (so inputs and buttons work even
 * though the editor loses focus).
 */
export function useLeafPopover(getText: () => object | undefined) {
  const editor = useEditorRef()
  const selection = useSelection()
  const focused = useFocused()

  const rootRef = ref<HTMLElement>()
  const hovering = ref(false)
  const focusWithin = ref(false)
  const popoverStyle = ref<CSSProperties>({ position: 'fixed', top: '-9999px', left: '-9999px' })

  const path = computed(() => {
    const text = getText()
    if (!text) return null
    try {
      return DOMEditor.findPath(editor as any, text as any)
    } catch {
      return null
    }
  })

  const selected = computed(
    () =>
      !!selection.value &&
      !!path.value &&
      Path.equals(selection.value.focus.path, path.value),
  )

  const active = computed(
    () => selected.value && (focused.value || hovering.value || focusWithin.value),
  )

  watch(active, async (value) => {
    if (!value) return
    await nextTick()

    const rect = rootRef.value?.getBoundingClientRect()
    if (!rect) return

    const width = 340
    popoverStyle.value = {
      position: 'fixed',
      top: `${rect.bottom + 6}px`,
      left: `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`,
    }
  })

  const popoverEvents = {
    onMouseenter: () => {
      hovering.value = true
    },
    onMouseleave: () => {
      hovering.value = false
    },
    onFocusin: () => {
      focusWithin.value = true
    },
    onFocusout: () => {
      focusWithin.value = false
    },
  }

  return { rootRef, active, popoverStyle, popoverEvents }
}

export function formatTimeAgo(date: Date | number) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000))

  if (seconds < 5) return 'just now'
  if (seconds < 60) return `${seconds}s ago`

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  return `${Math.floor(hours / 24)}d ago`
}
