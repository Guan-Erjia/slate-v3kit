<script setup lang="ts">
import { ref } from 'vue';
import {
  Bold,
  Code,
  Download,
  FileUp,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Music,
  Sparkles,
  SquareChevronDown,
  Strikethrough,
  Underline,
  Upload,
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
import CommentCount from './ui/CommentCount.vue';
import ModeButton from './ui/ModeButton.vue';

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
        <PlaceholderButton title="Export"><Download /></PlaceholderButton>
        <PlaceholderButton title="Import"><Upload /></PlaceholderButton>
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
        <PlaceholderButton title="Toggle block"><SquareChevronDown /></PlaceholderButton>
      </ButtonGroup>
      <ButtonGroup>
        <LinkButton />
        <TableButton />
        <EmojiButton />
        <MentionButton />
      </ButtonGroup>
      <ButtonGroup>
        <PlaceholderButton title="Image"><ImageIcon /></PlaceholderButton>
        <PlaceholderButton title="Video"><Video /></PlaceholderButton>
        <PlaceholderButton title="Audio"><Music /></PlaceholderButton>
        <PlaceholderButton title="File"><FileUp /></PlaceholderButton>
      </ButtonGroup>
      <ButtonGroup>
        <LineHeightButton title="Line height" />
        <ListButton action="outdent" title="Decrease indent" />
        <ListButton action="indent" title="Increase indent" />
        <MoreMenu />
      </ButtonGroup>
      <ButtonGroup>
        <MarkButton type="highlight" title="Highlight"><Highlighter /></MarkButton>
        <CommentCount />
        <ModeButton v-model="readOnly" />
      </ButtonGroup>
    </Toolbar>
    <PlateContent class="editable" placeholder="Type something..." :spellcheck="false" :read-only="readOnly" />
    <FloatingToolbar />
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
  padding: 32px 16px 32px 32px;
  border-radius: 6px;
  background-color: oklch(0.97 0 0 / 0.5);
  font-family: var(--font-mono);
  font-size: 14px;
  line-height: 1.5;
  overflow-x: auto;
  tab-size: 2;
}

.editable .code-block code {
  padding: 0;
  border-radius: 0;
  background: transparent;
  font-size: inherit;
}

.editable .code-block > div {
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

