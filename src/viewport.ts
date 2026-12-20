import { useMemo } from "react";
import { Platform, useWindowDimensions } from "react-native";

// On desktop the phone has its own layout dimensions. Pointer deltas are
// measured in browser pixels, so undo the bezel's scale when aiming.
export function useViewport() {
  const { width, height, fontScale } = useWindowDimensions();
  return useMemo(() => {
    const root =
      Platform.OS === "web" && typeof document !== "undefined"
        ? document.getElementById("root")
        : null;
    if (!root?.clientWidth) return { width, height, fontScale, zoom: 1 };
    return {
      width: root.clientWidth,
      height: root.clientHeight,
      zoom: root.getBoundingClientRect().width / root.clientWidth,
      fontScale,
    };
  }, [width, height, fontScale]);
}
