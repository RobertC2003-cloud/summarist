import { useEffect, useState } from "react";

export function useAudioDuration(audioLink?: string) {
  const [state, setState] = useState<{ link: string; duration: number } | null>(null);

  useEffect(() => {
    if (!audioLink) return;

    const link = audioLink;
    const audio = new Audio();
    audio.preload = "metadata";

    const handleLoaded = () => setState({ link, duration: audio.duration });
    audio.addEventListener("loadedmetadata", handleLoaded);
    audio.src = link;

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoaded);
      audio.src = "";
    };
  }, [audioLink]);

  return state && state.link === audioLink ? state.duration : null;
}