/** Captures the live 9:16 preview at a mobile-resolution output size. */
export function startDownscaledCanvasCapture(sourceCanvas, {
  width = 360,
  height = 640,
  fps = 30,
  documentRef = globalThis.document,
  requestFrame = globalThis.requestAnimationFrame?.bind(globalThis),
  cancelFrame = globalThis.cancelAnimationFrame?.bind(globalThis),
} = {}) {
  if (!sourceCanvas || !(sourceCanvas.width > 0) || !(sourceCanvas.height > 0)) {
    throw new TypeError('A non-empty source canvas is required.');
  }
  if (!(width > 0) || !(height > 0) || !(fps > 0)) throw new RangeError('Capture dimensions and frame rate must be positive.');
  if (Math.abs(sourceCanvas.width / sourceCanvas.height - width / height) > 0.001) {
    throw new RangeError('Source and output capture must use the same aspect ratio.');
  }
  if (!documentRef?.createElement || typeof requestFrame !== 'function' || typeof cancelFrame !== 'function') {
    throw new TypeError('Canvas capture requires document and animation-frame APIs.');
  }

  const canvas = documentRef.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { alpha: false });
  if (!context || typeof canvas.captureStream !== 'function') throw new Error('Downscaled canvas capture is unavailable.');
  context.imageSmoothingEnabled = true;

  let running = true;
  let frameHandle = null;
  let copiedFrames = 0;
  const paint = () => {
    if (!running) return;
    context.drawImage(sourceCanvas, 0, 0, width, height);
    copiedFrames += 1;
    frameHandle = requestFrame(paint);
  };
  paint();
  const stream = canvas.captureStream(fps);

  return Object.freeze({
    canvas,
    stream,
    width,
    height,
    fps,
    get copiedFrames() { return copiedFrames; },
    stop() {
      if (!running) return;
      running = false;
      if (frameHandle !== null) cancelFrame(frameHandle);
    },
  });
}
