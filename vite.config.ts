import { defineConfig } from 'vite';

// GitHub Pages では /pyro/ の下に置かれるので、相対パスで読み込む
export default defineConfig({ base: './' });
