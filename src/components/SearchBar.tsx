"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AiOutlineClose, AiOutlineSearch } from "react-icons/ai";
import { searchBooks } from "@/lib/api";
import type { Book } from "@/types/book";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<{ term: string; books: Book[] }>({
    term: "",
    books: [],
  });
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const term = query.trim();
  // Results belong to an older search until they match what's typed now
  const loading = term !== "" && result.term !== term;

  useEffect(() => {
    if (!term) return;

    let ignore = false;
    const timer = setTimeout(() => {
      searchBooks(term)
        .then((books) => {
          if (!ignore) setResult({ term, books });
        })
        .catch(() => {
          if (!ignore) setResult({ term, books: [] });
        });
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [term]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function clear() {
    setQuery("");
    setOpen(false);
  }

  return (
    <div className="search" ref={wrapperRef}>
      <div className="search__box">
        <input
          className="search__input"
          type="text"
          placeholder="Search for books"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
        <div className="search__icon">
          {query ? (
            <button className="search__clear" onClick={clear} aria-label="Clear search">
              <AiOutlineClose />
            </button>
          ) : (
            <AiOutlineSearch />
          )}
        </div>
      </div>

      {open && term !== "" && (
        <div className="search__results">
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div className="search__item" key={i}>
                <div className="sk" style={{ width: 48, height: 48, flexShrink: 0 }}></div>
                <div style={{ flex: 1 }}>
                  <div className="sk" style={{ width: "70%", height: 14, marginBottom: 8 }}></div>
                  <div className="sk" style={{ width: "40%", height: 12 }}></div>
                </div>
              </div>
            ))
          ) : result.books.length === 0 ? (
            <div className="search__empty">No books found.</div>
          ) : (
            result.books.map((book) => (
              <Link
                href={`/book/${book.id}`}
                className="search__item"
                key={book.id}
                onClick={clear}
              >
                <img className="search__img" src={book.imageLink} alt={book.title} />
                <div>
                  <div className="search__title">{book.title}</div>
                  <div className="search__author">{book.author}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}