"use client";

import { useState } from "react";

export function CompanyLogo({ src, name }: { src: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span aria-hidden className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border bg-muted font-semibold text-muted-foreground">
      {src && !failed ? (
        // Logos come from many sizes on the source's CDN; a plain img avoids paid image optimization.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={44} height={44} loading="lazy" referrerPolicy="no-referrer" className="size-full bg-white object-contain" onError={() => setFailed(true)} />
      ) : (
        name.trim().charAt(0).toUpperCase()
      )}
    </span>
  );
}
