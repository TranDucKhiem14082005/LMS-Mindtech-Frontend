import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { translate, translateParts } from '@mindtech/design-tokens/i18n.js';
import { expect, test } from 'vitest';
import en from '../src/i18n/en/index.js';

const { parse } = createRequire(import.meta.url)('@babel/parser');
const SRC = join(process.cwd(), 'src');
const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
// Tên ngôn ngữ viết bằng chính ngôn ngữ đó.
const ALLOWED = ['Tiếng Việt'];

const filesIn = (folder) => readdirSync(folder, { withFileTypes: true }).flatMap(({ name, parentPath, path }) => {
  const full = join(parentPath ?? path, name);
  if (name === 'i18n') return [];
  return /\.jsx?$/.test(name) ? [full] : name.includes('.') ? [] : filesIn(full);
});

const isTranslate = ({ type, callee }) => type === 'CallExpression' && ['t', 'rich'].includes(callee.name);
const textOf = ({ type, value }) => (type === 'StringLiteral' || type === 'JSXText' ? value : type === 'TemplateElement' ? value.cooked : null);

function scan() {
  const keys = new Set();
  const unwrapped = [];
  const visit = (node, file) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach((item) => visit(item, file));
    if (isTranslate(node)) {
      const [text, params] = node.arguments;
      if (text.type === 'StringLiteral') {
        const context = params?.properties?.find(({ key }) => key?.name === 'context')?.value.value;
        keys.add(context ? `${text.value}@${context}` : text.value);
      }
      return visit(params, file);
    }
    const text = textOf(node);
    if (text && VIETNAMESE.test(text) && !ALLOWED.includes(text)) unwrapped.push(`${file}:${node.loc.start.line} ${text.trim()}`);
    for (const [name, child] of Object.entries(node)) if (!['loc', 'extra', 'leadingComments', 'trailingComments', 'innerComments'].includes(name)) visit(child, file);
  };
  for (const file of filesIn(SRC)) visit(parse(readFileSync(file, 'utf8'), { sourceType: 'module', plugins: ['jsx'] }).program, file.slice(SRC.length + 1));
  return { keys: [...keys], unwrapped };
}

const { keys, unwrapped } = scan();
const slotsOf = (text) => [...new Set([...text.matchAll(/\{(\w+)/g)].map(([, name]) => name))].sort();

test('mọi chữ tiếng Việt trên giao diện đều đi qua t()', () => {
  expect(unwrapped).toEqual([]);
});

test('từ điển tiếng Anh đủ câu, không thừa câu', () => {
  expect(keys.filter((key) => !Object.hasOwn(en, key))).toEqual([]);
  expect(Object.keys(en).filter((key) => !keys.includes(key))).toEqual([]);
});

test('bản tiếng Anh giữ đủ chỗ điền và không còn chữ Việt', () => {
  const unit = (key) => !key.includes('{');
  const wrong = Object.entries(en).filter(([key, text]) => VIETNAMESE.test(text) || (String(slotsOf(key)) !== String(slotsOf(text)) && !(unit(key) && String(slotsOf(text)) === 'count')));
  expect(wrong).toEqual([]);
});

test('điền giá trị, số ít, số nhiều, ngữ cảnh và câu thiếu bản dịch', () => {
  const words = { '{count} bài': '{count} {count|lesson|lessons}', Lớp: 'Class', 'Lớp@grade': 'Grade' };
  expect([1, 2, 0].map((count) => translate(words, '{count} bài', { count }))).toEqual(['1 lesson', '2 lessons', '0 lessons']);
  expect([translate(words, 'Lớp'), translate(words, 'Lớp', { context: 'grade' }), translate(words, 'Lớp', { context: 'khác' })]).toEqual(['Class', 'Grade', 'Class']);
  expect([translate(null, 'Mở {name}', { name: '{x}' }), translate(words, 'Chưa dịch'), translate(words, 'Giữ {nguyên}')]).toEqual(['Mở {x}', 'Chưa dịch', 'Giữ {nguyên}']);
  expect(translateParts(null, 'Của {who} nhé', { who: 7 })).toEqual(['Của ', 7, ' nhé']);
});
