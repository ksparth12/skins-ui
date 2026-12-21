"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md" | "lg" | "xl";
type Shape = "circle" | "square";

export type AvatarProps = Omit<ComponentPropsWithRef<typeof BaseAvatar.Root>, "children" | "className"> & {
  /** The picture. Clear it to see the initials. */
  src?: string;
  /**
   * Who or what it shows, read out in place of the picture and the initials. Pass an empty string only
   * when a name next to it already says.
   */
  alt: string;
  /** One or two initials, shown while the picture loads or when it fails. Without them, a plain person icon shows. */
  fallback?: string;
  /** 32, 40, 48 or 64 pixels across. The first three match the heights of buttons and fields. */
  size?: Size;
  /** Circle for people, square with soft corners for teams and projects. */
  shape?: Shape;
  className?: string;
};

/*
 * Brutal: a thick ink outline and a hard shadow in ink, with initials in heavy capitals on a tint of
 * your colour. The shadow grows with the size, 3, 4 and 5 pixels at 32, 40 and 48 like the Brutal
 * button, and 6 at 64 like the Brutal card. The square shape keeps sharp corners. No motion.
 */
const ROOT =
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden border-2 border-sk-ink " +
  "bg-sk-hue-100 align-middle font-extrabold tracking-wide text-black uppercase select-none " +
  "shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] dark:bg-sk-hue-200";

const SIZES: Record<Size, { box: string; square: string; icon: string }> = {
  sm: { box: "[--brutal-offset:3px] size-8 text-[11px]", square: "rounded-none", icon: "size-4" },
  md: { box: "[--brutal-offset:4px] size-10 text-[13px]", square: "rounded-none", icon: "size-5" },
  lg: { box: "[--brutal-offset:5px] size-12 text-[15px]", square: "rounded-none", icon: "size-6" },
  xl: { box: "[--brutal-offset:6px] size-16 text-lg", square: "rounded-none", icon: "size-8" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

function PersonIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.75 20c.9-3.6 3.8-5.75 7.25-5.75s6.35 2.15 7.25 5.75" strokeLinecap="round" />
    </svg>
  );
}

export function Avatar({ src, alt, fallback, size, shape, className, ...rest }: AvatarProps) {
  const s = SIZES[pick(size, ["sm", "md", "lg", "xl"], "md")];
  const corners = pick(shape, ["circle", "square"], "circle") === "square" ? s.square : "rounded-full";
  const initials = fallback?.trim().slice(0, 2);
  return (
    <BaseAvatar.Root {...rest} className={join(ROOT, s.box, corners, className)}>
      {src && <BaseAvatar.Image src={src} alt={alt} className="size-full object-cover" />}
      {/* While a picture loads, the initials wait a moment so a quick load never flashes them. */}
      <BaseAvatar.Fallback delay={src ? 600 : 0} className="inline-flex size-full items-center justify-center">
        {initials ? <span aria-hidden="true">{initials}</span> : <PersonIcon className={s.icon} />}
        {alt && <span className="sr-only">{alt}</span>}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
