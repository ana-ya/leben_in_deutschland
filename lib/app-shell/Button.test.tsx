/** @vitest-environment happy-dom */
// PR #4 review r1, finding 4846092770: the app's Button must keep the Klar Button contract
// (design/klar/reference/Button.tsx.txt + index.d.ts.txt; docs/design-system.md "keeping props,
// classes and accessibility attributes as designed") and the Klar port acceptance check KP-3
// (docs/qa/phase-2/klar-port-acceptance-checks.md). KP-7 (static spinner under reduced motion)
// needs computed styles and is asserted in e2e/klar-button.spec.ts.
import { act, createRef, type ComponentType, type ReactNode, type Ref } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button.tsx";

// Typed access to the Klar props the current port does not declare yet (keeps tsc green while red).
type KlarButtonProps = {
  variant?: "primary" | "accent" | "secondary" | "ghost" | "danger";
  size?: "md" | "lg";
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  href?: string;
  onClick?: (event: MouseEvent | React.MouseEvent) => void;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
};
const KlarButton = Button as unknown as ComponentType<KlarButtonProps>;

let root: Root | null = null;
let host: HTMLElement | null = null;
async function mount(node: ReactNode): Promise<HTMLElement> {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => { root!.render(node); });
  return host.firstElementChild as HTMLElement;
}
afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  host?.remove();
  root = null;
  host = null;
});

// @trace FR-14, NFR-18, NFR-19, NFR-24
describe("Klar Button contract (PR #4 r1 / 4846092770, KP-3)", () => {
  it("defaults to size md and applies size lg as designed (min-h-control-md / min-h-control-lg)", () => {
    const md = renderToStaticMarkup(<KlarButton>Weiter</KlarButton>);
    const lg = renderToStaticMarkup(<KlarButton size="lg">Weiter</KlarButton>);
    expect(md).toContain("min-h-control-md");
    expect(md).not.toContain("min-h-control-lg");
    expect(lg).toContain("min-h-control-lg");
  });

  it("fullWidth makes the button full width", () => {
    expect(renderToStaticMarkup(<KlarButton fullWidth>Weiter</KlarButton>)).toMatch(/class="[^"]*\bw-full\b/);
  });

  it("disabled renders aria-disabled (not native disabled), stays focusable and ignores clicks", async () => {
    const onClick = vi.fn();
    const el = await mount(<KlarButton disabled onClick={onClick}>Speichern</KlarButton>);
    expect(el.tagName).toBe("BUTTON");
    expect(el.getAttribute("aria-disabled")).toBe("true");
    expect(el.hasAttribute("disabled")).toBe(false);
    el.focus();
    expect(document.activeElement).toBe(el);
    await act(async () => { el.click(); });
    expect(onClick).not.toHaveBeenCalled();
  });

  it("loading sets aria-busy, shows an aria-hidden spinner instead of iconLeft, hides iconRight and ignores clicks", async () => {
    const onClick = vi.fn();
    const el = await mount(
      <KlarButton loading onClick={onClick} iconLeft={<i data-icon="left" />} iconRight={<i data-icon="right" />}>Wird gespeichert</KlarButton>,
    );
    expect(el.getAttribute("aria-busy")).toBe("true");
    expect(el.querySelector('span[aria-hidden="true"], span[aria-hidden=""]')).not.toBeNull();
    expect(el.querySelector('[data-icon="left"]')).toBeNull();
    expect(el.querySelector('[data-icon="right"]')).toBeNull();
    expect(el.textContent).toContain("Wird gespeichert");
    await act(async () => { el.click(); });
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders iconLeft before and iconRight after the label", () => {
    const html = renderToStaticMarkup(<KlarButton iconLeft={<i data-icon="left" />} iconRight={<i data-icon="right" />}>Weiter</KlarButton>);
    const left = html.indexOf('data-icon="left"');
    const label = html.indexOf("Weiter");
    const right = html.indexOf('data-icon="right"');
    expect(left).toBeGreaterThan(-1);
    expect(right).toBeGreaterThan(-1);
    expect(left).toBeLessThan(label);
    expect(label).toBeLessThan(right);
  });

  it("enabled buttons still call onClick and default to type=button", async () => {
    const onClick = vi.fn();
    const el = await mount(<KlarButton onClick={onClick}>Weiter</KlarButton>);
    expect(el.getAttribute("type")).toBe("button");
    await act(async () => { el.click(); });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("forwards its ref to the DOM button (language-dialog opener)", async () => {
    const ref = createRef<HTMLButtonElement | HTMLAnchorElement>();
    const el = await mount(<KlarButton ref={ref}>DE</KlarButton>);
    expect(ref.current).toBe(el);
    expect(ref.current?.tagName).toBe("BUTTON");
  });

  describe("as a link (href) — KP-3", () => {
    it("an enabled link Button renders <a href>", async () => {
      const el = await mount(<KlarButton href="/themen">Themen</KlarButton>);
      expect(el.tagName).toBe("A");
      expect(el.getAttribute("href")).toBe("/themen");
    });

    it("a disabled link Button has no href, keeps aria-disabled=true and stays focusable", async () => {
      const el = await mount(<KlarButton href="/themen" disabled>Themen</KlarButton>);
      expect(el.tagName).toBe("A");
      expect(el.hasAttribute("href")).toBe(false);
      expect(el.getAttribute("aria-disabled")).toBe("true");
      // An <a> without href is not focusable unless it carries tabindex >= 0.
      expect(el.getAttribute("tabindex")).toBe("0");
    });

    it("a loading link Button has no href, is aria-busy and stays focusable", async () => {
      const el = await mount(<KlarButton href="/themen" loading>Themen</KlarButton>);
      expect(el.tagName).toBe("A");
      expect(el.hasAttribute("href")).toBe(false);
      expect(el.getAttribute("aria-busy")).toBe("true");
      expect(el.getAttribute("tabindex")).toBe("0");
    });
  });
});
