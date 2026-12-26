// 動いているアプリの WebView に、デバッグ用の口からつなぐ。タイトルが開き、進み具合の控えを書いて読めることを確かめる
import { execSync } from 'node:child_process';

const id = 'io.github.kt3kstudio.pyro', sh = c => execSync(c, { encoding: 'utf8', timeout: 20000 }).trim();
sh(`adb forward tcp:9333 localabstract:webview_devtools_remote_${sh(`adb shell pidof ${id}`)}`);
const [page] = await (await fetch('http://127.0.0.1:9333/json')).json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((done, fail) => { ws.onopen = done; ws.onerror = fail; });
let n = 0;
// CI の描画はソフトウェアなので遅い。返事は気長に待つ
const run = expression => new Promise((done, fail) => {
  const me = ++n;
  setTimeout(fail, 100000, new Error(`no answer: ${expression.slice(0, 60)}`));
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id === me) m.result?.exceptionDetails ? fail(new Error(JSON.stringify(m.result.exceptionDetails))) : done(m.result.result.value); });
  ws.send(JSON.stringify({ id: me, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
});
const until = async (what, expression) => {
  for (let k = 0; k < 40; k++) { if (await run(expression)) return console.log('ok', what); await new Promise(r => setTimeout(r, 1500)); }
  throw new Error(`never: ${what}`);
};
let call = 900000;                                         // ページが使う番号と重ならないように
const native = (method, params = null) => { const id = ++call; return `new Promise(done => { gawa.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id === ${id}) done(e.data); }); gawa.postMessage('${JSON.stringify({ gawa: 1, id, method, params })}'); })`; };
console.log(await run('[navigator.userAgent, location.href, navigator.languages, innerWidth, innerHeight, devicePixelRatio].join(" | ")'));
await until('the title is ready', `document.querySelector('#start') && !document.querySelector('#start').disabled`);
await until('fonts', `[...document.fonts].filter(f => f.status === 'loaded').length >= 2`);
console.log(await run(native('save.put', { json: 'kept' })));
const kept = await run(native('save.get'));
if (JSON.parse(kept).result !== 'kept') throw new Error(`save.get: ${kept}`);
console.log('ok the native save comes back');
ws.close();
