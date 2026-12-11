import { render } from "@testing-library/react";
import { ConsoleGreeting, resetConsoleGreetingForTests } from "./console-greeting";

describe("ConsoleGreeting", () => {
  afterEach(() => jest.restoreAllMocks());

  it("prints once even when mounted again", () => {
    resetConsoleGreetingForTests();
    const log = jest.spyOn(console, "log").mockImplementation(() => {});

    const first = render(<ConsoleGreeting />);
    first.unmount();
    render(<ConsoleGreeting />);

    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls[0][0]).toContain("↑↑↓↓←→←→BA");
  });
});
