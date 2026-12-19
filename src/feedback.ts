import * as Haptics from "expo-haptics";
import * as N from "expo-notifications";
import { Platform } from "react-native";
const channel = "rest";
let queue = Promise.resolve();
export async function optIn() {
  try {
    if (Platform.OS === "android")
      await N.setNotificationChannelAsync(channel, {
        name: "Rest reminders",
        importance: N.AndroidImportance.DEFAULT,
        sound: null,
        enableVibrate: false,
      });
    return (await N.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}
export function schedule(end?: number) {
  queue = queue
    .then(async () => {
      await N.cancelAllScheduledNotificationsAsync();
      if (end && end > Date.now() && (await N.getPermissionsAsync()).granted)
        await N.scheduleNotificationAsync({
          content: {
            title: "Rest complete",
            body: "Ready for the next set",
            sound: false,
          },
          trigger: {
            type: N.SchedulableTriggerInputTypes.DATE,
            date: new Date(end),
            channelId: channel,
          },
        });
    })
    .catch(() => {});
}
export function buzz(end: boolean) {
  void (
    end
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  ).catch(() => {});
}
