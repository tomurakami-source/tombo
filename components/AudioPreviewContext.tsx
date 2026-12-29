"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { trackEvent } from "@/lib/analytics";

export type TrackItem = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  lyricHook: string;
  src: string;
  durationSec: number;
};

export const EP_TRACKS: TrackItem[] = [
  {
    id: "yakousei-no-jounetsu",
    number: "01",
    title: "夜行性の情熱",
    subtitle: "夜の街を駆け抜ける疾走ロックチューン",
    lyricHook: "「眠らない夜に火をつけろ」",
    src: "/audio/yakousei-no-jounetsu-preview.mp3",
    durationSec: 35,
  },
  {
    id: "ano-tsuki-wo-yurase",
    number: "02",
    title: "あの月を揺らせ",
    subtitle: "理屈抜きで身体が動くロック・アンセム",
    lyricHook: "「こんな騒がしい夜に 何かが起きないはずはない」",
    src: "/audio/ano-tsuki-wo-yurase-preview.mp3",
    durationSec: 35,
  },
  {
    id: "shibireru-koi-no-uta",
    number: "03",
    title: "シビれる恋の唄歌いながら行こうぜ",
    subtitle: "理屈抜きで拳が上がる、ストレート・ロックンロール",
    lyricHook: "「シビれる恋の唄 歌いながら行こうぜ」",
    src: "/audio/shibireru-koi-no-uta-preview.mp3",
    durationSec: 35,
  },
];

type AudioPreviewContextValue = {
  tracks: TrackItem[];
  activeId: string | null;
  activeTrack: TrackItem;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  setVolume: (v: number) => void;
  errorMsg: string;
  toggleTrack: (track?: TrackItem, sourceLocation?: string) => void;
};

const AudioPreviewContext = createContext<AudioPreviewContextValue | null>(null);

export function formatPreviewTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function AudioPreviewProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(35);
  const [volume, setVolumeState] = useState(0.55);
  const [errorMsg, setErrorMsg] = useState("");

  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      const t = audio.currentTime || 0;
      if (t >= 35) {
        audio.pause();
        audio.currentTime = 0;
        setIsPlaying(false);
        setCurrentTime(0);
        if (activeId) {
          const track = EP_TRACKS.find((item) => item.id === activeId);
          trackEvent("complete_audio_preview", {
            track_id: activeId,
            track_title: track?.title || activeId,
          });
        }
        return;
      }
      setCurrentTime(t);
    };
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (activeId) {
        const track = EP_TRACKS.find((t) => t.id === activeId);
        trackEvent("complete_audio_preview", {
          track_id: activeId,
          track_title: track?.title || activeId,
        });
      }
    };
    const onError = () => {
      setIsPlaying(false);
      setErrorMsg("音声の読み込みに失敗しました。通信環境をご確認のうえ再度お試しください。");
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [activeId]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) audio.pause();
    };
  }, []);

  const toggleTrack = useCallback(
    (requestedTrack?: TrackItem, sourceLocation = "player") => {
      const audio = audioRef.current;
      if (!audio) return;
      setErrorMsg("");

      const target =
        requestedTrack ??
        EP_TRACKS.find((t) => t.id === activeId) ??
        EP_TRACKS[0];

      if (activeId === target.id) {
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else {
          const playPromise = audio.play();
          setIsPlaying(true);
          playPromise?.catch((err: unknown) => {
            if (err instanceof DOMException && err.name === "AbortError") return;
            setIsPlaying(false);
            setErrorMsg("再生がブロックされました。もう一度タップしてください。");
          });
        }
        return;
      }

      audio.pause();
      audio.src = target.src;
      audio.currentTime = 0;
      setActiveId(target.id);
      setCurrentTime(0);
      setDuration(target.durationSec);
      setIsPlaying(true);

      const playPromise = audio.play();
      trackEvent("play_audio_preview", {
        track_id: target.id,
        track_title: target.title,
        location: sourceLocation,
      });

      playPromise?.catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setIsPlaying(false);
        setErrorMsg("音声を開始できませんでした。もう一度再生ボタンをタップしてください。");
      });
    },
    [activeId, isPlaying]
  );

  const activeTrack = useMemo(
    () => EP_TRACKS.find((t) => t.id === activeId) ?? EP_TRACKS[0],
    [activeId]
  );

  const value = useMemo<AudioPreviewContextValue>(
    () => ({
      tracks: EP_TRACKS,
      activeId,
      activeTrack,
      isPlaying,
      currentTime,
      duration,
      volume,
      setVolume,
      errorMsg,
      toggleTrack,
    }),
    [activeId, activeTrack, isPlaying, currentTime, duration, volume, setVolume, errorMsg, toggleTrack]
  );

  return (
    <AudioPreviewContext.Provider value={value}>
      <audio ref={audioRef} preload="none" />
      {children}
    </AudioPreviewContext.Provider>
  );
}

export function useAudioPreview(): AudioPreviewContextValue {
  const ctx = useContext(AudioPreviewContext);
  if (!ctx) {
    throw new Error("useAudioPreview must be used within AudioPreviewProvider");
  }
  return ctx;
}
