"use client";
/**
 * Keeps the audio engine in step with the app: sound on/off, time of day,
 * Read vs Explore, and ducking while a dialogue / modal is open.
 * Renders nothing; the audio engine itself only loads once sound is turned on.
 */
import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { audio } from "@/audio";

let userToggled = false;
/** the next sound change came from a click (play the "on" chime) */
export function markUserToggledSound() {
  userToggled = true;
}

export function AudioBoot() {
  useEffect(() => {
    const s = useAppStore.getState();
    audio.theme(s.theme);
    if (s.sound) void audio.setEnabled(true);
    return useAppStore.subscribe((now, prev) => {
      if (now.sound !== prev.sound) {
        void audio.setEnabled(now.sound, now.sound && userToggled);
        userToggled = false;
      }
      if (now.theme !== prev.theme) audio.theme(now.theme);
      if (now.mode !== prev.mode && now.mode === "read") audio.area("read");
      if (now.openModal !== prev.openModal) audio.duck(now.openModal !== null);
    });
  }, []);
  return null;
}
