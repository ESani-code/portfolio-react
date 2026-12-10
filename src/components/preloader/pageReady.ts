/** Resolves once the page has fully loaded and its fonts are ready. */
export const whenPageReady = () => {
  const loaded = new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });
  const fonts = document.fonts?.ready ?? Promise.resolve();
  return Promise.all([loaded, fonts]).then(() => undefined);
};
