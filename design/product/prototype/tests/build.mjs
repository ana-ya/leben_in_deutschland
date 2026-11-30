import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const K = '<design-workspace>/lid/project';
const r = await build({ entryPoints: ['src/app.jsx'], bundle: true, format: 'iife', write: false, jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', target: 'es2020', minify: true, charset: 'utf8' });
const app = r.outputFiles[0].text;
const read = (p) => readFileSync(p, 'utf8');
const guard = (s, name) => { if (/<\/script/i.test(s)) throw new Error('</script in ' + name); return s; };
const bundleCss = read(K + '/components/bundle.css');
const imp = bundleCss.match(/^@import url\([^)]*\);/)[0];
const fav = read('src/brand.js').match(/FAVICON = '([^']+)'/)[1];
const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#1B2A4A">
<title>Leben in Deutschland</title>
<link rel="icon" href="${fav}">
<style>${imp}</style>
<style>${read(K + '/tokens.css')}</style>
<style>${bundleCss.replace(imp, '')}</style>
<style>${read('src/app.css')}</style>
</head>
<body>
<div id="root"></div>
<script>${guard(read('<design-workspace>/render/react.js'), 'react')}</script>
<script>${guard(read('<design-workspace>/render/react-dom.js'), 'react-dom')}</script>
<script>${guard(read(K + '/components/bundle.js'), 'klar')}</script>
<script>${guard(app, 'app')}</script>
</body>
</html>
`;
writeFileSync('dist/index.html', html);
console.log('bytes', html.length);
