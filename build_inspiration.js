/* 生成「灵感面板」素材数据并写入 index.html
 *
 * 用法：在本文件夹下执行  node build_inspiration.js
 *   papers/*.txt   → INSPIRE_PAPERS（每个文件一套试卷，文件名即科目名）
 *   poems/*.txt    → INSPIRE_POEMS （按 "1. **篇名**" 的序号分篇）
 *   essays/*.txt   → INSPIRE_ESSAYS（每个文件一篇，文件名即篇名）
 * 素材文件均按纯文本读取（UTF-8），不改动内容，只做首尾去空白。
 */
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const htmlPath = path.join(dir, 'index.html');

const warnings = [];

function readText(p) {
  let s = fs.readFileSync(p, 'utf8');
  s = s.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return s;
}
function trimBlank(s) { return s.replace(/^[ \t\n]+/, '').replace(/[ \t\n]+$/, ''); }
function checkSafe(label, text) {
  if (text.includes('`')) warnings.push(label + ' 含反引号 ` ，已改用普通字符串');
  if (text.includes('${')) warnings.push(label + ' 含 ${ ，已改用普通字符串');
  if (text.includes('\uFFFD')) warnings.push(label + ' 含无法识别字符 U+FFFD');
}
function literal(text) {
  if (text.includes('`') || text.includes('${')) return JSON.stringify(text);
  return 'String.raw`' + text + '`';
}

/* ---- 试卷 ---- */
const PAPER_ORDER = ['语文', '数学', '英语', '物理', '化学', '生物', '政治', '历史', '地理'];
const paperFiles = fs.readdirSync(path.join(dir, 'papers')).filter(f => f.toLowerCase().endsWith('.txt'));
paperFiles.sort((a, b) => {
  const ia = PAPER_ORDER.indexOf(path.basename(a, path.extname(a)));
  const ib = PAPER_ORDER.indexOf(path.basename(b, path.extname(b)));
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'zh');
});
const papers = paperFiles.map(f => {
  const name = path.basename(f, path.extname(f));
  const text = trimBlank(readText(path.join(dir, 'papers', f)));
  checkSafe('papers/' + f, text);
  return { name, text };
});

/* ---- 古诗（按序号分篇） ---- */
const poemDir = path.join(dir, 'poems');
const poemFiles = fs.readdirSync(poemDir).filter(f => f.toLowerCase().endsWith('.txt'));
const poems = [];
poemFiles.forEach(f => {
  const text = readText(path.join(poemDir, f));
  const lines = text.split('\n');
  let cur = null;
  lines.forEach((line, i) => {
    const m = line.match(/^\s*(\d+)\s*[.．、]\s*\*\*(.+?)\*\*\s*$/);
    if (m) {
      if (cur) poems.push(cur);
      cur = { no: Number(m[1]), name: m[2].trim(), lines: [] };
    } else if (cur) {
      cur.lines.push(line);
    } else if (line.trim()) {
      warnings.push('poems/' + f + ' 第 ' + (i + 1) + ' 行不在任何序号之下：' + line.slice(0, 20));
    }
  });
  if (cur) poems.push(cur);
});
poems.forEach(p => {
  const body = trimBlank(p.lines.join('\n'));
  p.text = p.name + (body ? '\n' + body : '');
  checkSafe('poems/' + p.name, p.text);
  if (p.text.includes('**')) warnings.push('poems 第 ' + p.no + ' 篇正文里还留有 ** 标记');
});
const poemOut = poems.map(p => ({ name: p.name, text: p.text }));

/* ---- 文言文 ---- */
const essayFiles = fs.readdirSync(path.join(dir, 'essays')).filter(f => f.toLowerCase().endsWith('.txt'));
essayFiles.sort((a, b) => a.localeCompare(b, 'zh'));
const essays = essayFiles.map(f => {
  const name = path.basename(f, path.extname(f));
  const text = trimBlank(readText(path.join(dir, 'essays', f)));
  checkSafe('essays/' + f, text);
  return { name, text };
});

/* ---- 拼装代码块 ---- */
function items(arr) {
  return arr.map(o =>
    '  {\n    name: ' + JSON.stringify(o.name) + ',\n    text: ' + literal(o.text) + ',\n  },'
  ).join('\n');
}
const START = '/* >>> 灵感素材 开始（由 build_inspiration.js 生成，可直接手动编辑） >>> */';
const END = '/* <<< 灵感素材 结束 <<< */';
const block = START + '\n' +
  '/* ★★★★★ 在这里替换灵感素材（试卷 / 古诗 / 文言文） ★★★★★\n' +
  ' * · 试卷：INSPIRE_PAPERS —— 每套试卷一个 { name: 科目, text: 试卷全文 }\n' +
  ' * · 古诗：INSPIRE_POEMS  —— 每首一个 { name: 篇名, text: 标题行 + 诗文 }\n' +
  ' * · 文言文：INSPIRE_ESSAYS —— 每篇一个 { name: 篇名, text: 原文 }\n' +
  ' * · text 用 String.raw`...` 包住：换行、段落、LaTeX 反斜杠（如 \\(\\ce{H_{2}O}\\)）都会原样保留；\n' +
  ' *   不要删掉 String.raw，否则反斜杠会被当成转义符吃掉。\n' +
  ' * · 面板只读取下面这三个数组，增删条目、改文字后刷新页面即生效。\n' +
  ' * · 素材源文件在 papers/ poems/ essays/ 三个文件夹，改完可运行 node build_inspiration.js 重新生成。\n' +
  ' */\n' +
  '// 试卷素材：在这里替换试卷素材\n' +
  'const INSPIRE_PAPERS = [\n' + items(papers) + '\n];\n' +
  '// 古诗素材：在这里替换古诗素材\n' +
  'const INSPIRE_POEMS = [\n' + items(poemOut) + '\n];\n' +
  '// 文言文素材：在这里替换文言文素材\n' +
  'const INSPIRE_ESSAYS = [\n' + items(essays) + '\n];\n' +
  END + '\n';

let html = fs.readFileSync(htmlPath, 'utf8');
const si = html.indexOf(START);
const ei = html.indexOf(END);
if (si >= 0 && ei > si) {
  html = html.slice(0, si) + block + html.slice(ei + END.length + 1);
} else {
  const open = html.indexOf('<script>');
  if (open < 0) throw new Error('没找到 <script>');
  const at = open + '<script>'.length;
  html = html.slice(0, at) + '\n' + block + html.slice(at);
}
fs.writeFileSync(htmlPath, html, 'utf8');

console.log('试卷 ' + papers.length + ' 套：' + papers.map(p => p.name + '(' + p.text.length + '字)').join('、'));
console.log('古诗 ' + poemOut.length + ' 首：' + poemOut.map(p => p.name).join('、'));
console.log('文言文 ' + essays.length + ' 篇：' + essays.map(p => p.name + '(' + p.text.length + '字)').join('、'));
if (warnings.length) { console.log('需要留意：'); warnings.forEach(w => console.log('  - ' + w)); }
else { console.log('未发现乱码或无法识别的字符（无 U+FFFD、无反引号、无 ${）。'); }
