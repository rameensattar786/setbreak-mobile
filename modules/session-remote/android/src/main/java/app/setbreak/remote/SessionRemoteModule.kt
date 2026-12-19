package app.setbreak.remote

import android.app.NotificationManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.service.notification.NotificationListenerService
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// Deliberately no notification callbacks. Only MediaSessionManager is queried.
class Access : NotificationListenerService()

class SessionRemoteModule : Module() {
  private val ctx: Context get() = requireNotNull(appContext.reactContext)
  private val manager get() = requireNotNull(ctx.getSystemService(MediaSessionManager::class.java))
  private val listener get() = ComponentName(ctx, Access::class.java)
  private val handler = Handler(Looper.getMainLooper())
  private val players = mapOf("com.spotify.music" to "Spotify", "com.google.android.apps.youtube.music" to "YouTube Music")
  private val actions = mapOf("play" to PlaybackState.ACTION_PLAY, "pause" to PlaybackState.ACTION_PAUSE,
    "previous" to PlaybackState.ACTION_SKIP_TO_PREVIOUS, "next" to PlaybackState.ACTION_SKIP_TO_NEXT)
  private var bound = emptyList<MediaController>()
  private var observing = false
  private fun access(): Boolean = if (android.os.Build.VERSION.SDK_INT >= 27)
    requireNotNull(ctx.getSystemService(NotificationManager::class.java)).isNotificationListenerAccessGranted(listener)
    else Settings.Secure.getString(ctx.contentResolver, "enabled_notification_listeners")?.split(':')?.contains(listener.flattenToString()) == true

  private fun sessions() = manager.getActiveSessions(listener)
    .filter { players.containsKey(it.packageName) }.distinctBy { it.packageName }

  private fun supported(c: MediaController): List<String> {
    val flags = c.playbackState?.actions ?: 0L
    return actions.filterValues { (flags and it) != 0L }.keys.toList()
  }
  private fun signal() = sendEvent("onChange", emptyMap<String, Any>())
  private val callback = object : MediaController.Callback() {
    override fun onPlaybackStateChanged(state: PlaybackState?) { signal() }
    override fun onMetadataChanged(metadata: MediaMetadata?) { signal() }
    override fun onSessionDestroyed() { signal() }
  }
  private val changed = MediaSessionManager.OnActiveSessionsChangedListener { signal() }
  private fun clear() {
    bound.forEach { it.unregisterCallback(callback) }
    bound = emptyList()
    if (observing) runCatching { manager.removeOnActiveSessionsChangedListener(changed) }
    observing = false
  }
  @Synchronized private fun snapshot(): Map<String, Any> {
    try {
      if (access()) {
        if (!observing) {
          manager.addOnActiveSessionsChangedListener(changed, listener, handler)
          observing = true
        }
        val live = sessions()
        if (live.map { it.sessionToken } != bound.map { it.sessionToken }) {
          bound.forEach { it.unregisterCallback(callback) }
          bound = live
          bound.forEach { it.registerCallback(callback, handler) }
        }
        return mapOf("access" to true, "players" to live.map { c ->
          val m = c.metadata
          mapOf("name" to players.getValue(c.packageName),
            "title" to m?.getString(MediaMetadata.METADATA_KEY_TITLE),
            "artist" to m?.getString(MediaMetadata.METADATA_KEY_ARTIST),
            "art" to m?.description?.iconUri?.takeIf { it.scheme == "content" }?.toString(),
            "playing" to (c.playbackState?.state == PlaybackState.STATE_PLAYING),
            "commands" to supported(c))
        })
      }
    } catch (_: SecurityException) { /* revoked */ }
    clear()
    return mapOf("access" to false, "players" to emptyList<Any>())
  }
  override fun definition() = ModuleDefinition {
    Name("SessionRemote")
    Events("onChange")
    AsyncFunction("read") { snapshot() }
    AsyncFunction("requestAccess") {
      ctx.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
    AsyncFunction("command") { provider: String, command: String ->
      runCatching {
        check(access())
        val c = sessions().first { players[it.packageName] == provider }
        check(command in supported(c))
        when(command) {
          "play" -> c.transportControls.play()
          "pause" -> c.transportControls.pause()
          "previous" -> c.transportControls.skipToPrevious()
          "next" -> c.transportControls.skipToNext()
        }
        true
      }.getOrDefault(false)
    }
    OnDestroy { clear() }
  }
}
