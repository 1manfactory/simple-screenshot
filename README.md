# Simple Screenshot

A lightweight, free and open-source browser extension for capturing, annotating, and saving screenshots in Chrome and Firefox.

Designed for everyday use with a simple interface, fast workflows, and local image processing.

## Features

### Screenshot Capture

- Capture the visible area of a web page
- Instantly copy the visible page to the clipboard without opening the editor
- Capture a freely selected rectangular area
- Interactive area selection with live pixel dimensions
- Cancel area selection with Escape
- Support for browser zoom and high-DPI displays
- Preserve the original screenshot resolution
- Automatically return to the original browser tab when closing the editor
- Full-page screenshots with automatic scrolling and stitching
- Progress indicator with cancellation for full-page captures

### User Interface

- Redesigned popup with clearly grouped capture actions
- Editor toolbar with SVG icons and grouped drawing tools
- Sticky toolbar for editing long screenshots
- Automatic light and dark mode support

### Screenshot Editor

- Draw arrows and rectangles
- Draw freehand annotations
- Insert text
- Customize colors, line widths, and font sizes
- Undo and redo changes
- Copy screenshots to the clipboard
- Download screenshots as PNG files

## Privacy

All screenshot processing takes place locally in your browser.

- No tracking
- No telemetry
- No analytics
- No external services
- No user accounts
- No user data collection

Screenshots are never uploaded to external servers.

### Browser Permissions

Simple Screenshot uses only the following browser permissions:

| Permission | Purpose |
|---|---|
| `activeTab` | Capture the currently active browser tab |
| `storage` | Temporarily transfer screenshots to the editor |
| `scripting` | Enable interactive area selection and full-page capture on the current web page |

No permanent access to all websites is required.

See [PRIVACY.md](PRIVACY.md) for further information.

## Installation

Browser-specific packages are available on the [GitHub Releases](https://github.com/1manfactory/simple-screenshot/releases) page.

### Chrome

1. Download the latest Chrome ZIP package.
2. Extract the ZIP archive to a permanent local directory.
3. Open `chrome://extensions/`.
4. Enable Developer mode.
5. Click **Load unpacked**.
6. Select the extracted directory.

### Firefox

1. Download the latest Firefox ZIP package.
2. Extract the ZIP archive to a local directory.
3. Open `about:debugging#/runtime/this-firefox`.
4. Click **Load Temporary Add-on**.
5. Select the `manifest.json` file in the extracted directory.

Note: Temporarily installed Firefox extensions are removed when Firefox restarts.

Official browser store releases are planned.

## Usage

Click the Simple Screenshot icon in your browser toolbar.

| Button | Action |
|---|---|
| Selected Area | Select a rectangular area and open it in the editor |
| Visible Page | Capture the visible page and open it in the editor |
| Full Page | Capture the entire page using automatic scrolling and stitching |
| Copy Visible Page | Copy the visible page directly to the clipboard |

Area selection and full-page capture are not available on protected browser pages or other pages where script injection is restricted.

Full-page capture can be cancelled at any time using the dedicated progress window. Extremely large pages may exceed the supported image dimensions.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| Ctrl+C | Copy screenshot |
| Ctrl+Z | Undo |
| Ctrl+Y | Redo |
| Ctrl+Shift+Z | Redo |
| Esc | Cancel current drawing gesture or deselect tool |

During area selection, Escape cancels the selection.

## Development

Simple Screenshot uses a shared codebase for Chrome and Firefox. Browser-specific manifests are generated automatically during the build process.

### Build Requirements

- Git
- PowerShell 5.1 or later

No package manager, external libraries, or compilation tools are required.

### Build

Clone the repository:

```bash
git clone https://github.com/1manfactory/simple-screenshot.git
cd simple-screenshot
```

Run the build script:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1
```

The build script generates browser-specific development directories and release archives:

```text
dist/
├── chrome/
├── firefox/
├── simple-screenshot-1.3.1-chrome.zip
└── simple-screenshot-1.3.1-firefox.zip
```

### Local Testing

- Chrome: Load the `dist/chrome/` directory as an unpacked extension.
- Firefox: Load `dist/firefox/manifest.json` as a temporary add-on.

After modifying the source code, run the build script again and reload the extension in your browser.

The unpacked development builds and their corresponding release archives contain identical files.

## Technology

- WebExtensions API
- Manifest V3
- Vanilla JavaScript
- HTML5 Canvas
- OffscreenCanvas
- Clipboard API
- CSS

No frameworks, runtime dependencies, or external services.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history and release notes.

## Issues and Feedback

Bug reports and feature requests are welcome via [GitHub Issues](https://github.com/1manfactory/simple-screenshot/issues).

## License

Free and open-source software released under the [MIT License](LICENSE).

## Author

Jürgen Schulze – [1manfactory](https://github.com/1manfactory)

Website: [1manfactory.com](https://1manfactory.com/)