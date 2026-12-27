// 牌の表現。id=0..135（天鳳と同じ）、type=id>>2 で 0..33（萬0-8 筒9-17 索18-26 東南西北27-30 白發中31-33）
export const HONOR_NAMES = ["東", "南", "西", "北", "白", "發", "中"];
export const typeOf = (id) => id >> 2;
export const isRedId = (id, aka) => aka && (id === 16 || id === 52 || id === 88);
export const tileName = (t) => (t >= 27 ? HONOR_NAMES[t - 27] : `${(t % 9) + 1}${"萬筒索"[(t / 9) | 0]}`);
export const isYaochu = (t) => t >= 27 || t % 9 === 0 || t % 9 === 8;
export function countsOf(ids) {
  const c = new Array(34).fill(0);
  for (const id of ids) c[id >> 2]++;
  return c;
}
export function doraOf(ind) {
  if (ind < 27) return ((ind / 9) | 0) * 9 + (((ind % 9) + 1) % 9);
  if (ind < 31) return 27 + ((ind - 27 + 1) % 4);
  return 31 + ((ind - 31 + 1) % 3);
}
export const sortIds = (ids) => [...ids].sort((a, b) => a - b);
