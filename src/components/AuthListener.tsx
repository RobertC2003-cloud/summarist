"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/firebase";
import { useAppDispatch } from "@/redux/hooks";
import { clearUser, setPlan, setUser } from "@/redux/userSlice";
import type { Plan } from "@/redux/userSlice";

export default function AuthListener() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        dispatch(clearUser());
        return;
      }

      let plan: Plan = "basic";
      try {
        const token = await user.getIdToken();
        const res = await fetch("/api/subscription", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          plan = data.plan;
        }
      } catch {
        // If the lookup fails, treat the user as basic
      }

      // The user may have logged out while we were waiting
      if (auth.currentUser?.uid !== user.uid) return;

      dispatch(setPlan(plan));
      dispatch(setUser({ uid: user.uid, email: user.email }));
    });

    return unsubscribe;
  }, [dispatch]);

  return null;
}