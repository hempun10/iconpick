import { cloneElement, createElement, isValidElement, type ReactElement, type Ref, version } from "react";

// biome-ignore lint/suspicious/noExplicitAny: like Base UI's render props, these spread onto any element type.
type Props = Record<string, any>;

/**
 * Replaces a part's element, like Base UI's `render` prop: pass an element (`<MyInput />`) to merge the
 * part's props into it, or a function `(props, state) => <MyInput {...props} />` for full control.
 */
export type RenderProp<State = object> = ReactElement | ((props: Props, state: State) => ReactElement);

export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): Ref<T> {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as { current: T | null }).current = node;
    }
  };
}

/**
 * Merges `extra` over `base`: event handlers are chained (extra's runs first and can
 * `preventDefault()`), classNames joined, styles and refs merged, other props overwritten.
 */
export function mergeProps(base: Props, extra: Props): Props {
  const merged = { ...base };
  for (const [key, value] of Object.entries(extra)) {
    const current = merged[key];
    if (value === undefined) continue;
    if (current === undefined) merged[key] = value;
    else if (key === "className") merged[key] = `${current} ${value}`;
    else if (key === "style") merged[key] = { ...current, ...value };
    else if (key === "ref") merged[key] = mergeRefs(current, value);
    else if (/^on[A-Z]/.test(key) && typeof current === "function" && typeof value === "function") {
      merged[key] = (...args: unknown[]) => {
        value(...args);
        return current(...args);
      };
    } else merged[key] = value;
  }
  return merged;
}

const legacyRef = Number(version.split(".")[0]) < 19;

export function renderElement<State>(
  tag: string,
  render: RenderProp<State> | undefined,
  props: Props,
  state: State,
): ReactElement {
  if (typeof render === "function") return render(props, state);
  if (isValidElement(render)) {
    const { children, ...own } = render.props as Props;
    const legacy = render as unknown as { ref?: unknown };
    if (legacyRef && legacy.ref) own.ref = legacy.ref; // React 18 keeps refs off props
    return cloneElement(render, mergeProps(props, own), props.children ?? children);
  }
  return createElement(tag, props);
}
