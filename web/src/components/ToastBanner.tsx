import React from "react";
import { FONT_SCALE } from "../fonts/fonts";

interface ToastBannerProps {
  toast: { message: string; type: "success" | "error" | "info" } | null;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast }) => {
  if (!toast) return null;

  const tone =
    toast.type === "error"
      ? "bg-light-error text-light-on-error"
      : toast.type === "success"
        ? "bg-success text-on-success"
        : "bg-light-inverse-surface text-light-inverse-on-surface";

  return (
    <div
      role="status"
      className={`fixed bottom-gutter-lg right-gutter-lg z-50 px-gutter-md py-gutter-sm rounded-md shadow-md ${tone} ${FONT_SCALE.labelLg}`}
    >
      {toast.message}
    </div>
  );
};
