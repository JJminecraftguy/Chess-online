self.addEventListener("message", function boot(ev) {
  const msg = ev.data;
  if (!msg || msg.type !== "boot") {
    self.postMessage({ type: "debug", text: "worker: ignoring non-boot message: " + JSON.stringify(msg) });
    return;
  }

  self.postMessage({ type: "debug", text: "worker: received boot" });

  self.Module = {
    locateFile(name) {
      const found = Object.prototype.hasOwnProperty.call(msg.locate, name);
      const r = found ? msg.locate[name] : name;
      self.postMessage({ type: "debug", text: "worker: locateFile(" + name + ") → " + (found ? "blob URL" : "UNMAPPED → " + r) });
      return r;
    },
    onRuntimeInitialized() {
      self.postMessage({ type: "debug", text: "worker: onRuntimeInitialized fired" });
      self.postMessage("__engine_ready__");
    },
  };

  self.postMessage({ type: "debug", text: "worker: calling importScripts (" + msg.jsUrl.slice(0, 40) + "…)" });
  try {
    importScripts(msg.jsUrl);
    self.postMessage({ type: "debug", text: "worker: importScripts returned OK" });
  } catch (err) {
    self.postMessage({ type: "debug", text: "worker: importScripts THREW: " + (err && err.message || err) });
    self.postMessage({ type: "debug", text: "worker: stack: " + (err && err.stack || "") });
  }

  setTimeout(() => {
    self.postMessage({ type: "debug", text: "worker: 1s fallback timer fired" });
    self.postMessage("__engine_ready__");
  }, 1000);
});
