/** How small and how large letters may be made, 1 is normal. */
export const LETTERS = { least: 0.9, most: 2 } as const;

/**
 * A few lines of script for the `<head>`: they put light or dark, letters and movement on the page before it is drawn,
 * so that a dark page does not begin with a white flash. Write them into the page on your server, or into a file of
 * their own when your rules forbid scripts inside the page. It needs no browser, so a server component may call it.
 *
 * @example
 * const html = `<head><script>${displayScript()}</script>`;
 */
export function displayScript(rememberAs = "kitaloo.display"): string {
  const key = JSON.stringify(rememberAs).replaceAll("<", "\\u003c");
  return `try{let d=JSON.parse(localStorage.getItem(${key})),r=document.documentElement,n=d&&d.letters;if(d){if(/^(light|dark)$/.test(d.mode))r.style.colorScheme=d.mode;if(n>=${LETTERS.least}&&n<=${LETTERS.most}&&n!==1)r.style.fontSize=Math.round(n*100)+"%";if(d.isStill===true)r.setAttribute("data-still","")}}catch{}`;
}
