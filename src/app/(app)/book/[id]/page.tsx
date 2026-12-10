"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AiFillStar } from "react-icons/ai";
import { BsBook, BsMic } from "react-icons/bs";
import { getBookById } from "@/lib/api";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";
import type { Book } from "@/types/book";
import { BiBulb, BiTime } from "react-icons/bi";
import { useAudioDuration } from "@/hooks/useAudioDuration";
import { formatTime } from "@/lib/format";

function BookSkeleton() {
  return (
    <div className="book-page">
      <div className="book-page__content">
        <div className="sk" style={{ width: "70%", height: 32, marginBottom: 16 }}></div>
        <div className="sk" style={{ width: "30%", height: 18, marginBottom: 16 }}></div>
        <div className="sk" style={{ width: "50%", height: 18, marginBottom: 24 }}></div>
        <div className="sk" style={{ width: "100%", height: 60, marginBottom: 24 }}></div>
        <div className="sk" style={{ width: 160, height: 48, marginBottom: 24 }}></div>
        <div className="sk" style={{ width: "100%", height: 16, marginBottom: 10 }}></div>
        <div className="sk" style={{ width: "100%", height: 16, marginBottom: 10 }}></div>
        <div className="sk" style={{ width: "80%", height: 16 }}></div>
      </div>
      <div className="book-page__image-wrapper">
        <div className="sk" style={{ width: "100%", aspectRatio: "1 / 1" }}></div>
      </div>
    </div>
  );
}

export default function BookPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { uid, loading: authLoading, plan } = useAppSelector((state) => state.user);
  const isSubscribed = plan !== "basic";

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const duration = useAudioDuration(book?.audioLink); 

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

  function handleOpenBook() {
    if (!book) return;

    if (!uid) {
      dispatch(openModal());
      return;
    }
    if (book.subscriptionRequired && !isSubscribed) {
      router.push("/choose-plan");
      return;
    }
    router.push(`/player/${book.id}`);
  }

  if (loading) return <BookSkeleton />;
  if (error) return <p>{error}</p>;
  if (!book || !book.id) return <p>Book not found.</p>;

  return (
    <div className="book-page">
      <div className="book-page__content">
        <div className="book-page__title">
          {book.title}
          {book.subscriptionRequired && " (Premium)"}
        </div>
        <div className="book-page__author">{book.author}</div>
        <div className="book-page__sub-title">{book.subTitle}</div>

        <div className="book-page__stats">
          <div className="book-page__stat">
            <AiFillStar /> {book.averageRating} ({book.totalRating} ratings)
          </div>
          <div className="book-page__stat">
            <BsMic /> {book.type}
          </div>
          <div className="book-page__stat">
            <BiBulb /> {book.keyIdeas} Key ideas
          </div>
        </div>

        <div className="book-page__buttons">
          <button
            className="book-page__btn"
            onClick={handleOpenBook}
            disabled={authLoading}
          >
            <BsBook /> Read
          </button>
          <button
            className="book-page__btn"
            onClick={handleOpenBook}
            disabled={authLoading}
          >
            <BsMic /> Listen
          </button>
        </div>

        <div className="book-page__heading">What&apos;s it about?</div>
        <div className="book-page__tags">
          {book.tags?.map((tag) => (
            <span className="book-page__tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <div className="book-page__text">{book.bookDescription}</div>

        <div className="book-page__heading">About the author</div>
        <div className="book-page__text">{book.authorDescription}</div>
      </div>

      <div className="book-page__image-wrapper">
        <img className="book-page__image" src={book.imageLink} alt={book.title} />
      </div>
    </div>
  );
}