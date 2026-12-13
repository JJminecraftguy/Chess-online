self.addEventListener("message", function boot(ev) {
  const msg = ev.data;
  if (!msg || msg.type !== "boot") return;

  self.Module = {
    locateFile(name) {
      return Object.prototype.hasOwnProperty.call(msg.locate, name)
        ? msg.locate[name]
        : name;
    },
    onRuntimeInitialized() {
      // Glue has installed its own onmessage handler; safe to accept UCI.
      self.postMessage("__engine_ready__");
    },
  };

  importScripts(msg.jsUrl);

  // Fallback if this build doesn't call onRuntimeInitialized.
  setTimeout(() => self.postMessage("__engine_ready__"), 100);
});
