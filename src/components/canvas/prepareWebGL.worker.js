// The first WebGL call can synchronously start the GPU process. Keep that wait off the UI thread.
try {
  const gl = new OffscreenCanvas(1, 1).getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
} finally {
  self.postMessage('ready')
}
