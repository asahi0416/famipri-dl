const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, 'bookmarklet', 'bookmarklet.js');
const rawCode = fs.readFileSync(srcPath, 'utf8');

// 簡易的なMinify（コメント削除、不要な空白や改行の除去）
let minified = rawCode
    // 複数行コメント削除
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // 1行コメント削除（URLのhttp://などは巻き込まないように注意）
    .replace(/(^|[^:])\/\/[^'\n\r]*$/gm, '$1')
    // 改行をスペースに
    .replace(/\r?\n\s*/g, ' ')
    // 余分なスペースの圧縮
    .replace(/\s{2,}/g, ' ')
    .trim();

// javascript: プレフィックスを付加
const bookmarkletUrl = `javascript:${encodeURI(minified)}`;

// bookmarklet.min.js に保存
fs.writeFileSync(path.join(__dirname, 'bookmarklet', 'bookmarklet.min.js'), bookmarkletUrl, 'utf8');

// setup.template.html から setup.html を生成
const templatePath = path.join(__dirname, 'bookmarklet', 'setup.template.html');
const templateHtml = fs.readFileSync(templatePath, 'utf8');
const setupHtml = templateHtml.replace(/BOOKMARKLET_CODE_PLACEHOLDER/g, bookmarkletUrl);

fs.writeFileSync(path.join(__dirname, 'bookmarklet', 'setup.html'), setupHtml, 'utf8');
fs.writeFileSync(path.join(__dirname, '登録・使い方案内.html'), setupHtml, 'utf8');

console.log('Build completed successfully!');
console.log('Bookmarklet length:', bookmarkletUrl.length);
