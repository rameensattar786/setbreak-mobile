import { fresh, type State } from "./workout";
const key = "setbreak.v1";
export function read(): State {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fresh();
}
export function write(s: State) {
  localStorage.setItem(key, JSON.stringify(s));
}
