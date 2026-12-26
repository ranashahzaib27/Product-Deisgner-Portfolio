import { withBase } from "@/lib/base";

/**
 * Inline scripts for <head>. They live outside the client modules so the
 * server layout receives the plain strings, not client references.
 */

/**
 * Runs in <head> before paint, so a returning visitor never sees the wrong
 * theme flash. Dark is the default; light only when the visitor chose it.
 */
export const themeHeadScript = `try{if(localStorage.getItem("theme")==="light"){document.documentElement.dataset.theme="light";document.querySelector('meta[name="theme-color"]')?.setAttribute("content","#ffffff")}}catch(e){}`;

/** Runs before paint: only a first visit to the home page sees the intro. Deep links, repeat visits and reduced motion go straight in. */
export const introHeadScript = `try{if(location.pathname.replace(/\\/+$/,"")!=="${withBase("")}"||sessionStorage.getItem("intro-seen")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip"}catch(e){}`;
