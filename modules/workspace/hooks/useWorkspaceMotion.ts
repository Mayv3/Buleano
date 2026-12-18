"use client";
import { useLayoutEffect } from "react";
import gsap from "gsap";
import type { PageId } from "../../shared";

export function useWorkspaceMotion(page: PageId, uid: number) {
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const ctx = gsap.context(() => {
      if (document.querySelector(".metric")) {
        gsap.from(".metric", {
          y: 12,
          opacity: 0,
          stagger: 0.055,
          duration: 0.42,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      }
      if (document.querySelector(".section-art")) {
        gsap.from(".section-art", {
          opacity: 0,
          x: 14,
          duration: 0.48,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      }
      if (document.querySelector("main h1")) {
        gsap.from("main h1", {
          y: 10,
          opacity: 0,
          duration: 0.36,
        });
      }
      if (document.querySelector(".plot")) {
        gsap.from(".plot", {
          clipPath: "inset(0 100% 0 0)",
          duration: 1.15,
          ease: "power2.out",
        });
      }
    });
    return () => ctx.revert();
  }, [page, uid]);
}
