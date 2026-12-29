# Changelog

## [1.3.1] - 2026-12-29

### Added
- Full-page screenshot capture with automatic scrolling and stitching.
- Dedicated progress window with progress indicator and cancellation.
- Visible error messages for failed full-page captures.
- Light and dark mode support for the popup and editor.

### Changed
- Redesigned popup with grouped capture actions and descriptive labels.
- Redesigned editor toolbar with SVG icons and grouped drawing tools.
- Sticky editor toolbar for editing long screenshots.
- Popup version number is now read directly from the extension manifest.
- Improved progress window focus and dismissal behavior.

### Fixed
- Popup error messages no longer remove button icons and descriptions.

## [1.2.0] - 2026-12-29

### Added

- Interactive rectangular screenshot selection.
- Shaded selection overlay with live dimensions.
- Automatic cropping and opening in the screenshot editor.
- Escape key support to cancel selection.
- Support for browser zoom and high-DPI displays.

### Changed

- Added the scripting permission for area selection.
- Introduced cross-browser background processing.
- Separate Chrome and Firefox builds with browser-specific manifests.
- Dedicated unpacked build directories for local development and testing.
- Eliminated browser-specific manifest warnings.

## [1.1.0] - 2026-12-29

### Added

- Direct screenshot copying via the "Copy Visible Page" button without opening the editor.

### Compatibility

- Tested in Chrome and Firefox.
- No additional browser permissions required.

## [1.0.1] - 2026-12-29

### Changed

- Version increment for the initial Firefox Add-ons submission.

## [1.0.0] - 2026-12-29

### Added

- Initial public release.
- Visible page screenshot capture.
- Screenshot editor with arrows, rectangles, freehand drawing, and text.
- Customizable colors, line widths, and font sizes.
- Undo and redo.
- Clipboard support.
- PNG download.
- Chrome and Firefox compatibility.

### Fixed

- Closing the screenshot editor now returns to the original browser tab instead of the adjacent tab.