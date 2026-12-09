import type { ReactNode } from "react";
import { cn } from "../lib/utils";

type BrowserFrameProps = {
  /** Address shown in the URL bar. */
  url: string;
  children: ReactNode;
  className?: string;
};

/** Minimal dark browser window around a screenshot or visual. */
const BrowserFrame = ({ url, children, className }: BrowserFrameProps) => (
  <div
    className={cn(
      "overflow-hidden rounded-xl border border-white/10 bg-[#0c0c0d] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)]",
      className,
    )}
  >
    <div className="flex h-9 items-center gap-3 border-b border-white/10 bg-white/[0.03] px-3.5">
      <div aria-hidden="true" className="flex shrink-0 gap-1.5">
        <span className="size-2.5 rounded-full bg-accent-color" />
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="size-2.5 rounded-full bg-white/15" />
      </div>
      <p className="mx-auto max-w-[70%] truncate rounded-md bg-white/[0.05] px-3 py-0.5 font-mono text-[10px] text-white/45 md:text-[11px]">
        {url}
      </p>
      {/* Balances the dots so the URL sits centred */}
      <span aria-hidden="true" className="w-[42px] shrink-0" />
    </div>
    {children}
  </div>
);

export default BrowserFrame;
