let supported: boolean | undefined;

/**
 * Whether this browser can create a WebGL context. Checked once and cached.
 * False when WebGL is switched off (e.g. Brave's fingerprinting shields).
 */
export function supportsWebGL() {
  if (supported === undefined) {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      supported = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      supported = false;
    }
  }
  return supported;
}
