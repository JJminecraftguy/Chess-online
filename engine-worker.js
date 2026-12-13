let booted = false;
let readySignaled = false;

function dbg(t) {
  try { self.postMessage({ type: "debug", text: "worker: " + t }); } catch (e) {}
}

function signalReady(reason) {
  if (readySignaled) return;
  readySignaled = true;
  dbg("signaling __engine_ready__ (" + reason + ")");
  self.postMessage("__engine_ready__");
}

self.addEventListener("message", function (ev) {
  if (booted) return;
  const msg = ev.data;
  if (!msg || msg.type !== "boot") {
    dbg("ignoring pre-boot message: " + JSON.stringify(msg));
    return;
  }
  booted = true;
  dbg("received boot");

  self.Module = {
    locateFile(name) {
      const hit = Object.prototype.hasOwnProperty.call(msg.locate, name);
      dbg("locateFile(" + name + ") → " + (hit ? "blob URL" : "UNMAPPED → " + name));
      return hit ? msg.locate[name] : name;
    },
    onRuntimeInitialized() {
      dbg("onRuntimeInitialized fired");
      signalReady("onRuntimeInitialized");
    },
  };

  dbg("calling importScripts (" + msg.jsUrl.slice(0, 60) + "…)");
  try {
    importScripts(msg.jsUrl);
    dbg("importScripts returned OK");
  } catch (err) {
    dbg("importScripts THREW: " + (err && err.message || err));
    dbg("stack: " + (err && err.stack || "(none)"));
  }

  setTimeout(() => {
    dbg("1s fallback timer");
    signalReady("fallback timer");
  }, 1000);
});
