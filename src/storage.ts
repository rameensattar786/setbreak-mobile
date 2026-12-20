import { openDatabaseSync } from "expo-sqlite";
import { fresh, type State } from "./workout";
export const isDemo = false;
export function reset() {
  db.runSync("DELETE FROM snapshot WHERE id=1");
}
export function watchReset(_restart: () => void) {
  // The native app owns a single copy of this database.
  return undefined;
}
const db = openDatabaseSync("lifting.db");
db.execSync("PRAGMA journal_mode=WAL");
if (
  !db.getFirstSync<{ user_version: number }>("PRAGMA user_version")
    ?.user_version
) {
  db.withTransactionSync(() =>
    db.execSync(
      "CREATE TABLE snapshot(id INTEGER PRIMARY KEY, data TEXT NOT NULL); PRAGMA user_version=1",
    ),
  );
}
export function read(): State {
  const row = db.getFirstSync<{ data: string }>(
    "SELECT data FROM snapshot WHERE id=1",
  );
  return row ? JSON.parse(row.data) : fresh();
}
export function write(s: State) {
  db.runSync(
    "INSERT OR REPLACE INTO snapshot(id,data) VALUES(1,?)",
    JSON.stringify(s),
  );
}
