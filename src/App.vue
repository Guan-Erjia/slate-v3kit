<script setup lang="ts">
import { ref } from 'vue';
import {
  Bold,
  Code,
  FileUp,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Music,
  Sparkles,
  SquareChevronDown,
  Strikethrough,
  Underline,
  Video,
} from 'lucide-vue-next';
import { KEYS, Plate, PlateContent } from './plate';
import { createAppEditor } from './plate/editor/create-editor';
import { initialChildren } from './utils/initial-children';
import Toolbar from './ui/Toolbar.vue';
import Undo from './ui/history/Undo.vue';
import Redo from './ui/history/Redo.vue';
import ButtonGroup from './ui/ButtonGroup.vue';
import MarkButton from './ui/MarkButton.vue';
import ListButton from './ui/ListButton.vue';
import LinkButton from './ui/LinkButton.vue';
import MentionButton from './ui/MentionButton.vue';
import ColorButton from './ui/ColorButton.vue';
import AlignButton from './ui/AlignButton.vue';
import LineHeightButton from './ui/LineHeightButton.vue';
import TableButton from './ui/TableButton.vue';
import EmojiButton from './ui/EmojiButton.vue';
import FloatingToolbar from './ui/FloatingToolbar.vue';
import BlockTypeDropdown from './ui/BlockTypeDropdown.vue';
import InsertMenu from './ui/InsertMenu.vue';
import FontSizeControl from './ui/FontSizeControl.vue';
import MoreMenu from './ui/MoreMenu.vue';
import PlaceholderButton from './ui/PlaceholderButton.vue';
import CommandButton from './ui/CommandButton.vue';
import MediaButton from './ui/MediaButton.vue';
import ExportMenu from './ui/ExportMenu.vue';
import CommentButton from './ui/CommentButton.vue';
import SuggestionModeButton from './ui/SuggestionModeButton.vue';
import ImportMenu from './ui/ImportMenu.vue';
import CommentCount from './ui/CommentCount.vue';
import ModeButton from './ui/ModeButton.vue';
import SlashMenu from './ui/SlashMenu.vue';
import MentionMenu from './ui/MentionMenu.vue';
import BlockMenu from './ui/BlockMenu.vue';

const editor = createAppEditor(initialChildren as any);
const readOnly = ref(false);
</script>

<template>
  <Plate :editor="editor" :read-only="readOnly">
        <Toolbar>
      <ButtonGroup>
        <Undo />
        <Redo />
      </ButtonGroup>
      <ButtonGroup>
        <PlaceholderButton title="AI"><Sparkles /></PlaceholderButton>
      </ButtonGroup>
      <ButtonGroup>
        <ExportMenu />
        <ImportMenu />
      </ButtonGroup>
      <ButtonGroup>
        <InsertMenu />
        <BlockTypeDropdown />
        <FontSizeControl />
      </ButtonGroup>
      <ButtonGroup>
        <MarkButton :type="KEYS.bold" title="Bold"><Bold /></MarkButton>
        <MarkButton :type="KEYS.italic" title="Italic"><Italic /></MarkButton>
        <MarkButton :type="KEYS.underline" title="Underline"><Underline /></MarkButton>
        <MarkButton :type="KEYS.strikethrough" title="Strikethrough"><Strikethrough /></MarkButton>
        <MarkButton :type="KEYS.code" title="Inline code"><Code /></MarkButton>
        <ColorButton mark="color" title="Text color" />
        <ColorButton mark="backgroundColor" title="Background color" />
      </ButtonGroup>
      <ButtonGroup>
        <AlignButton title="Align" />
        <ListButton action="toggleBulleted" title="Bulleted list" />
        <ListButton action="toggleNumbered" title="Numbered list" />
        <ListButton action="toggleTodo" title="Todo list" />
        <CommandButton title="Toggle block" command="toggleNode.insert"><SquareChevronDown /></CommandButton>
      </ButtonGroup>
      <ButtonGroup>
        <LinkButton />
        <TableButton />
        <EmojiButton />
        <MentionButton />
      </ButtonGroup>
      <ButtonGroup>
        <MediaButton kind="img" title="Image"><ImageIcon /></MediaButton>
        <MediaButton kind="video" title="Video"><Video /></MediaButton>
        <MediaButton kind="audio" title="Audio"><Music /></MediaButton>
        <MediaButton kind="file" title="File"><FileUp /></MediaButton>
      </ButtonGroup>
      <ButtonGroup>
        <LineHeightButton title="Line height" />
        <ListButton action="outdent" title="Decrease indent" />
        <ListButton action="indent" title="Increase indent" />
        <MoreMenu />
      </ButtonGroup>
      <ButtonGroup>
        <MarkButton type="highlight" title="Highlight"><Highlighter /></MarkButton>
        <CommentButton />
        <CommentCount />
        <SuggestionModeButton />
        <ModeButton v-model="readOnly" />
      </ButtonGroup>
    </Toolbar>
    <PlateContent class="editable" placeholder="Type something..." :spellcheck="false" :read-only="readOnly" />
    <FloatingToolbar />
    <SlashMenu />
    <MentionMenu />
    <BlockMenu />
  </Plate>
</template>

<style>
.editable {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 16px 64px 288px;
  border: none;
  outline: none;
  color: var(--foreground);
  font-family: var(--font-sans);
  font-size: 16px;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  cursor: text;
  caret-color: var(--foreground);
}

@media (min-width: 640px) {
  .editable {
    padding-left: max(64px, calc(50% - 350px));
    padding-right: max(64px, calc(50% - 350px));
  }
}

.editable p,
.editable .paragraph {
  margin: 0;
  padding: 4px 0;
}

.editable td .paragraph,
.editable th .paragraph {
  padding: 0;
}

.editable h1,
.editable h2,
.editable h3,
.editable h4,
.editable h5,
.editable h6 {
  position: relative;
  margin-right: 0;
  margin-left: 0;
  padding: 0;
  font-family: var(--font-sans);
  color: var(--foreground);
}

.editable h1 {
  margin-top: 1.6em;
  margin-bottom: 0.25rem;
  padding-bottom: 4px;
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.111;
}

.editable h2 {
  margin-top: 1.4em;
  margin-bottom: 0.2rem;
  padding-bottom: 1px;
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.333;
  letter-spacing: -0.025em;
}

.editable h3 {
  margin-top: 1em;
  margin-bottom: 0.2rem;
  padding-bottom: 1px;
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.025em;
}

.editable h4 {
  margin-top: 0.75em;
  margin-bottom: 0.15rem;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: -0.025em;
}

.editable h5 {
  margin-top: 0.75em;
  margin-bottom: 0.15rem;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: -0.025em;
}

.editable h6 {
  margin-top: 0.75em;
  margin-bottom: 0.15rem;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: -0.025em;
}

.editable a {
  color: var(--foreground);
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: currentColor;
  text-underline-offset: 4px;
}

.editable blockquote {
  margin: 4px 0;
  padding-left: 24px;
  border-left: 2px solid var(--border);
  font-style: italic;
}

.editable code {
  padding: 0.2em 0.3em;
  border-radius: 6px;
  background-color: var(--muted);
  font-family: var(--font-mono);
  font-size: 0.875em;
  white-space: pre-wrap;
}

.editable .code-block {
  margin: 4px 0;
  border-radius: 6px;
  background-color: oklch(0.97 0 0 / 0.5);
  overflow: hidden;
}

.editable .code-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px;
  border-bottom: 1px solid var(--border);
}

.editable .code-language {
  border: none;
  background: transparent;
  color: var(--muted-foreground);
  font-family: var(--font-sans);
  font-size: 12px;
  outline: none;
  cursor: pointer;
}

.editable .code-copy {
  padding: 2px 6px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--muted-foreground);
  font-size: 12px;
  cursor: pointer;
}

.editable .code-copy:hover {
  background: var(--muted);
  color: var(--foreground);
}

.editable .code-block pre {
  margin: 0;
  padding: 24px 16px 32px 32px;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 14px;
  line-height: 1.5;
  tab-size: 2;
}

.editable .code-block code {
  padding: 0;
  border-radius: 0;
  background: transparent;
  font-size: inherit;
}

.editable .code-block pre > code > div {
  min-height: 1.5em;
}

.editable kbd {
  display: inline-block;
  padding: 2px 6px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background-color: var(--muted);
  box-shadow: 0 1px 0 var(--border);
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.4;
}

.editable .mention {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 6px;
  background-color: var(--muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  vertical-align: baseline;
  cursor: pointer;
}

.editable .file {
  display: flex;
  align-items: center;
  gap: 4px;
  width: fit-content;
  margin: 1px 0;
  padding: 1px 2px;
  border-radius: 2px;
  color: inherit;
  text-decoration: none;
  cursor: pointer;
}

.editable .file:hover {
  background-color: var(--muted);
}

.editable .audio {
  width: 100%;
  height: 64px;
  margin-bottom: 4px;
}

.editable figure {
  margin: 10px 0;
}

.editable .image-wrapper {
  position: relative;
  display: block;
  max-width: 100%;
}

.editable .image-resize-handle {
  position: absolute;
  right: -4px;
  bottom: -4px;
  width: 12px;
  height: 12px;
  border: 2px solid var(--background);
  border-radius: 2px;
  background: var(--brand);
  cursor: nwse-resize;
  opacity: 0;
  transition: opacity 0.15s;
}

.editable .image-block:hover .image-resize-handle {
  opacity: 1;
}

.editable .media-caption {
  width: 100%;
  margin-top: 6px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--muted-foreground);
  font-family: inherit;
  font-size: 13px;
  text-align: inherit;
  outline: none;
}

.editable .media-caption::placeholder {
  color: var(--muted-foreground);
  opacity: 0.7;
}

.editable img {
  display: block;
}

.editable table {
  width: 100%;
  margin: 16px 0;
  border-collapse: collapse;
  table-layout: fixed;
}

.editable th,
.editable td {
  min-width: 1em;
  padding: 8px;
  border: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}

.editable th {
  background-color: var(--muted);
  font-weight: 600;
}

.editable td p,
.editable th p {
  padding: 0;
}

.editable .toc {
  margin-bottom: 4px;
}

.editable .toc ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.editable .toc a {
  display: block;
  padding: 6px 2px;
  border-radius: 4px;
  color: var(--muted-foreground);
  font-weight: 500;
  text-decoration: underline;
  text-decoration-thickness: 0.5px;
  text-underline-offset: 4px;
}

.editable .toc a:hover {
  background-color: var(--accent);
  color: var(--foreground);
}

.editable .suggestion {
  border-radius: 2px;
}

.editable mark {
  padding: 0 2px;
  border-radius: 2px;
  background-color: var(--highlight);
  color: inherit;
}

.editable .callout {
  display: flex;
  gap: 10px;
  margin: 8px 0;
  padding: 16px 16px 16px 12px;
  border-radius: 4px;
}

.editable .callout-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.editable .callout-content {
  flex: 1 1 auto;
  min-width: 0;
}

.editable .toggle-block {
  position: relative;
  padding-left: 24px;
}

.editable .toggle-button {
  position: absolute;
  top: 4px;
  left: -2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--muted-foreground);
  cursor: pointer;
}

.editable .toggle-button:hover {
  background: var(--muted);
}

.editable .toggle-chevron {
  width: 16px;
  height: 16px;
  transition: transform 0.15s;
}

.editable .column-group {
  display: flex;
  gap: 16px;
  margin: 8px 0;
}

.editable .column-item {
  flex: 1 1 0;
  min-width: 0;
}

.editable .date-node {
  display: inline-flex;
  vertical-align: baseline;
}

.editable .date-input {
  padding: 1px 4px;
  border: none;
  border-radius: 4px;
  background: var(--muted);
  color: inherit;
  font: inherit;
  font-size: 0.95em;
}

.editable .equation-block {
  margin: 8px 0;
  padding: 8px 12px;
  border-radius: 4px;
  background: oklch(0.97 0 0 / 0.5);
  text-align: center;
  cursor: pointer;
}

.editable .inline-equation {
  display: inline-block;
  padding: 0 2px;
  cursor: pointer;
}

.editable .equation-placeholder {
  color: var(--muted-foreground);
  font-size: 13px;
}

.editable .footnote-ref {
  color: var(--brand);
  font-size: 12px;
  vertical-align: super;
  cursor: pointer;
}

.editable .footnote-definition {
  display: flex;
  gap: 8px;
  margin: 4px 0;
  padding-top: 4px;
  border-top: 1px dashed var(--border);
  font-size: 0.9em;
}

.editable .footnote-index {
  color: var(--muted-foreground);
}

.editable .footnote-content {
  flex: 1 1 auto;
}

.editable hr {
  height: 1px;
  margin: 16px 0;
  border: none;
  background: var(--border);
}

.editable input[type='checkbox'] {
  width: 15px;
  height: 15px;
  accent-color: var(--foreground);
}

.editable [data-slate-placeholder] {
  color: var(--muted-foreground);
  opacity: 0.8;
  font-style: normal;
}
</style>

