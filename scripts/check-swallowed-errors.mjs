// 防再發：src/ 內的 catch / .catch() 必須記錄、往外拋，或以「silent-ok: 原因」註解說明。
// BC_i18n.js 為外部同步檔，不檢查。
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'acorn';

const reports = node => {
    if (!node || typeof node.type !== 'string') return false;
    if (node.type === 'ThrowStatement') return true;
    if (node.type === 'CallExpression') {
        const { callee } = node;
        if (['warnOnce', 'fail'].includes(callee.name)) return true;
        if (callee.object?.name === 'console' && ['warn', 'error'].includes(callee.property.name)) return true;
    }
    return Object.values(node).some(v => Array.isArray(v) ? v.some(reports) : reports(v));
};

const problems = [];
for (const name of readdirSync('src', { recursive: true })) {
    const file = `src/${name.replaceAll('\\', '/')}`;
    if (!file.endsWith('.js') || file.endsWith('/BC_i18n.js')) continue;
    const source = readFileSync(file, 'utf8');
    const visit = node => {
        if (!node || typeof node.type !== 'string') return;
        let handler = null;
        if (node.type === 'CatchClause') handler = node.body;
        if (node.type === 'CallExpression' && node.callee.property?.name === 'catch') {
            const arg = node.arguments[0];
            if (arg?.type.endsWith('FunctionExpression')) handler = arg;
        }
        if (handler && !reports(handler) && !source.slice(handler.start, handler.end).includes('silent-ok:'))
            problems.push(`${file}:${source.slice(0, handler.start).split('\n').length}`);
        Object.values(node).forEach(v => Array.isArray(v) ? v.forEach(visit) : visit(v));
    };
    visit(parse(source, { ecmaVersion: 'latest', sourceType: 'module' }));
}
if (problems.length) {
    console.error(`Silently swallowed errors:\n${problems.join('\n')}`);
    process.exit(1);
}
console.log('No unexplained silent catch in src/.');
