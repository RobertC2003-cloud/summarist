"use client";

import Link from "next/link";
import { AiFillStar } from "react-icons/ai";
import { BiTime } from "react-icons/bi";
import { useAudioDuration } from "@/hooks/useAudioDuration";
import { formatTime } from "@/lib/format";
import type { Book } from "@/types/book";

export default function BookCard({ book }: { book: Book }) {
  const duration = useAudioDuration(book.audioLink);

  return (
    <Link href={`/book/${book.id}`} className="book">
      {book.subscriptionRequired && <div className="book__pill">Premium</div>}
      <img className="book__img" src={book.imageLink} alt={book.title} />
      <div className="book__title">{book.title}</div>
      <div className="book__author">{book.author}</div>
      <div className="book__sub-title">{book.subTitle}</div>
      <div className="book__meta">
        <span className="book__meta-item">
          <BiTime /> {duration ? formatTime(duration) : "--:--"}
        </span>
        <span className="book__meta-item">
          <AiFillStar /> {book.averageRating}
        </span>
      </div>
    </Link>
  );
}