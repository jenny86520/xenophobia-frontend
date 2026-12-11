/**
 * What the browser console says once per tab (spec site-easter-eggs 開發者工具的 console 訊息).
 * Fixed text only: no member data, tokens, addresses or settings.
 */

const XPA_ART = [
  "██╗  ██╗██████╗  █████╗ ",
  "╚██╗██╔╝██╔══██╗██╔══██╗",
  " ╚███╔╝ ██████╔╝███████║",
  " ██╔██╗ ██╔═══╝ ██╔══██║",
  "██╔╝ ██╗██║     ██║  ██║",
  "╚═╝  ╚═╝╚═╝     ╚═╝  ╚═╝",
].join("\n");

export const CONSOLE_GREETING_LINES = [
  "看到這行的你，是不是也想來寫網站？",
  "小提示：試試看在首頁輸入 ↑↑↓↓←→←→BA",
] as const;

/** One `console.log` call: the art in brand red, then the lines in the default style. */
export function consoleGreetingArgs(): [string, string, string] {
  return [
    `%c${XPA_ART}\n%c\n${CONSOLE_GREETING_LINES.join("\n")}`,
    "color:#ff0000;font-family:monospace;font-weight:bold",
    "",
  ];
}
