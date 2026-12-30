"use client";

import { useEffect, useRef, useState } from "react";

/** Warn before leaving a sheet with edits that have not been saved. */
export function useUnsavedChanges(
  value: string,
  result: { success?: string },
) {
  const [savedValue, setSavedValue] = useState(value);
  const submittedValue = useRef<string | null>(null);
  const dirty = value !== savedValue;

  useEffect(() => {
    if (result.success && submittedValue.current !== null) {
      setSavedValue(submittedValue.current);
      submittedValue.current = null;
    }
  }, [result]);

  useEffect(() => {
    if (!dirty) return;

    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    function onLinkClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      if (link.href === window.location.href || link.getAttribute("href")?.startsWith("#")) return;
      if (!window.confirm("পরিবর্তনগুলো এখনো সংরক্ষণ করা হয়নি। এই পাতা ছেড়ে যাবেন?")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onLinkClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onLinkClick, true);
    };
  }, [dirty]);

  return {
    dirty,
    markSubmitting: () => { submittedValue.current = value; },
  };
}
