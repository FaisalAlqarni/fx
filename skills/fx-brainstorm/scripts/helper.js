// generated from src/skills/fx-brainstorm/scripts/helper.ts by scripts/build: edit there, not here
"use strict";
(() => {
  const MIN_RECONNECT_MS = 500;
  const MAX_RECONNECT_MS = 3e4;
  const TOMBSTONE_AFTER_MS = 15e3;
  function nextReconnectDelay(current, max) {
    return Math.min(current * 2, max);
  }
  if (typeof window !== "undefined") runCompanion();
  function runCompanion() {
    let ws = null;
    let eventQueue = [];
    let reconnectDelay = MIN_RECONNECT_MS;
    let reconnectTimer = null;
    let disconnectedSince = null;
    let everConnected = false;
    let tombstoneShown = false;
    function sessionKey() {
      try {
        return window.sessionStorage && window.sessionStorage.getItem("brainstorm-session-key");
      } catch {
      }
      return null;
    }
    function websocketUrl() {
      const key = sessionKey();
      return "ws://" + window.location.host + (key ? "/?key=" + encodeURIComponent(key) : "");
    }
    function reloadAfterRecovery() {
      const key = sessionKey();
      if (key) {
        window.location.replace("/?key=" + encodeURIComponent(key));
      } else {
        window.location.reload();
      }
    }
    function setStatus(state) {
      const el = document.querySelector(".status");
      if (!el) return;
      const map = {
        connecting: ["Connecting\u2026", "var(--text-tertiary)"],
        connected: ["Connected", "var(--success)"],
        reconnecting: ["Reconnecting\u2026", "var(--warning)"],
        disconnected: ["Disconnected", "var(--error)"]
      };
      const [text, color] = map[state];
      el.textContent = text;
      el.style.setProperty("--status-color", color);
    }
    function showTombstone() {
      if (tombstoneShown) return;
      tombstoneShown = true;
      const el = document.createElement("div");
      el.id = "bs-tombstone";
      el.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:2rem;text-align:center;background:rgba(20,20,22,0.92);color:#f5f5f7;font-family:system-ui,sans-serif";
      el.innerHTML = '<div style="max-width:480px"><h2 style="margin:0 0 .5rem;font-weight:600">Companion paused</h2><p style="margin:0;opacity:.85">This brainstorm companion has stopped. Ask your coding agent to bring it back. This page reconnects automatically.</p></div>';
      if (document.body) document.body.appendChild(el);
    }
    function connect() {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      setStatus(everConnected ? "reconnecting" : "connecting");
      const socket = new WebSocket(websocketUrl());
      ws = socket;
      socket.onopen = () => {
        const recovered = tombstoneShown;
        everConnected = true;
        disconnectedSince = null;
        reconnectDelay = MIN_RECONNECT_MS;
        tombstoneShown = false;
        setStatus("connected");
        eventQueue.forEach((e) => socket.send(JSON.stringify(e)));
        eventQueue = [];
        if (recovered) reloadAfterRecovery();
      };
      socket.onmessage = (msg) => {
        let data;
        try {
          data = JSON.parse(String(msg.data));
        } catch {
          return;
        }
        if (typeof data === "object" && data !== null && "type" in data && data.type === "reload") window.location.reload();
      };
      socket.onclose = () => {
        ws = null;
        if (disconnectedSince === null) disconnectedSince = Date.now();
        if (Date.now() - disconnectedSince >= TOMBSTONE_AFTER_MS) {
          setStatus("disconnected");
          showTombstone();
        } else {
          setStatus("reconnecting");
        }
        reconnectTimer = setTimeout(connect, reconnectDelay);
        reconnectDelay = nextReconnectDelay(reconnectDelay, MAX_RECONNECT_MS);
      };
      socket.onerror = () => {
        try {
          ws?.close();
        } catch {
        }
      };
    }
    function sendEvent(event) {
      event.timestamp = Date.now();
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(event));
      } else {
        eventQueue.push(event);
      }
    }
    const NATIVE_CONTROLS = "button, a, input, select, textarea";
    const isNativeControl = (el) => el.matches(NATIVE_CONTROLS);
    function syncAriaPressed(el) {
      if (!isNativeControl(el) || el.tagName === "BUTTON" || el.hasAttribute("aria-pressed")) {
        el.setAttribute("aria-pressed", String(el.classList.contains("selected")));
      }
    }
    document.querySelectorAll("[data-choice]").forEach((el) => {
      if (isNativeControl(el)) return;
      if (!el.hasAttribute("role")) el.setAttribute("role", "button");
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
      if (!el.hasAttribute("aria-pressed")) syncAriaPressed(el);
    });
    document.addEventListener("click", (e) => {
      if (!(e.target instanceof Element)) return;
      const target = e.target.closest("[data-choice]");
      if (!target) return;
      sendEvent({
        type: "click",
        text: (target.textContent ?? "").trim(),
        choice: target.dataset.choice,
        id: target.id || null
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.defaultPrevented || e.key !== "Enter" && e.key !== " ") return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const origin = e.target;
      if (!(origin instanceof HTMLElement)) return;
      if (origin.isContentEditable || origin.closest(NATIVE_CONTROLS)) return;
      const target = origin.closest("[data-choice]");
      if (!target || isNativeControl(target)) return;
      if (e.key === " ") e.preventDefault();
      if (!e.repeat) target.click();
    });
    window.selectedChoice = null;
    window.toggleSelect = function(el) {
      const container = el.closest(".options") || el.closest(".cards");
      const multi = container && container.dataset.multiselect !== void 0;
      if (container && !multi) {
        container.querySelectorAll(".option, .card, [data-choice]").forEach((o) => o.classList.remove("selected"));
      }
      if (multi) {
        el.classList.toggle("selected");
      } else {
        el.classList.add("selected");
      }
      if (container) container.querySelectorAll("[data-choice]").forEach(syncAriaPressed);
      syncAriaPressed(el);
      window.selectedChoice = el.dataset.choice;
    };
    window.brainstorm = {
      send: sendEvent,
      choice: (value, metadata = {}) => sendEvent({ type: "choice", value, ...metadata })
    };
    connect();
  }
})();
