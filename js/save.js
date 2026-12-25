export function read(k, f) {
  try {
    return localStorage.getItem('pb.' + k) ?? f;
  } catch {
    return f;
  }
}
export function save(k, v) {
  try {
    localStorage.setItem('pb.' + k, v);
  } catch {}
}
