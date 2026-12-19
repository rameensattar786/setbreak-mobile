import { remote, type Player, type Command } from "../src/player";
// Run in a development build with both providers individually. Checks the real
// session after dispatch and returns no metadata to the log.
export async function probe(provider: Player["name"], key: Command) {
  const read = async () =>
    (await remote?.read())?.players.find((p) => p.name === provider);
  const before = await read();
  if (!before?.commands.includes(key)) return "Unavailable";
  if (!(await remote?.command(provider, key))) return "Rejected";
  await new Promise((r) => setTimeout(r, 1800));
  const after = await read();
  if (!after) return "Disconnected";
  return (
    key === "play" || key === "pause"
      ? before.playing !== after.playing && after.playing === (key === "play")
      : before.title !== after.title
  )
    ? "Changed"
    : "Unconfirmed";
}
