"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { BsPauseFill, BsPlayFill } from "react-icons/bs";
import { RiForward10Line, RiReplay10Line } from "react-icons/ri";
import { getBookById } from "@/lib/api";
import { formatTime } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";
import type { Book } from "@/types/book";

function PlayerSkeleton() {
  return (
    <div className="player">
      <div className="sk" style={{ width: "60%", height: 32, marginBottom: 24 }}></div>
      {[...Array(8)].map((_, i) => (
        <div
          className="sk"
          key={i}
          style={{ width: i === 7 ? "50%" : "100%", height: 16, marginBottom: 12 }}
        ></div>
      ))}
    </div>
  );
}

export default function PlayerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { uid, loading: authLoading, plan } = useAppSelector((state) => state.user);
  const isSubscribed = plan !== "basic";

  const audioRef = useRef<HTMLAudioElement>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    getBookById(id)
      .then((data) => {
        if (!ignore) setBook(data);
      })
      .catch(() => {
        if (!ignore) setError("Something went wrong. Please try again.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  const needsPlan = !!book?.subscriptionRequired && !isSubscribed;

  useEffect(() => {
    if (authLoading || !book) return;
    if (!uid) {
      dispatch(openModal());
    } else if (needsPlan) {
      router.replace("/choose-plan");
    }
  }, [authLoading, book, uid, needsPlan, dispatch, router]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  function skip(seconds: number) {
    const audio = audioRef.current;
    if (!audio) return;
    const end = audio.duration || 0;
    audio.currentTime = Math.min(Math.max(audio.currentTime + seconds, 0), end);
  }

  function seek(e: ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    const time = Number(e.target.value);
    audio.currentTime = time;
    setCurrentTime(time);
  }

  if (loading || authLoading) return <PlayerSkeleton />;
  if (error) return <p>{error}</p>;
  if (!book || !book.id) return <p>Book not found.</p>;

  if (!uid || needsPlan) {
    return (
      <div className="player">
        <div className="player__title">{book.title}</div>
        <p>
          {!uid
            ? "Log in to listen to this book."
            : "This book needs a Premium plan."}
        </p>
      </div>
    );
  }

  return (
    <div className="player">
      <div className="player__title">{book.title}</div>
      <div className="player__summary">{book.summary}</div>

      <audio
        ref={audioRef}
        src={book.audioLink}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />

      <div className="audio">
        <div className="audio__book">
          <img className="audio__img" src={book.imageLink} alt={book.title} />
          <div>
            <div className="audio__title">{book.title}</div>
            <div className="audio__author">{book.author}</div>
          </div>
        </div>

        <div className="audio__controls">
          <button className="audio__btn" onClick={() => skip(-10)} aria-label="Back 10 seconds">
            <RiReplay10Line />
          </button>
          <button
            className="audio__btn audio__btn--play"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <BsPauseFill /> : <BsPlayFill />}
          </button>
          <button className="audio__btn" onClick={() => skip(10)} aria-label="Forward 10 seconds">
            <RiForward10Line />
          </button>
        </div>

        <div className="audio__progress">
          <span className="audio__time">{formatTime(currentTime)}</span>
          <input
            className="audio__range"
            type="range"
            min={0}
            max={duration || 0}
            step={1}
            value={currentTime}
            onChange={seek}
          />
          <span className="audio__time">{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}