"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BsPlayFill } from "react-icons/bs";
import BookCard from "@/components/BookCard";
import { getBooksByStatus } from "@/lib/api";
import type { Book } from "@/types/book";

function BookSkeletons() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <div className="book" key={i}>
          <div className="sk" style={{ width: "100%", aspectRatio: "1 / 1" }}></div>
          <div className="sk" style={{ width: "80%", height: 16, marginTop: 12 }}></div>
          <div className="sk" style={{ width: "50%", height: 14, marginTop: 8 }}></div>
        </div>
      ))}
    </>
  );
}

function BookRow({
  title,
  subtitle,
  books,
  loading,
}: {
  title: string;
  subtitle: string;
  books: Book[];
  loading: boolean;
}) {
  return (
    <section className="for-you__section">
      <div className="for-you__title">{title}</div>
      <div className="for-you__sub--title">{subtitle}</div>
      <div className="books__wrapper">
        {loading ? (
          <BookSkeletons />
        ) : (
          books.map((book) => <BookCard key={book.id} book={book} />)
        )}
      </div>
    </section>
  );
}

export default function ForYou() {
  const [selected, setSelected] = useState<Book | null>(null);
  const [recommended, setRecommended] = useState<Book[]>([]);
  const [suggested, setSuggested] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    Promise.all([
      getBooksByStatus("selected"),
      getBooksByStatus("recommended"),
      getBooksByStatus("suggested"),
    ])
      .then(([sel, rec, sug]) => {
        if (ignore) return;
        setSelected(sel[0] ?? null);
        setRecommended(rec);
        setSuggested(sug);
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
  }, []);

  return (
    <div>
      {error && <p>{error}</p>}

      <section className="for-you__section">
        <div className="for-you__title">Selected just for you</div>
        {loading ? (
          <div className="sk" style={{ width: "100%", maxWidth: 700, height: 160 }}></div>
        ) : (
          selected && (
            <Link href={`/book/${selected.id}`} className="selected__book">
              <div className="selected__book--sub-title">{selected.subTitle}</div>
              <div className="selected__book--content">
                <img
                  className="selected__book--img"
                  src={selected.imageLink}
                  alt={selected.title}
                />
                <div>
                  <div className="selected__book--title">{selected.title}</div>
                  <div className="selected__book--author">{selected.author}</div>
                  <div className="selected__book--play-icon">
                    <BsPlayFill />
                  </div>
                </div>
              </div>
            </Link>
          )
        )}
      </section>

      <BookRow
        title="Recommended For You"
        subtitle="We think you'll like these"
        books={recommended}
        loading={loading}
      />
      <BookRow
        title="Suggested Books"
        subtitle="Browse those books"
        books={suggested}
        loading={loading}
      />
    </div>
  );
}