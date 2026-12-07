'use strict';

var react = require('react');
var useHotkeysTs = require('use-hotkeys-ts');
var jsxRuntime = require('react/jsx-runtime');

var __defProp = Object.defineProperty;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var DEFAULT_TIMEOUT = 1500;
var DEFAULT_MAX_ITEMS = 10;
function useKeyPresses(options = {}) {
  const { timeout = DEFAULT_TIMEOUT, maxItems = DEFAULT_MAX_ITEMS, enabled = true } = options;
  const [pressedKeys, setPressedKeys] = react.useState([]);
  const heldKeys = react.useRef(/* @__PURE__ */ new Set());
  const pendingModifierKeys = react.useRef(/* @__PURE__ */ new Map());
  const maxItemsRef = react.useRef(maxItems);
  const enabledRef = react.useRef(enabled);
  maxItemsRef.current = maxItems;
  enabledRef.current = enabled;
  const getKeyId = (event) => {
    const key = event.key.toLowerCase();
    const isModifier = ["shift", "control", "alt", "meta"].includes(key);
    return isModifier ? key : event.code || key;
  };
  const getModifiers = (event) => ({
    shift: event.shiftKey,
    ctrl: event.ctrlKey,
    alt: event.altKey,
    meta: event.metaKey
  });
  const getModifierId = (key) => {
    switch (key.toLowerCase()) {
      case "shift":
      case "control":
      case "alt":
      case "meta":
        return key.toLowerCase();
      default:
        return void 0;
    }
  };
  const addPressedKey = (key, modifiers) => {
    const newKey = {
      key,
      modifiers,
      timestamp: Date.now(),
      id: generateId()
    };
    setPressedKeys((prev) => {
      const updatedKeys = [...prev, newKey];
      return updatedKeys.slice(
        Math.max(0, updatedKeys.length - maxItemsRef.current)
      );
    });
  };
  const generateId = () => {
    return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
  };
  useHotkeysTs.useHotkeys("*", (e) => {
    if (!enabledRef.current) return;
    const keyId = getKeyId(e);
    if (heldKeys.current.has(keyId)) return;
    heldKeys.current.add(keyId);
    if (getModifierId(e.key)) {
      pendingModifierKeys.current.set(keyId, {
        key: e.key,
        modifiers: getModifiers(e)
      });
      return;
    }
    pendingModifierKeys.current.clear();
    addPressedKey(e.key, getModifiers(e));
  });
  react.useEffect(() => {
    if (!enabled) {
      heldKeys.current.clear();
      pendingModifierKeys.current.clear();
      setPressedKeys([]);
    }
    const handleKeyUp = (event) => {
      const keyId = getKeyId(event);
      heldKeys.current.delete(keyId);
      const pendingModifier = pendingModifierKeys.current.get(keyId);
      if (pendingModifier) {
        pendingModifierKeys.current.delete(keyId);
        addPressedKey(pendingModifier.key, pendingModifier.modifiers);
      }
    };
    const clearHeldKeys = () => {
      heldKeys.current.clear();
      pendingModifierKeys.current.clear();
    };
    document.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearHeldKeys);
    const interval = setInterval(() => {
      setPressedKeys((keys) => {
        const activeKeys = keys.filter((key) => Date.now() - key.timestamp < timeout);
        return activeKeys.length === keys.length ? keys : activeKeys;
      });
    }, 200);
    return () => {
      document.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearHeldKeys);
      clearInterval(interval);
      heldKeys.current.clear();
      pendingModifierKeys.current.clear();
    };
  }, [enabled, timeout]);
  return pressedKeys;
}
var KeyItem = ({ keyData, style = {} }) => {
  var _a;
  const { key, modifiers } = keyData;
  const normalizedKey = key.toLowerCase();
  const keyLabels = {
    shift: "Shift",
    control: "Ctrl",
    ctrl: "Ctrl",
    alt: "Alt",
    meta: "Meta",
    " ": "Space"
  };
  const keyLabel = (_a = keyLabels[normalizedKey]) != null ? _a : key;
  const isShiftProducedSymbol = key.length === 1 && /[\p{P}\p{S}]/u.test(key);
  const modKeys = [
    modifiers.ctrl && normalizedKey !== "control" && "Ctrl",
    modifiers.alt && normalizedKey !== "alt" && "Alt",
    modifiers.shift && normalizedKey !== "shift" && !isShiftProducedSymbol && "Shift",
    modifiers.meta && normalizedKey !== "meta" && "Meta"
  ].filter(Boolean).join(" + ");
  const label = modKeys ? `${modKeys} + ${keyLabel}` : keyLabel;
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className: "key-item", style, children: label });
};
function KeyOverlay({
  position = "bottom-right",
  style = {},
  keyStyle = {},
  maxKeys,
  timeout,
  filterKeys = () => true,
  className = "",
  enableSettings = false
}) {
  const resolvedTimeout = timeout != null ? timeout : 1500;
  const resolvedMaxKeys = maxKeys != null ? maxKeys : 5;
  if (!Number.isFinite(resolvedTimeout) || resolvedTimeout <= 0) {
    throw new RangeError("KeyOverlay: timeout must be a finite number greater than 0.");
  }
  if (!Number.isSafeInteger(resolvedMaxKeys) || resolvedMaxKeys <= 0) {
    throw new RangeError("KeyOverlay: maxKeys must be a positive safe integer.");
  }
  const [settingsOpen, setSettingsOpen] = react.useState(false);
  const settingsToggleRef = react.useRef(null);
  const keys = useKeyPresses({
    timeout: resolvedTimeout,
    maxItems: resolvedMaxKeys,
    enabled: !settingsOpen
  });
  const filteredKeys = keys.filter((k) => filterKeys(k.key));
  const closeSettings = () => {
    var _a;
    setSettingsOpen(false);
    (_a = settingsToggleRef.current) == null ? void 0 : _a.focus();
  };
  if (filteredKeys.length === 0 && !enableSettings) {
    return null;
  }
  const positionStyles = {
    "top-left": { top: 16, left: 16, bottom: "auto", right: "auto" },
    "top-right": { top: 16, right: 16, bottom: "auto", left: "auto" },
    "bottom-left": { bottom: 16, left: 16, top: "auto", right: "auto" },
    "bottom-right": { bottom: 16, right: 16, top: "auto", left: "auto" },
    "center": { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }
  };
  const handleKeyDown = (event) => {
    if (settingsOpen && event.key === "Escape") {
      event.stopPropagation();
      closeSettings();
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      className: `key-overlay-host key-overlay-host--${position}`,
      style: positionStyles[position],
      onKeyDown: handleKeyDown,
      children: [
        filteredKeys.length > 0 && /* @__PURE__ */ jsxRuntime.jsx("div", { className: `key-overlay ${className}`, style, children: filteredKeys.map((keyData) => /* @__PURE__ */ jsxRuntime.jsx(
          KeyItem,
          {
            keyData,
            style: __spreadValues({ animationDuration: `${resolvedTimeout}ms` }, keyStyle)
          },
          keyData.id
        )) }),
        enableSettings && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "key-overlay-settings", children: [
          settingsOpen && /* @__PURE__ */ jsxRuntime.jsxs("section", { className: "key-overlay-settings-panel", "aria-label": "HUD settings", children: [
            /* @__PURE__ */ jsxRuntime.jsx("h2", { className: "key-overlay-settings-title", children: "HUD settings" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                type: "button",
                className: "key-overlay-settings-close",
                "aria-label": "Close HUD settings",
                onClick: closeSettings,
                children: "\xD7"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              type: "button",
              className: "key-overlay-settings-toggle",
              ref: settingsToggleRef,
              "aria-label": "HUD settings",
              "aria-expanded": settingsOpen,
              onClick: () => setSettingsOpen((open) => !open),
              children: "\u2699"
            }
          )
        ] })
      ]
    }
  );
}

exports.KeyOverlay = KeyOverlay;
