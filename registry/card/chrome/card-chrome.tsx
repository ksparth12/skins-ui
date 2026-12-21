import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md" | "lg";

export type CardProps = ComponentPropsWithRef<"div"> & {
  /** Padding of 16, 20 or 28 pixels, with type and gaps to match. */
  size?: Size;
  /** Makes the whole card a link. Use it only when the card holds no other buttons or links. */
  href?: string;
};

export type CardMediaProps = ComponentPropsWithRef<"div"> & {
  /** The picture. Leave it out to put your own children in the frame. */
  src?: string;
  /** Describes the picture. Use an empty string when it is only decoration. */
  alt?: string;
};

/*
 * Chrome: a plate of polished metal, silver in light mode and gunmetal in dark mode. Light falls from
 * the top: a bright bevel along the upper edge, a soft shade just under the middle and a little light
 * again at the foot, with no hard line anywhere. The title is struck into the metal. A link card lets
 * a soft sheen pass over it once on hover, left to right, like the Chrome button; nothing moves.
 */
// Every part reads its padding, gap and type sizes from these, so a size changes the whole card at once.
const SIZES: Record<Size, string> = {
  sm: "[--card-pad:1rem] [--card-gap:0.75rem] [--card-title:0.9375rem] [--card-text:0.8125rem]",
  md: "[--card-pad:1.25rem] [--card-gap:1rem] [--card-title:1.0625rem] [--card-text:0.875rem]",
  lg: "[--card-pad:1.75rem] [--card-gap:1.25rem] [--card-title:1.25rem] [--card-text:0.9375rem]",
};

const ROOT =
  "group/card relative isolate block overflow-hidden rounded-2xl bg-sk-surface text-sk-ink " +
  // The reflection: one smooth top-to-bottom travel, kept faint so text stays easy to read.
  "bg-[image:linear-gradient(180deg,var(--chrome-top),var(--chrome-mid)_42%,var(--chrome-low)_62%,var(--chrome-lift))] " +
  // Bevel, foot, machined edge and drop, all neutral.
  "[box-shadow:inset_0_1px_0_var(--chrome-bevel),inset_0_-1px_0_var(--chrome-foot),0_0_0_1px_var(--chrome-edge),0_1px_2px_var(--chrome-drop),0_12px_24px_-12px_var(--chrome-drop)] " +
  // Silver.
  "[--chrome-top:transparent] [--chrome-mid:color-mix(in_oklab,black_3%,transparent)] " +
  "[--chrome-low:color-mix(in_oklab,black_8%,transparent)] [--chrome-lift:color-mix(in_oklab,black_2%,transparent)] " +
  "[--chrome-bevel:white] [--chrome-foot:color-mix(in_oklab,white_70%,transparent)] " +
  "[--chrome-edge:color-mix(in_oklab,black_16%,transparent)] [--chrome-drop:color-mix(in_oklab,black_16%,transparent)] " +
  "[--chrome-sheen:color-mix(in_oklab,white_70%,transparent)] " +
  // Gunmetal.
  "dark:bg-sk-raised " +
  "dark:[--chrome-top:color-mix(in_oklab,white_11%,transparent)] dark:[--chrome-mid:color-mix(in_oklab,white_4%,transparent)] " +
  "dark:[--chrome-low:color-mix(in_oklab,black_22%,transparent)] dark:[--chrome-lift:color-mix(in_oklab,white_5%,transparent)] " +
  "dark:[--chrome-bevel:color-mix(in_oklab,white_20%,transparent)] dark:[--chrome-foot:color-mix(in_oklab,white_5%,transparent)] " +
  "dark:[--chrome-edge:color-mix(in_oklab,black_80%,transparent)] dark:[--chrome-drop:color-mix(in_oklab,black_70%,transparent)] " +
  "dark:[--chrome-sheen:color-mix(in_oklab,white_9%,transparent)]";

// Only a card with href gets these: the pointer, and the sheen that passes once under it. Moving away
// resets the sheen out of sight, so it never runs backwards. Reduced motion leaves it out.
const LINK =
  "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "before:pointer-events-none before:absolute before:inset-y-0 before:-left-1/2 before:z-10 before:w-1/3 " +
  "before:-skew-x-12 before:bg-linear-to-r before:from-transparent before:via-(--chrome-sheen) before:to-transparent " +
  "before:transition-none hover:before:translate-x-[450%] hover:before:transition-transform " +
  "hover:before:duration-[calc(var(--sk-motion-slow)*3)] hover:before:ease-sk-out motion-reduce:before:hidden";

const BODY = "flex flex-col gap-(--card-gap) py-(--card-pad)";

// The picture sits in a machined recess: shaded at its top edge, caught by light along its foot.
const MEDIA =
  "relative aspect-[16/10] overflow-hidden bg-sk-well first:-mt-(--card-pad) after:pointer-events-none " +
  "after:absolute after:inset-0 " +
  "after:[box-shadow:inset_0_1px_2px_color-mix(in_oklab,black_22%,transparent),inset_0_-1px_0_color-mix(in_oklab,black_14%,transparent)] " +
  "dark:after:[box-shadow:inset_0_1px_2px_color-mix(in_oklab,black_60%,transparent),inset_0_-1px_0_color-mix(in_oklab,black_50%,transparent)]";

// Struck into the metal: a light edge under the letters in light mode, a dark one above them in dark mode.
const TITLE =
  "font-sk-display text-(length:--card-title)/snug font-semibold tracking-tight text-sk-ink " +
  "text-shadow-[0_1px_0] text-shadow-white/90 dark:text-shadow-[0_-1px_0] dark:text-shadow-black/60";

const MUTED = "text-sk-muted";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

export function Card({ size, href, className, children, ...rest }: CardProps) {
  const classes = join(ROOT, BODY, SIZES[pick(size, ["sm", "md", "lg"], "md")], href !== undefined && LINK, className);
  const body = children;
  if (href !== undefined) {
    return (
      <a {...(rest as ComponentPropsWithRef<"a">)} href={href} className={classes}>
        {body}
      </a>
    );
  }
  return (
    <div {...rest} className={classes}>
      {body}
    </div>
  );
}

export function CardMedia({ src, alt = "", className, children, ...rest }: CardMediaProps) {
  return (
    <div {...rest} className={join(MEDIA, className)}>
      {src ? <img src={src} alt={alt} className="size-full object-cover" /> : children}
    </div>
  );
}

export function CardHeader({ className, ...rest }: ComponentPropsWithRef<"div">) {
  return <div {...rest} className={join("grid gap-1.5 px-(--card-pad)", className)} />;
}

export function CardTitle({ className, ...rest }: ComponentPropsWithRef<"h3">) {
  return <h3 {...rest} className={join(TITLE, "text-balance", className)} />;
}

export function CardDescription({ className, ...rest }: ComponentPropsWithRef<"p">) {
  return <p {...rest} className={join("text-(length:--card-text)/relaxed text-pretty", MUTED, className)} />;
}

export function CardContent({ className, ...rest }: ComponentPropsWithRef<"div">) {
  return <div {...rest} className={join("px-(--card-pad) text-(length:--card-text)", className)} />;
}

export function CardFooter({ className, ...rest }: ComponentPropsWithRef<"div">) {
  return <div {...rest} className={join("flex flex-wrap items-center gap-3 px-(--card-pad) text-(length:--card-text)", MUTED, className)} />;
}
