'use strict';

var react = require('react');
var useHotkeysTs = require('use-hotkeys-ts');
var jsxRuntime = require('react/jsx-runtime');

var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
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
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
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
function SettingsPanel({ appearance, onChange, onClose }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("section", { className: "key-overlay-settings-panel", "aria-label": "HUD settings", children: [
    /* @__PURE__ */ jsxRuntime.jsx("h2", { className: "key-overlay-settings-title", children: "HUD settings" }),
    /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        type: "button",
        className: "key-overlay-settings-close",
        "aria-label": "Close HUD settings",
        onClick: onClose,
        children: "\xD7"
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "key-overlay-settings-fields", children: [
      /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "key-overlay-settings-field", children: [
        "Key background color",
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            type: "text",
            "aria-label": "Key background color",
            value: appearance.backgroundColor,
            onChange: (event) => onChange("backgroundColor", event.currentTarget.value)
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "key-overlay-settings-field", children: [
        "Key background opacity",
        /* @__PURE__ */ jsxRuntime.jsxs("span", { className: "key-overlay-settings-range", children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            "input",
            {
              type: "range",
              "aria-label": "Key background opacity",
              min: "0",
              max: "100",
              step: "1",
              value: appearance.backgroundOpacity,
              onChange: (event) => onChange("backgroundOpacity", Number(event.currentTarget.value))
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsxs("output", { children: [
            appearance.backgroundOpacity,
            "%"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "key-overlay-settings-field", children: [
        "Font family",
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            type: "text",
            "aria-label": "Font family",
            value: appearance.fontFamily,
            onChange: (event) => onChange("fontFamily", event.currentTarget.value)
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "key-overlay-settings-field", children: [
        "Font size (px)",
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            type: "number",
            "aria-label": "Font size",
            min: "8",
            max: "72",
            value: appearance.fontSize,
            onChange: (event) => onChange("fontSize", Number(event.currentTarget.value))
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "key-overlay-settings-field", children: [
        "Text color",
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            type: "text",
            "aria-label": "Text color",
            value: appearance.textColor,
            onChange: (event) => onChange("textColor", event.currentTarget.value)
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs("label", { className: "key-overlay-settings-field", children: [
        "Border radius (px)",
        /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            type: "number",
            "aria-label": "Border radius",
            min: "0",
            max: "32",
            value: appearance.borderRadius,
            onChange: (event) => onChange("borderRadius", Number(event.currentTarget.value))
          }
        )
      ] })
    ] })
  ] });
}

// src/components/appearance.ts
var DEFAULT_APPEARANCE = {
  backgroundColor: "#000000",
  backgroundOpacity: 75,
  fontFamily: "monospace",
  fontSize: 14,
  textColor: "#ffffff",
  borderRadius: 4
};
function parseAlpha(color) {
  var _a;
  const hexMatch = color.match(/^#([\da-f]{4}|[\da-f]{8})$/i);
  if (hexMatch) {
    const alpha = hexMatch[1].length === 4 ? hexMatch[1][3] + hexMatch[1][3] : hexMatch[1].slice(6);
    return Math.round(parseInt(alpha, 16) / 255 * 100);
  }
  const rgbMatch = (_a = color.match(/^rgba\([^)]*,\s*([\d.]+)%?\s*\)$/i)) != null ? _a : color.match(/^rgb\([^)]*\/\s*([\d.]+)%?\s*\)$/i);
  if (rgbMatch) {
    const parsed = Number(rgbMatch[1]);
    const isPercent = /[,/]\s*[\d.]+%\s*\)$/.test(color);
    return Math.round(Math.max(0, Math.min(1, isPercent ? parsed / 100 : parsed)) * 100);
  }
  return void 0;
}
function toHexColor(color) {
  const shortHex = color.match(/^#([\da-f]{3})$/i);
  if (shortHex) {
    return `#${shortHex[1].split("").map((digit) => digit + digit).join("")}`;
  }
  const longHex = color.match(/^#([\da-f]{6})(?:[\da-f]{2})?$/i);
  if (longHex) return `#${longHex[1]}`;
  const rgbMatch = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return `#${rgbMatch.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, "0")).join("")}`;
  }
  return void 0;
}
function readLength(value, fallback) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return fallback;
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) return fallback;
  if (value.endsWith("rem") || value.endsWith("em")) return parsed * 16;
  return parsed;
}
function createInitialAppearance(keyStyle) {
  var _a, _b;
  const originalBackground = typeof keyStyle.backgroundColor === "string" ? keyStyle.backgroundColor : typeof keyStyle.background === "string" && !/(gradient|url)\(/i.test(keyStyle.background) ? keyStyle.background : void 0;
  return {
    backgroundColor: originalBackground ? (_a = toHexColor(originalBackground)) != null ? _a : originalBackground : DEFAULT_APPEARANCE.backgroundColor,
    backgroundOpacity: originalBackground ? (_b = parseAlpha(originalBackground)) != null ? _b : 100 : DEFAULT_APPEARANCE.backgroundOpacity,
    fontFamily: typeof keyStyle.fontFamily === "string" ? keyStyle.fontFamily : DEFAULT_APPEARANCE.fontFamily,
    fontSize: readLength(keyStyle.fontSize, DEFAULT_APPEARANCE.fontSize),
    textColor: typeof keyStyle.color === "string" ? keyStyle.color : DEFAULT_APPEARANCE.textColor,
    borderRadius: readLength(keyStyle.borderRadius, DEFAULT_APPEARANCE.borderRadius)
  };
}
function colorWithOpacity(color, opacity) {
  const normalizedOpacity = Math.max(0, Math.min(100, opacity));
  if (normalizedOpacity === 100) return color;
  const hex = color.match(/^#([\da-f]{6})$/i);
  if (hex) {
    const [red, green, blue] = [0, 2, 4].map((start) => parseInt(hex[1].slice(start, start + 2), 16));
    return `rgba(${red}, ${green}, ${blue}, ${normalizedOpacity / 100})`;
  }
  const rgb = color.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
  if (rgb) return `rgba(${rgb[1]}, ${rgb[2]}, ${rgb[3]}, ${normalizedOpacity / 100})`;
  return `color-mix(in srgb, ${color} ${normalizedOpacity}%, transparent)`;
}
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
  const [appearance, setAppearance] = react.useState(() => createInitialAppearance(keyStyle));
  const [customizedAppearance, setCustomizedAppearance] = react.useState(
    () => /* @__PURE__ */ new Set()
  );
  const updateAppearance = (field, value) => {
    if (typeof value === "number") {
      if (!Number.isFinite(value)) return;
      const bounds = {
        backgroundOpacity: [0, 100],
        fontSize: [8, 72],
        borderRadius: [0, 32]
      };
      const fieldBounds = bounds[field];
      if (fieldBounds) value = Math.max(fieldBounds[0], Math.min(fieldBounds[1], value));
    }
    if (typeof value === "string" && !value.trim()) return;
    setAppearance((current) => __spreadProps(__spreadValues({}, current), { [field]: value }));
    setCustomizedAppearance((current) => new Set(current).add(field));
  };
  const keys = useKeyPresses({
    timeout: resolvedTimeout,
    maxItems: resolvedMaxKeys,
    enabled: !settingsOpen
  });
  const filteredKeys = keys.filter((k) => filterKeys(k.key));
  const resolvedKeyStyle = __spreadValues({}, keyStyle);
  if (customizedAppearance.has("backgroundColor") || customizedAppearance.has("backgroundOpacity")) {
    resolvedKeyStyle.backgroundColor = colorWithOpacity(
      appearance.backgroundColor,
      appearance.backgroundOpacity
    );
  }
  if (customizedAppearance.has("fontFamily")) resolvedKeyStyle.fontFamily = appearance.fontFamily;
  if (customizedAppearance.has("fontSize")) resolvedKeyStyle.fontSize = `${appearance.fontSize}px`;
  if (customizedAppearance.has("textColor")) resolvedKeyStyle.color = appearance.textColor;
  if (customizedAppearance.has("borderRadius")) {
    resolvedKeyStyle.borderRadius = `${appearance.borderRadius}px`;
  }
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
            style: __spreadValues({ animationDuration: `${resolvedTimeout}ms` }, resolvedKeyStyle)
          },
          keyData.id
        )) }),
        enableSettings && /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "key-overlay-settings", children: [
          settingsOpen && /* @__PURE__ */ jsxRuntime.jsx(
            SettingsPanel,
            {
              appearance,
              onChange: updateAppearance,
              onClose: closeSettings
            }
          ),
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
