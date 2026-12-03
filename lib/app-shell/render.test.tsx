/** @vitest-environment happy-dom */
import { act, createRef } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "./Button.tsx";
import { Icon } from "./Icon.tsx";
import { LanguageDialog } from "./LanguageDialog.tsx";
import { SetupScreen } from "./SetupScreen.tsx";
import { Shell } from "./Shell.tsx";

// @trace FR-14, FR-86, NFR-16, NFR-20, NFR-28, NFR-30
describe("app-shell render contracts", () => {
  it("renders each shared primitive variant and icon", () => {
    const buttons = ["primary", "secondary", "quiet"].map((variant) => renderToStaticMarkup(<Button variant={variant as "primary" | "secondary" | "quiet"}>Action</Button>));
    expect(buttons.join(" ")).toContain("Action");
    expect(renderToStaticMarkup(<Icon name="home" />)).toContain("svg");
    expect(renderToStaticMarkup(<Icon name="language" label="Language" />)).toContain("aria-label=\"Language\"");
  });

  it("renders the localized setup and shell boundaries", () => {
    const setup = renderToStaticMarkup(<SetupScreen />);
    expect(setup).toContain("Inhalte fehlen");
    const dialog = renderToStaticMarkup(<LanguageDialog locale="de" onChange={() => {}} onClose={() => {}} opener={createRef<HTMLButtonElement>()} />);
    expect(dialog).toContain("Sprache der App");
    expect(dialog).toContain("radio");
    const shell = renderToStaticMarkup(<Shell initialLocale="en" />);
    expect(shell).toContain("Skip to content");
    expect(shell).toContain("Topics");
  });

  it("executes locale persistence, navigation and dialog keyboard paths", async () => {
    window.localStorage.clear();
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => { root.render(<Shell />); });
    expect(document.documentElement.lang).toBe("de");

    const topics = [...container.querySelectorAll("a")].find((link) => link.textContent === "Themen") as HTMLAnchorElement;
    await act(async () => { topics.click(); });
    expect(container.querySelector("h1")?.textContent).toBe("Themen");

    const languageButton = container.querySelector('[data-testid="side-nav"] button') as HTMLButtonElement;
    await act(async () => { languageButton.click(); });
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    const backdrop = container.querySelector('[role="dialog"]')?.parentElement as HTMLElement;
    await act(async () => { backdrop.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    await act(async () => { languageButton.click(); });
    const english = [...container.querySelectorAll('input[type="radio"]')].find((input) => (input as HTMLInputElement).value === "en") as HTMLInputElement;
    await act(async () => { english.click(); });
    expect(document.documentElement.lang).toBe("en");
    expect(window.localStorage.getItem("lid.app-language")).toBe("en");

    await act(async () => { languageButton.click(); });
    await act(async () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    await act(async () => { root.unmount(); });
    container.remove();
  });
});
