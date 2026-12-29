# Privacy Policy – Simple Screenshot

Last updated: December 29, 2026

## Overview

Simple Screenshot is a free and open-source browser extension developed by Jürgen Schulze (1manfactory).

The extension allows users to capture, annotate, copy, and save screenshots of visible web pages, selected rectangular areas, or entire web pages.

## Data Collection

Simple Screenshot does not collect, transmit, sell, or share personal data with the developer or any third party.

The extension does not collect browsing history, website content, usage statistics, or other user information for tracking, analytics, advertising, or any other secondary purpose.

## Screenshot Processing

Screenshots are captured only when explicitly requested by the user. All image processing, cropping, and editing take place locally within the browser.

When a screenshot is opened in the editor, image data is temporarily stored in the browser's session storage to transfer the captured image to the screenshot editor.

When using the direct clipboard capture feature, the screenshot is copied directly to the user's clipboard without opening the editor or storing the image in the extension's session storage.

Users can annotate screenshots, copy them to their clipboard, or download them as PNG files.

Screenshots are never uploaded to external servers.

## Area Selection

When the user activates the area selection feature, the extension temporarily injects a script into the active web page.

This script displays an interactive selection overlay and determines the coordinates and dimensions of the selected area.

The overlay is removed when the selection is completed or canceled. The selected coordinates are processed locally and used exclusively to crop the screenshot.

The extension does not extract website text, form data, credentials, or other page content separately from the requested screenshot.

## Full-Page Capture

When the user activates the full-page capture feature, the extension temporarily injects a script into the active web page.

The script determines the page dimensions and automatically scrolls through the page to capture individual screenshots. These screenshots are combined locally into a single image.

During capture, the extension may temporarily adjust scrolling behavior, scrollbar visibility, and the positioning or visibility of fixed and sticky page elements to improve screenshot quality.

The extension attempts to restore the original scroll position and modified page styles when the capture is completed, canceled, or fails.

Capture progress is displayed in a dedicated progress window. The user can cancel the capture during processing.

All captured images and page dimensions are processed locally. No screenshot data or page information is transmitted to external servers.

## Browser Permissions

Simple Screenshot requires the following browser permissions:

- **activeTab:** Allows the extension to temporarily access and capture the visible content of the active browser tab when explicitly requested by the user.
- **storage:** Allows the extension to temporarily store screenshot data and capture progress information within the browser session.
- **scripting:** Allows the extension to inject scripts for interactive area selection and full-page capture into the active web page when explicitly requested by the user.

These permissions are used exclusively to provide the extension's functionality.

Simple Screenshot does not request permanent access to all websites or monitor browsing activity in the background.

## External Services

Simple Screenshot does not use external servers, analytics, tracking technologies, advertising, or telemetry.

No user account is required.

The extension does not require an internet connection for screenshot processing or editing.

## Data Retention

Screenshot data stored in the extension's session storage is temporary and is cleared when the browser session ends or the extension is unloaded.

Selection coordinates, page dimensions, scroll positions, and capture progress information are used temporarily during screenshot processing.

The extension does not maintain a persistent screenshot history.

Downloaded screenshots and clipboard contents remain under the user's control.

## Third-Party Dependencies

Simple Screenshot does not use external JavaScript libraries, third-party SDKs, or remotely hosted executable code.

## Source Code

The complete source code is publicly available under the MIT License:

https://github.com/1manfactory/simple-screenshot

## Changes to This Privacy Policy

This privacy policy may be updated to reflect changes in the extension's functionality or required browser permissions.

The current version is available in the project's public GitHub repository.

## Contact

For privacy-related questions, please use the project's GitHub issue tracker:

https://github.com/1manfactory/simple-screenshot/issues

Please do not include confidential screenshots or personal information in public issue reports.