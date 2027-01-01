import { useMemo } from "react";
import type { Ref } from "react";

type PossibleRef<T> = Ref<T> | undefined;

/**
 * Set a given ref to a given value.
 *
 * Accepts callback refs and RefObject(s).
 */
function setRef<T>(ref: PossibleRef<T>, value: T) {
  const cleanup = typeof ref === "function" ? ref(value) : undefined;

  if (typeof ref === "object" && ref !== null) {
    ref.current = value;
  }

  return cleanup;
}

/**
 * Compose multiple refs into one callback ref.
 *
 * Accepts callback refs and RefObject(s).
 */
function composeRefs<T>(...refs: PossibleRef<T>[]): React.RefCallback<T> {
  return (node) => {
    let hasCleanup = false;

    const cleanups = refs.map((ref) => {
      const cleanup = setRef(ref, node);

      if (!hasCleanup && typeof cleanup === "function") {
        hasCleanup = true;
      }

      return cleanup;
    });

    // React <19 will log an error to the console if a callback ref returns a
    // value. We don't use ref cleanups internally so this will only happen if a
    // user's ref callback returns a value, which we only expect if they are
    // using the cleanup functionality added in React 19.
    if (hasCleanup) {
      return () => {
        for (let i = 0; i < cleanups.length; i += 1) {
          const cleanup = cleanups[i];

          if (typeof cleanup === "function") {
            cleanup();
          } else {
            setRef(refs[i], null);
          }
        }
      };
    }

    // oxlint-disable-next-line unicorn/no-useless-undefined -- explicitly signal that ref has no cleanup
    return undefined;
  };
}

/**
 * Hook version of `composeRefs`.
 *
 * Accepts callback refs and RefObject(s).
 */
// oxlint-disable react/use-memo -- refs are intentionally a dynamic dependency list
// oxlint-disable react-hooks/exhaustive-deps -- every supplied ref is a dependency
function useComposedRefs<T>(...refs: PossibleRef<T>[]): React.RefCallback<T> {
  return useMemo(() => composeRefs(...refs), [...refs]);
}
// oxlint-enable react-hooks/exhaustive-deps
// oxlint-enable react/use-memo

export { composeRefs, useComposedRefs };
