# react-keycast

React HUD for showing recent keyboard input in recordings, demos, and tutorials.

## Install

```sh
npm install react-keycast
```

React 17 or later is required.

## Use

```tsx
import { KeyOverlay } from "react-keycast";
import "react-keycast/style.css";

export function Demo() {
  return <KeyOverlay position="bottom-right" />;
}
```

The overlay listens for key presses outside form controls and editable content. The underlying `use-hotkeys-ts` package provides the global keyboard listener.

## Demo

[Try the interactive demo in CodeSandbox](https://codesandbox.io/p/devbox/trusting-moore-9jyhqx).

## Props

| Prop | Default | Description |
| --- | --- | --- |
| `position` | `"bottom-right"` | One of `top-left`, `top-right`, `bottom-left`, `bottom-right`, or `center`. |
| `maxKeys` | `5` | Maximum number of recent key entries to display. |
| `timeout` | `1500` | Time in milliseconds before a key entry is removed. |
| `filterKeys` | Show all keys | Predicate that receives the key name and decides whether to display it. |
| `style` | `{}` | Inline styles for the overlay container. |
| `keyStyle` | `{}` | Inline styles for each key entry. |
| `className` | `""` | Additional class for the overlay container. |
| `enableSettings` | `false` | Shows a settings button on the HUD with controls for key background color and opacity, font family and size, text color, and border radius. |

## Styling

Import `react-keycast/style.css` once in the application entry point. You can override `.key-overlay`, `.key-item`, and the `.key-overlay-settings-*` classes with your own CSS, or use `style`, `keyStyle`, and `className` props.

Enable the built-in settings panel with `enableSettings`:

```tsx
<KeyOverlay enableSettings position="bottom-right" />
```

The appearance controls update key badges immediately. Color fields accept CSS color values such as `#f5deb3`, `red`, or `rgb(245, 222, 179)`. Existing `keyStyle` values are preserved until the matching control is changed. Changes are held in component state and reset when the `KeyOverlay` unmounts. While the settings panel is open, key capture is paused and visible key entries are cleared.

## License

MIT
