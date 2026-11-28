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
        <MarkButton :type="KEYS.bold" title="Bold (Ctrl/Cmd+B)"><strong>B</strong></MarkButton>
        <MarkButton :type="KEYS.italic" title="Italic (Ctrl/Cmd+I)"><em>I</em></MarkButton>
        <MarkButton :type="KEYS.underline" title="Underline (Ctrl/Cmd+U)"><u>U</u></MarkButton>
        <MarkButton :type="KEYS.strikethrough" title="Strikethrough"><s>S</s></MarkButton>
        <MarkButton :type="KEYS.code" title="Inline code"><code>&lt;/&gt;</code></MarkButton>
      </ButtonGroup>
      <ButtonGroup>
        <BlockButton :type="KEYS.p" title="Paragraph">P</BlockButton>
        <BlockButton :type="KEYS.h1" title="Heading 1">H1</BlockButton>
        <BlockButton :type="KEYS.h2" title="Heading 2">H2</BlockButton>
        <BlockButton :type="KEYS.h3" title="Heading 3">H3</BlockButton>
        <BlockButton :type="KEYS.blockquote" title="Blockquote">Quote</BlockButton>
      </ButtonGroup>
    </Toolbar>
    <PlateContent class="editable" />
  </Plate>
</template>

<style>
.editable {
  height: 100%;
  width: 100%;
  margin: 0 auto;
  box-sizing: border-box;
  outline: none;
  padding-inline: max(64px, 50% - 350px);
  padding-top: 16px;
  padding-bottom: 20vh;
  position: relative;
}

.editable a {
  text-decoration: underline;
  text-decoration-color: black;
  text-underline-offset: 4px;
}

.editable .mention {
  padding: 2px 6px;
  background-color: hsl(240 4.8% 95.9%);
  display: inline-block;
  border-radius: 6px;
}

.editable .file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  color: inherit;
  text-decoration: none;
}

.editable .file:hover {
  background-color: hsl(240 4.8% 90%);
}

.editable .audio {
  width: 100%;
  margin-top: 8px;
}

.editable kbd {
  padding: 2px 6px;
  border: 1px solid rgb(228, 228, 231);
  border-radius: 4px;
  background-color: rgb(244, 244, 245);
  font-family: monospace;
  font-size: 14px;
  line-height: 20px;
}

.editable table {
  border-collapse: collapse;
  width: 100%;
}

.editable th,
.editable td {
  border: 1px solid rgb(228, 228, 231);
  padding: 8px 12px;
  text-align: left;
  vertical-align: top;
}

.editable th {
  background-color: rgb(244, 244, 245);
  font-weight: 600;
}

.editable blockquote {
  margin: 12px 0;
  padding-left: 16px;
  border-left: 3px solid rgb(228, 228, 231);
  color: rgb(82, 82, 91);
}

.editable .toc {
  margin: 8px 0 16px;
}
</style>
