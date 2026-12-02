import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { mergeProps, renderElement } from "./render";

const Fancy = (props: { className?: string }) => createElement("input", { ...props, "data-fancy": "" });

const attributes = (html: string) => html.match(/[\w-]+="[^"]*"/g)?.sort();

describe("mergeProps", () => {
  it("chains handlers (outer first), joins classes, merges styles, ignores undefined", () => {
    const calls: string[] = [];
    const merged = mergeProps(
      { className: "a", style: { color: "red" }, onClick: () => calls.push("inner"), id: "x" },
      { className: "b", style: { margin: 0 }, onClick: () => calls.push("outer"), id: undefined },
    );
    merged.onClick();
    expect(calls).toEqual(["outer", "inner"]);
    expect(merged).toMatchObject({ className: "a b", style: { color: "red", margin: 0 }, id: "x" });
  });

  it("merges refs", () => {
    const a = vi.fn();
    const b = { current: null };
    mergeProps({ ref: a }, { ref: b }).ref("node");
    expect(a).toHaveBeenCalledWith("node");
    expect(b.current).toBe("node");
  });
});

describe("renderElement", () => {
  const props = { "iconpick-search": "", value: "hi", className: "base" };

  it("renders the default tag", () => {
    expect(attributes(renderToStaticMarkup(renderElement("input", undefined, props, {})))).toEqual([
      'class="base"',
      'iconpick-search=""',
      'value="hi"',
    ]);
  });

  it("merges into an element", () => {
    const html = renderToStaticMarkup(renderElement("input", createElement(Fancy, { className: "mine" }), props, {}));
    expect(attributes(html)).toEqual(['class="base mine"', 'data-fancy=""', 'iconpick-search=""', 'value="hi"']);
  });

  it("calls a function with props and state", () => {
    const html = renderToStaticMarkup(
      renderElement(
        "input",
        (p, state: { rows: number }) => createElement("textarea", { ...p, rows: state.rows }),
        props,
        {
          rows: 2,
        },
      ),
    );
    expect(html).toMatch(/^<textarea [^>]*rows="2"[^>]*>hi<\/textarea>$/);
  });
});
