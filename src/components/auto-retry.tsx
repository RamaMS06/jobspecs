"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const TRIES = 4;
const EVERY_MS = 25_000; // Longer than the 20s request timeout, so tries never overlap.

/** A search the source has not cached can outlast our timeout, but it finishes on their side, so a later try is fast. */
export function AutoRetry() {
  const router = useRouter();
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (tries >= TRIES) return;
    const timer = setTimeout(() => {
      setTries(tries + 1);
      router.refresh();
    }, tries === 0 ? 5_000 : EVERY_MS);
    return () => clearTimeout(timer);
  }, [tries, router]);
  return (
    <p role="status">
      {tries < TRIES ? "New searches can take a minute or two. We will keep trying, so you can leave this page open." : "It is still not answering. Please try again later."}
    </p>
  );
}
