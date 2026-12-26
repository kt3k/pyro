// スマホアプリの殻(app/ios、app/android)とのやりとり。gawa の橋を渡る。ブラウザで開いたときは橋がなく、何もしない。
// WebView の保存領域は端末に消されることがあるので、進み具合をアプリ自身の領域にも控えておく
import { createBridge } from '@kt3k/gawa';

type Methods = {
  'save.put': (p: { json: string }) => void;
  'save.get': () => string | null;
};
const host = createBridge<Methods>();

export const keep = (json: string) => { if (host.available) host.call('save.put', { json }).catch(e => console.error('save.put', e)); };
// 控えを読む。橋がなければ null。返事が来なくても、ゲームは始める
export async function recover(): Promise<string | null> {
  if (!host.available) return null;
  try { return await Promise.race([host.call('save.get'), new Promise<null>(done => setTimeout(done, 1500, null))]); } catch { return null; }
}
