import { requireOptionalNativeModule } from "expo";
export type Command = "play" | "pause" | "previous" | "next";
export type Player = {
  name: "Spotify" | "YouTube Music";
  title?: string;
  artist?: string;
  art?: string;
  playing: boolean;
  commands: Command[];
};
export type Playback = { access: boolean; players: Player[] };
export const remote = requireOptionalNativeModule<{
  read(): Promise<Playback>;
  requestAccess(): Promise<void>;
  command(name: string, key: Command): Promise<boolean>;
  addListener(event: "onChange", fn: () => void): { remove(): void };
}>("SessionRemote");
