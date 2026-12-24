import { cn } from "cn";
import { BrandFace } from "./brand-face";

/** The face on its vermilion tile. Size it with a class such as size-10. */
export function LogoTile({ className, ...face }: { className?: string; text?: string; happy?: boolean; compact?: boolean }) {
  return (
    <span className={cn("block shrink-0 overflow-hidden rounded-xl bg-[#e55033]", className)}>
      <BrandFace className="size-full" {...face} />
    </span>
  );
}
