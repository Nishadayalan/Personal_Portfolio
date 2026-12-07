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
    audio.theme(useAppStore.getState().theme);

    // Sound remembered as "on" from an earlier visit: browsers only allow audio after the
    // visitor interacts, so start on their first click / key press (not during page load).
    let armed = false;
    const startOnGesture = () => {
      disarm();
      if (useAppStore.getState().sound) void audio.setEnabled(true);
    };
    const arm = () => {
      if (armed) return;
      armed = true;
      window.addEventListener("pointerdown", startOnGesture, { once: true });
      window.addEventListener("keydown", startOnGesture, { once: true });
    };
    const disarm = () => {
      armed = false;
      window.removeEventListener("pointerdown", startOnGesture);
      window.removeEventListener("keydown", startOnGesture);
    };
    if (useAppStore.getState().sound) arm();

    const unsub = useAppStore.subscribe((now, prev) => {
      if (now.sound !== prev.sound) {
        if (now.sound && !userToggled)
          arm(); // restored from storage (no click yet)
        else {
          disarm();
          void audio.setEnabled(now.sound, now.sound && userToggled);
        }
        userToggled = false;
      }
      if (now.theme !== prev.theme) audio.theme(now.theme);
      if (now.mode !== prev.mode && now.mode === "read") audio.area("read");
      if (now.openModal !== prev.openModal) audio.duck(now.openModal !== null);
    });
    return () => {
      disarm();
      unsub();
    };
  }, []);
  return null;
}
