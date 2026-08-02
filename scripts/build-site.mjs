import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const docsDir = path.join(root, 'docs');
const chaptersDir = path.join(docsDir, 'chapters');
const siteDir = path.join(root, 'site');

const chapters = [
  ['ch01-architecture.md', '第 1 章 · 从 Cargo workspace 到 goose Runtime'],
  ['ch02-agent-loop.md', '第 2 章 · Agent Loop——goose 的心跳'],
  ['ch03-providers.md', '第 3 章 · Provider 与模型'],
  ['ch04-messages-sessions.md', '第 4 章 · 消息、可见性与会话'],
  ['ch05-mcp-tools.md', '第 5 章 · MCP 与工具系统'],
  ['ch06-security.md', '第 6 章 · 权限与安全'],
  ['ch07-context.md', '第 7 章 · 上下文工程'],
  ['ch08-recipes-skills.md', '第 8 章 · Recipe、Skill 与 Scheduler'],
  ['ch09-surfaces.md', '第 9 章 · ACP、SDK、CLI 与 Desktop'],
  ['ch10-operations.md', '第 10 章 · 配置、观测与测试'],
];

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function inline(value) {
  let text = escapeHtml(value);
  text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return text;
}

function markdownToHtml(markdown) {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n');
  const out = [];
  let inCode = false;
  let codeLang = '';
  let code = [];
  let list = null;
  let table = false;

  const closeList = () => {
    if (list) { out.push(`</${list}>`); list = null; }
  };
  const flushCode = () => {
    if (inCode) {
      out.push(`<pre><code class="language-${escapeHtml(codeLang)}">${escapeHtml(code.join('\n'))}</code></pre>`);
      inCode = false; code = []; codeLang = '';
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('```')) {
      if (inCode) flushCode();
      else {
        closeList();
        codeLang = line.slice(3).trim();
        if (codeLang === 'mermaid') {
          const mermaid = [];
          i += 1;
          while (i < lines.length && !lines[i].startsWith('```')) { mermaid.push(lines[i]); i += 1; }
          out.push(`<pre class="mermaid">${escapeHtml(mermaid.join('\n'))}</pre>`);
        } else inCode = true;
      }
      continue;
    }
    if (inCode) { code.push(line); continue; }
    if (/^\|/.test(line)) {
      if (/^\|\s*[-:]+/.test(line)) { table = true; continue; }
      if (!table) { out.push(`<table><tbody>`); table = true; }
      const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const tag = out.at(-1)?.endsWith('</thead>') || out.at(-1)?.includes('<thead>') ? 'td' : 'td';
      out.push(`<tr>${cells.map((c) => `<${tag}>${inline(c)}</${tag}>`).join('')}</tr>`);
      continue;
    }
    if (table) { out.push('</tbody></table>'); table = false; }
    if (!line.trim()) { closeList(); continue; }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) { closeList(); const level = heading[1].length; out.push(`<h${level}>${inline(heading[2])}</h${level}>`); continue; }
    if (/^---+$/.test(line.trim())) { closeList(); out.push('<hr>'); continue; }
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+\.\s+(.+)$/);
    if (bullet || ordered) {
      const kind = bullet ? 'ul' : 'ol';
      if (list !== kind) { closeList(); out.push(`<${kind}>`); list = kind; }
      out.push(`<li>${inline((bullet || ordered)[1])}</li>`); continue;
    }
    if (line.startsWith('> ')) { closeList(); out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`); continue; }
    closeList();
    out.push(`<p>${inline(line)}</p>`);
  }
  flushCode(); closeList(); if (table) out.push('</tbody></table>');
  return out.join('\n');
}

function layout(title, body, active = '') {
  const nav = chapters.map(([file, label], index) => {
    const slug = file.replace('.md', '.html');
    const current = slug === active ? ' aria-current="page"' : '';
    return `<a${current} href="${slug}"><span>${String(index + 1).padStart(2, '0')}</span>${label.replace(/^第 \d+ 章 · /, '')}</a>`;
  }).join('');
  const docsHref = active ? '../docs/' : 'docs/';
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)} · goose 源码拆解</title><meta name="description" content="goose 1.45.0 源码架构拆解">
<link rel="stylesheet" href="style.css"><script type="module">import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs'; mermaid.initialize({startOnLoad:true,theme:'neutral'});</script>
</head><body><header class="top"><a class="brand" href="index.html">goose<span>/</span>source-notes</a><a class="upstream" href="https://github.com/aaif-goose/goose">upstream ↗</a></header>
<div class="shell"><aside><div class="eyebrow">RUNTIME FIELD GUIDE</div><h2>章节目录</h2><nav>${nav}</nav><a class="download" href="${docsHref}">Markdown 原稿 →</a></aside><main><div class="crumb">goose · version 1.45.0 · Rust 1.94.1</div>${body}<footer><a href="index.html">← 返回总览</a><a href="https://github.com/aaif-goose/goose">查看上游源码 ↗</a></footer></main></div></body></html>`;
}

fs.rmSync(siteDir, { recursive: true, force: true });
fs.mkdirSync(siteDir, { recursive: true });
fs.copyFileSync(path.join(root, 'site-assets.css'), path.join(siteDir, 'style.css'));
fs.cpSync(docsDir, path.join(siteDir, 'docs'), { recursive: true });
const indexMarkdown = fs.readFileSync(path.join(docsDir, '00-index.md'), 'utf8');
fs.writeFileSync(path.join(siteDir, 'index.html'), layout('总览', markdownToHtml(indexMarkdown)));
for (const [file, label] of chapters) {
  const html = layout(label, markdownToHtml(fs.readFileSync(path.join(chaptersDir, file), 'utf8')), file.replace('.md', '.html'));
  fs.writeFileSync(path.join(siteDir, file.replace('.md', '.html')), html);
}
fs.writeFileSync(path.join(siteDir, '.nojekyll'), '');
fs.writeFileSync(path.join(siteDir, '404.html'), layout('页面不存在', '<h1>页面不存在</h1><p>返回 <a href="index.html">总览</a>。</p>'));
console.log(`Built ${chapters.length + 1} pages in ${siteDir}`);
