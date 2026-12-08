"use client";

import { Provider } from "react-redux";
import { store } from "@/redux/store";
import AuthListener from "./AuthListener";
import AuthModal from "./AuthModal";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthListener />
      <AuthModal />
      {children}
    </Provider>
  );
}