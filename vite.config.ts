import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  base: './',                                        // GitHub Pages では /pyro/ の下に置かれるので、相対パスで読み込む
  define: { __DEV__: String(command === 'serve') },  // cell のイベント記録は、手元で動かすときだけ出す
}));
