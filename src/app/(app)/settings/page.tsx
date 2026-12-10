"use client";

import Link from "next/link";
import { FiLogIn } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";

export default function Settings() {
  const dispatch = useAppDispatch();
  const { uid, email, plan, loading } = useAppSelector((state) => state.user);

  if (loading) {
    return (
      <div className="settings">
        <div className="settings__title">Settings</div>
        <div className="sk" style={{ width: 220, height: 20, marginBottom: 12 }}></div>
        <div className="sk" style={{ width: 120, height: 16, marginBottom: 16 }}></div>
        <div className="sk" style={{ width: 180, height: 44, marginBottom: 32 }}></div>
        <div className="sk" style={{ width: 80, height: 20, marginBottom: 12 }}></div>
        <div className="sk" style={{ width: 260, height: 16 }}></div>
      </div>
    );
  }

  if (!uid) {
    return (
      <div className="settings">
        <div className="settings__title">Settings</div>
        <div className="settings__login">
          <div className="settings__login-icon">
            <FiLogIn />
          </div>
          <div className="settings__login-text">
            Log in to your account to see your details.
          </div>
          <button className="settings__btn" onClick={() => dispatch(openModal())}>
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="settings">
      <div className="settings__title">Settings</div>

      <div className="settings__section">
        <div className="settings__heading">Your Subscription plan</div>
        <div className="settings__text">{plan}</div>
        {plan === "basic" && (
          <Link href="/choose-plan" className="settings__btn">
            Upgrade to Premium
          </Link>
        )}
      </div>

      <div className="settings__section">
        <div className="settings__heading">Email</div>
        <div className="settings__text">{email}</div>
      </div>
    </div>
  );
}