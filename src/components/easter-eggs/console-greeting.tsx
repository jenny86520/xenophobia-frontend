"use client";

import { useEffect } from "react";
import { consoleGreetingArgs } from "@/utils/console-greeting";

// Once per page session: client navigation keeps the layout mounted, and StrictMode runs effects twice in dev.
let greeted = false;

/** Says hello in the developer console once (spec site-easter-eggs 開發者工具的 console 訊息). */
export function ConsoleGreeting() {
  useEffect(() => {
    if (greeted) return;
    greeted = true;
    console.log(...consoleGreetingArgs());
  }, []);
  return null;
}

/** Tests only: forget that the greeting was printed. */
export function resetConsoleGreetingForTests() {
  greeted = false;
}
