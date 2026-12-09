import { describe, expect, test } from "vitest";
import { rules } from "./rules.ts";

const rule = rules.find((r) => r.id === "use-client")!;
const SKIN = "registry/switch/glass/switch-glass.tsx";

describe("use-client", () => {
  test("applies to skin files only", () => {
    expect(rule.applies(SKIN)).toBe(true);
    expect(rule.applies("registry/switch/component.json")).toBe(false);
    expect(rule.applies("apps/site/app/root.tsx")).toBe(false);
  });

  test.each([
    ["a hook", 'import { useState } from "react";\nexport const A = () => { useState(0); return null; };'],
    ["Base UI", 'import { Switch } from "@base-ui/react/switch";'],
    ["Motion", 'import { motion } from "motion/react";'],
    ["an event handler", "export const A = () => <a onClick={() => {}} />;"],
    ["context", 'import { createContext } from "react";\nconst C = createContext(null);'],
    ["the page", "export const width = () => window.innerWidth;"],
    ["a typed hook", 'import { useRef } from "react";\nexport const A = () => { const r = useRef<HTMLDivElement>(null); return <div ref={r} />; };'],
    ["use()", 'import { use } from "react";\nexport const A = ({ p }: { p: Promise<string> }) => use(p);'],
    ["React DOM", 'import { createPortal } from "react-dom";'],
  ])("asks for the directive when a skin uses %s", (_, code) => {
    expect(rule.check(SKIN, code)).toHaveLength(1);
    expect(rule.check(SKIN, `"use client";\n\n${code}`)).toEqual([]);
    expect(rule.check(SKIN, `\n'use client'\n${code}`)).toEqual([]);
  });

  test("leaves a skin that can render on the server alone", () => {
    const code = 'import type { ComponentPropsWithRef } from "react";\nexport function Card(props: ComponentPropsWithRef<"div">) {\n  return <div {...props} />;\n}\n';
    expect(rule.check(SKIN, code)).toEqual([]);
  });

  test("reads the directive after a leading comment", () => {
    const code = '// Glass switch\n/* MIT */\n"use client";\nimport { useState } from "react";\nexport const A = () => useState(0);\n';
    expect(rule.check(SKIN, code)).toEqual([]);
  });

  test("ignores words in comments", () => {
    const code = '// Pass onClick={handler} to useState(0) later.\n/* window.open */\nexport const A = () => <div />;\n';
    expect(rule.check(SKIN, code)).toEqual([]);
  });

  test("does not take a directive further down the file", () => {
    const code = 'import { useState } from "react";\n"use client";\nexport const A = () => useState(0);\n';
    expect(rule.check(SKIN, code)).toHaveLength(1);
  });
});
