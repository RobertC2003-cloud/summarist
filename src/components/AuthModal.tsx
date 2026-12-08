"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { AiOutlineClose } from "react-icons/ai";
import { FaUser } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { auth } from "@/firebase";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { closeModal } from "@/redux/modalSlice";

type Mode = "login" | "register" | "reset";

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
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return "Sign-in was cancelled";
      case "auth/popup-blocked":
        return "Your browser blocked the sign-in window";
      case "auth/operation-not-allowed":
        return "This sign-in method is not turned on yet";
    }
  }
  return "Something went wrong. Please try again.";
}

export default function AuthModal() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isOpen = useAppSelector((state) => state.modal.open);

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setMessage("");
  }

  function handleClose() {
    dispatch(closeModal());
    setMode("login");
    setEmail("");
    setPassword("");
    setError("");
    setMessage("");
  }

  async function authenticate(action: () => Promise<unknown>) {
    setSubmitting(true);
    setError("");
    setMessage("");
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

  async function handleReset() {
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("Password reset email sent. Check your inbox.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (mode === "reset") {
      handleReset();
      return;
    }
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

  function handleGoogle() {
    authenticate(() => signInWithPopup(auth, new GoogleAuthProvider()));
  }

  const title =
    mode === "login"
      ? "Log in to Summarist"
      : mode === "register"
      ? "Sign up to Summarist"
      : "Reset your password";

  const submitLabel =
    mode === "login"
      ? "Login"
      : mode === "register"
      ? "Sign up"
      : "Send reset password link";

  const switchLabel =
    mode === "login"
      ? "Don't have an account?"
      : mode === "register"
      ? "Already have an account?"
      : "Go to login";

  return (
    <div className="auth__overlay" onClick={handleClose}>
      <div className="auth__modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth__close" onClick={handleClose} aria-label="Close">
          <AiOutlineClose />
        </button>

        <div className="auth__title">{title}</div>

        {mode === "login" && (
          <>
            <button
              className="auth__btn auth__btn--guest"
              onClick={handleGuest}
              disabled={submitting}
            >
              <span className="auth__btn-icon">
                <FaUser />
              </span>
              Login as a Guest
            </button>
            <div className="auth__divider">
              <span>or</span>
            </div>
          </>
        )}

        {mode !== "reset" && (
          <>
            <button
              className="auth__btn auth__btn--google"
              onClick={handleGoogle}
              disabled={submitting}
            >
              <span className="auth__btn-icon auth__btn-icon--google">
                <FcGoogle />
              </span>
              {mode === "login" ? "Login with Google" : "Sign up with Google"}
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
          {mode !== "reset" && (
            <input
              className="auth__input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
          {error && <div className="auth__error">{error}</div>}
          {message && <div className="auth__message">{message}</div>}
          <button
            className="auth__btn auth__btn--submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Loading..." : submitLabel}
          </button>
        </form>

        {mode === "login" && (
          <button
            className="auth__forgot"
            type="button"
            onClick={() => switchMode("reset")}
          >
            Forgot your password?
          </button>
        )}

        <div
          className="auth__switch"
          onClick={() => switchMode(mode === "login" ? "register" : "login")}
        >
          {switchLabel}
        </div>
      </div>
    </div>
  );
}