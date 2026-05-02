"use client";
import { useState, useRef, useCallback } from "react";

export type PlayerState = "idle" | "loading" | "playing" | "paused" | "error";

export interface AudioPlayerHook {
  state: PlayerState;
  error: string | null;
  /** Play audio from a URL (blob URL or regular URL) */
  playUrl: (url: string) => void;
  /** Play audio from a Blob */
  playBlob: (blob: Blob) => void;
  /** Play audio from a streaming fetch Response */
  playStream: (response: Response) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

export function useAudioPlayer(): AudioPlayerHook {
  const [state, setState] = useState<PlayerState>("idle");
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentUrlRef = useRef<string | null>(null);

  const cleanupUrl = () => {
    if (currentUrlRef.current?.startsWith("blob:")) {
      URL.revokeObjectURL(currentUrlRef.current);
    }
    currentUrlRef.current = null;
  };

  const playUrl = useCallback((url: string) => {
    cleanupUrl();
    currentUrlRef.current = url;

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;
    audio.src = url;
    audio.onended = () => setState("idle");
    audio.onerror = () => {
      setState("error");
      setError("Playback failed");
    };
    audio.play().then(() => setState("playing")).catch((e) => {
      setState("error");
      setError(e.message);
    });
  }, []);

  const playBlob = useCallback(
    (blob: Blob) => {
      const url = URL.createObjectURL(blob);
      playUrl(url);
    },
    [playUrl]
  );

  const playStream = useCallback(async (response: Response) => {
    setState("loading");
    setError(null);
    try {
      const blob = await response.blob();
      playBlob(blob);
    } catch (e) {
      setState("error");
      setError(e instanceof Error ? e.message : "Stream read failed");
    }
  }, [playBlob]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setState("paused");
  }, []);

  const resume = useCallback(() => {
    audioRef.current?.play();
    setState("playing");
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setState("idle");
    cleanupUrl();
  }, []);

  return { state, error, playUrl, playBlob, playStream, pause, resume, stop, audioRef };
}
