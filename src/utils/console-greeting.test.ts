import { consoleGreetingArgs } from "./console-greeting";

describe("console greeting", () => {
  it("hints at the Konami code on the home page", () => {
    const [text] = consoleGreetingArgs();
    expect(text).toContain("↑↑↓↓←→←→BA");
    expect(text).toContain("想來寫網站");
  });

  it("carries no address", () => {
    expect(consoleGreetingArgs().join(" ")).not.toMatch(/https?:\/\//);
  });
});
