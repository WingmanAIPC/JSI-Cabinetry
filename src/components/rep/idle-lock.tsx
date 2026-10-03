"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { signOut } from "@/lib/auth/actions";

// Signs the rep out after a stretch with no interaction, so an unattended
// phone on a showroom counter doesn't stay open. This is the convenience
// layer; the server-side session lifetime is the enforcement layer.
export function IdleLock({ minutes }: { minutes: number }) {
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const limit = minutes * 60_000;
    const warnAt = limit - 60_000;
    let last = Date.now();
    let warned = false;

    const touch = () => {
      last = Date.now();
      if (warned) {
        warned = false;
        toast.dismiss("idle-lock");
      }
    };
    const check = () => {
      const idle = Date.now() - last;
      if (idle >= limit) {
        form.current?.requestSubmit();
      } else if (idle >= warnAt && !warned) {
        warned = true;
        toast.warning("Locking in one minute", {
          id: "idle-lock",
          description: "Tap anywhere to stay signed in.",
          duration: 60_000,
        });
      }
    };
    // A phone that was pocketed runs no timers; re-check the moment it wakes.
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };

    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((name) => window.addEventListener(name, touch, { passive: true }));
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(check, 15_000);

    return () => {
      events.forEach((name) => window.removeEventListener(name, touch));
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [minutes]);

  return (
    <form ref={form} action={signOut} hidden>
      <input type="hidden" name="area" value="rep" />
      <input type="hidden" name="reason" value="idle" />
    </form>
  );
}
