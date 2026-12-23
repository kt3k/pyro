// URL に ?debug を付けると、すべての世界と問題が開いた状態で見られる。保存データは読み書きしない
export const DEBUG = typeof location === 'object' && new URLSearchParams(location.search).has('debug');
