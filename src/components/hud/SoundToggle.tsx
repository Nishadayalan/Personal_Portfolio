"use client";
/** Speaker toggle (off by default; the choice is remembered). Used by both HUDs. */
import { useAppStore } from "@/store/useAppStore";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";
import { markUserToggledSound } from "@/components/AudioBoot";

export function SoundToggle() {
  const sound = useAppStore((s) => s.sound);
  const setSound = useAppStore((s) => s.setSound);
  return (
    <button
      type="button"
      className="hud__sound"
      aria-pressed={sound}
      title={sound ? "Sound on: music + effects" : "Sound off"}
      onClick={() => {
        markUserToggledSound();
        setSound(!sound);
      }}
    >
      <PixelIcon name={sound ? "sound" : "mute"} size={24} />
      <span className="sr-only">{sound ? "Turn sound off" : "Turn sound on (music and effects)"}</span>
    </button>
  );
}
