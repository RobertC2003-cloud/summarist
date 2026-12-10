import type { Book } from "@/types/book";

const BASE = "https://us-central1-summaristt.cloudfunctions.net";

export async function getBooksByStatus(
  status: "selected" | "recommended" | "suggested"
): Promise<Book[]> {
  const res = await fetch(`${BASE}/getBooks?status=${status}`);
  if (!res.ok) throw new Error("Failed to fetch books");
  const data = await res.json();
  return Array.isArray(data) ? data : [data];
}

export async function getBookById(id: string): Promise<Book> {
  const res = await fetch(`${BASE}/getBook?id=${id}`);
  if (!res.ok) throw new Error("Failed to fetch book");
  return res.json();
}

export async function searchBooks(search: string): Promise<Book[]> {
  const res = await fetch(
    `${BASE}/getBooksByAuthorOrTitle?search=${encodeURIComponent(search)}`
  );
  if (!res.ok) throw new Error("Failed to search books");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}