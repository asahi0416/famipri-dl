const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, 'bookmarklet', 'bookmarklet.js');
const rawCode = fs.readFileSync(srcPath, 'utf8');

// 1. ルート直下に famipri.js としてコピー（Web配信・自動更新用）
fs.writeFileSync(path.join(__dirname, 'famipri.js'), rawCode, 'utf8');

// 2. 簡易Minify
let minified = rawCode
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^'\n\r]*$/gm, '$1')
    .replace(/\r?\n\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

const bookmarkletUrl = `javascript:${encodeURI(minified)}`;

// bookmarklet.min.js に保存
fs.writeFileSync(path.join(__dirname, 'bookmarklet', 'bookmarklet.min.js'), bookmarkletUrl, 'utf8');

// 3. setup.template.html から index.html と setup.html を生成
const templatePath = path.join(__dirname, 'bookmarklet', 'setup.template.html');
const templateHtml = fs.readFileSync(templatePath, 'utf8');
const setupHtml = templateHtml.replace(/BOOKMARKLET_OFFLINE_CODE_PLACEHOLDER/g, bookmarkletUrl);

// GitHub Pages / Vercel のトップページとして index.html を配置
fs.writeFileSync(path.join(__dirname, 'index.html'), setupHtml, 'utf8');
fs.writeFileSync(path.join(__dirname, 'bookmarklet', 'setup.html'), setupHtml, 'utf8');
fs.writeFileSync(path.join(__dirname, '登録・使い方案内.html'), setupHtml, 'utf8');

console.log('Build completed successfully!');
console.log('- famipri.js created (for Web hosting / GitHub Pages / Vercel)');
console.log('- index.html created (Web top page)');
console.log('- bookmarklet.min.js updated');
