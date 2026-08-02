"use client";

import { cloneElement, isValidElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type AnyProps = Record<string, unknown>;

/**
 * Base UI overrides the rendered element through a `render` prop, while the
 * rest of this codebase uses the familiar `asChild` convention. This adapter
 * turns `asChild` + a single child element into a Base UI render function,
 * merging class names, styles and event handlers in both directions.
 */
export function asChildRender(children: ReactNode) {
  if (!isValidElement(children)) return undefined;

  const child = children as React.ReactElement<AnyProps>;

  // `ownProps` is typed loosely on purpose: Base UI passes a different props
  // shape per primitive (HTMLProps plus that component's state), and a narrow
  // signature here would not be assignable to any of them.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (ownProps: any) => {
    const childProps = (child.props ?? {}) as AnyProps;
    const merged: AnyProps = { ...ownProps, ...childProps };

    // Both the primitive and the child may register the same handler; run both.
    for (const key of Object.keys(ownProps)) {
      if (!/^on[A-Z]/.test(key)) continue;
      const own = ownProps[key];
      const theirs = childProps[key];
      if (typeof own === "function" && typeof theirs === "function") {
        merged[key] = (...args: unknown[]) => {
          (own as (...a: unknown[]) => void)(...args);
          (theirs as (...a: unknown[]) => void)(...args);
        };
      }
    }

    merged.className = cn(
      ownProps.className as string | undefined,
      childProps.className as string | undefined,
    );
    merged.style = {
      ...(ownProps.style as object | undefined),
      ...(childProps.style as object | undefined),
    };

    return cloneElement(child, merged);
  };
}

export interface AsChildProp {
  /** Render the single child element instead of the primitive's own tag. */
  asChild?: boolean;
}

/**
 * Clone the single child with extra props merged in, without routing through
 * a Base UI primitive. Used where the child is already an interactive element
 * (a `next/link` anchor, say) and only needs the styling.
 */
export function Slot({
  children,
  ...props
}: AnyProps & { children: ReactNode }) {
  const render = asChildRender(children);
  return render ? render(props) : null;
}
