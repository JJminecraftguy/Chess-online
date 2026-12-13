// engine-worker.js
let bootstrapped = false;

self.onmessage = async (ev) => {
  const msg = ev.data;

  // First message from the page: hand over the blob URLs and start the engine.
  if (!bootstrapped && msg && msg.type === "boot") {
    bootstrapped = true;
    self.Module = {
      locateFile(name) {
        return Object.prototype.hasOwnProperty.call(msg.locate, name)
          ? msg.locate[name]
          : name;
      },
    };
    importScripts(msg.jsUrl);   // real blob URL created by the page, type application/javascript
    return;
  }

  // After boot, forward UCI commands into the engine's stdin-equivalent.
  if (bootstrapped && typeof msg === "string") {
    // Stockfish's Emscripten glue reads postMessage when ENVIRONMENT_IS_WORKER.
    self.postMessage(msg); // no-op guard; real engine handling is internal
    // In practice the glue installs its own onmessage; we only need boot.
  }
};
