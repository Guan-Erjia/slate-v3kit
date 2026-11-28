<script setup lang="ts">
import { KEYS, Plate, PlateContent } from './plate';
import { createAppEditor } from './plate/editor/create-editor';
import { initialChildren } from './utils/initial-children';
import Toolbar from './ui/Toolbar.vue';
import Undo from './ui/history/Undo.vue';
import Redo from './ui/history/Redo.vue';
import ButtonGroup from './ui/ButtonGroup.vue';
import MarkButton from './ui/MarkButton.vue';
import BlockButton from './ui/BlockButton.vue';

const editor = createAppEditor(initialChildren as any);
</script>

<template>
  <Plate :editor="editor">
    <Toolbar>
      <ButtonGroup>
        <Undo />
        <Redo />
      </ButtonGroup>
      <ButtonGroup>
        <MarkButton :type="KEYS.bold" title="Bold (Ctrl/Cmd+B)">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 4h8a4 4 0 0 1 0 8H6z" />
            <path d="M6 12h9a4 4 0 0 1 0 8H6z" />
          </svg>
        </MarkButton>
        <MarkButton :type="KEYS.italic" title="Italic (Ctrl/Cmd+I)">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="19" x2="10" y1="4" y2="4" />
            <line x1="14" x2="5" y1="20" y2="20" />
            <line x1="15" x2="9" y1="4" y2="20" />
          </svg>
        </MarkButton>
        <MarkButton :type="KEYS.underline" title="Underline (Ctrl/Cmd+U)">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 4v6a6 6 0 0 0 12 0V4" />
            <line x1="4" x2="20" y1="20" y2="20" />
          </svg>
        </MarkButton>
        <MarkButton :type="KEYS.strikethrough" title="Strikethrough">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M16 4H9a3 3 0 0 0-2.83 4" />
            <path d="M14 12a4 4 0 0 1 0 8H6" />
            <line x1="4" x2="20" y1="12" y2="12" />
          </svg>
        </MarkButton>
        <MarkButton :type="KEYS.code" title="Inline code (Ctrl/Cmd+E)">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </MarkButton>
      </ButtonGroup>
      <ButtonGroup>
        <BlockButton :type="KEYS.p" title="Paragraph">P</BlockButton>
        <BlockButton :type="KEYS.h1" title="Heading 1">H1</BlockButton>
        <BlockButton :type="KEYS.h2" title="Heading 2">H2</BlockButton>
        <BlockButton :type="KEYS.h3" title="Heading 3">H3</BlockButton>
        <BlockButton :type="KEYS.blockquote" title="Blockquote">Quote</BlockButton>
      </ButtonGroup>
    </Toolbar>
    <PlateContent class="editable" placeholder="Type something..." :spellcheck="false" />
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

.editable [data-slate-placeholder] {
  color: var(--muted-foreground);
  opacity: 0.8;
  font-style: normal;
}
</style>
