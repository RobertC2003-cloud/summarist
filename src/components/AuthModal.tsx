"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { AiOutlineClose } from "react-icons/ai";
import { FaUser } from "react-icons/fa";
import { auth } from "@/firebase";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { closeModal } from "@/redux/modalSlice";

const GUEST_EMAIL = "guest@gmail.com";
const GUEST_PASSWORD = "guest123";

function getErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/invalid-email":
        return "Invalid email";
      case "auth/missing-password":
      case "auth/weak-password":
        return "Password must be at least 6 characters";
      case "auth/user-not-found":
      case "auth/invalid-credential":
      case "auth/wrong-password":
        return "User not found or incorrect password";
      case "auth/email-already-in-use":
        return "That email is already registered";
    }
  }
  return "Something went wrong. Please try again.";
}

export default function AuthModal() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isOpen = useAppSelector((state) => state.modal.open);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  function handleClose() {
    dispatch(closeModal());
    setMode("login");
    setEmail("");
    setPassword("");
    setError("");
  }

  async function authenticate(action: () => Promise<unknown>) {
    setSubmitting(true);
    setError("");
    try {
      await action();
      handleClose();
      router.push("/for-you");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    authenticate(() =>
      mode === "login"
        ? signInWithEmailAndPassword(auth, email, password)
        : createUserWithEmailAndPassword(auth, email, password)
    );
  }

  function handleGuest() {
    authenticate(() =>
      signInWithEmailAndPassword(auth, GUEST_EMAIL, GUEST_PASSWORD)
    );
  }

  return (
    <div className="auth__overlay" onClick={handleClose}>
      <div className="auth__modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth__close" onClick={handleClose} aria-label="Close">
          <AiOutlineClose />
        </button>

        <div className="auth__title">
          {mode === "login" ? "Log in to Summarist" : "Sign up to Summarist"}
        </div>

        {mode === "login" && (
          <>
            <button
              className="auth__btn auth__btn--guest"
              onClick={handleGuest}
              disabled={submitting}
            >
              <FaUser /> Login as a Guest
            </button>
            <div className="auth__divider">
              <span>or</span>
            </div>
          </>
        )}

        <form onSubmit={handleSubmit}>
          <input
            className="auth__input"
            type="text"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="auth__input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <div className="auth__error">{error}</div>}
          <button
            className="auth__btn auth__btn--submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Loading..." : mode === "login" ? "Login" : "Sign up"}
          </button>
        </form>

        <div
          className="auth__switch"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}
        </div>
      </div>
    </div>
  );
}