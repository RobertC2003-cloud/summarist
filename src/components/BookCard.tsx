import Link from "next/link";
import { AiFillStar } from "react-icons/ai";
import type { Book } from "@/types/book";

export default function BookCard({ book }: { book: Book }) {
  return (
    <Link href={`/book/${book.id}`} className="book">
      {book.subscriptionRequired && <div className="book__pill">Premium</div>}
      <img className="book__img" src={book.imageLink} alt={book.title} />
      <div className="book__title">{book.title}</div>
      <div className="book__author">{book.author}</div>
      <div className="book__sub-title">{book.subTitle}</div>
      <div className="book__rating">
        <AiFillStar /> {book.averageRating}
      </div>
    </Link>
  );
}