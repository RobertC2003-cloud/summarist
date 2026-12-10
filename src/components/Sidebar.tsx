"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "firebase/auth";
import type { IconType } from "react-icons";
import { AiOutlineHome, AiOutlineSearch, AiOutlineSetting } from "react-icons/ai";
import { BsBookmark } from "react-icons/bs";
import { BiHelpCircle, BiHighlight } from "react-icons/bi";
import { FiLogIn, FiLogOut } from "react-icons/fi";
import { auth } from "@/firebase";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";

function NavLink({
  href,
  label,
  Icon,
  pathname,
}: {
  href: string;
  label: string;
  Icon: IconType;
  pathname: string;
}) {
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`sidebar__link ${active ? "sidebar__link--active" : ""}`}
    >
      <span className="sidebar__icon">
        <Icon />
      </span>
      <span className="sidebar__text">{label}</span>
    </Link>
  );
}

function DisabledLink({ label, Icon }: { label: string; Icon: IconType }) {
  return (
    <div className="sidebar__link sidebar__link--disabled">
      <span className="sidebar__icon">
        <Icon />
      </span>
      <span className="sidebar__text">{label}</span>
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const uid = useAppSelector((state) => state.user.uid);

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <img src="/assets/logo.png" alt="Summarist logo" />
      </div>
      <div className="sidebar__wrapper">
        <div>
          <NavLink href="/for-you" label="For you" Icon={AiOutlineHome} pathname={pathname} />
          <NavLink href="/library" label="My Library" Icon={BsBookmark} pathname={pathname} />
          <DisabledLink label="Highlights" Icon={BiHighlight} />
          <DisabledLink label="Search" Icon={AiOutlineSearch} />
        </div>
        <div>
          <NavLink href="/settings" label="Settings" Icon={AiOutlineSetting} pathname={pathname} />
          <DisabledLink label="Help & Support" Icon={BiHelpCircle} />
          {uid ? (
            <button className="sidebar__link sidebar__btn" onClick={() => signOut(auth)}>
              <span className="sidebar__icon">
                <FiLogOut />
              </span>
              <span className="sidebar__text">Logout</span>
            </button>
          ) : (
            <button
              className="sidebar__link sidebar__btn"
              onClick={() => dispatch(openModal())}
            >
              <span className="sidebar__icon">
                <FiLogIn />
              </span>
              <span className="sidebar__text">Login</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}