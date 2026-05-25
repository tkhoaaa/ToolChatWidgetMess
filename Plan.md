DEVELOPMENT PLAN DOCUMENT: FB CHAT WIDGET TOOL
1. Project Overview
Objective: Create an ultra-lightweight Desktop application that displays the Messenger/Facebook chat box as a floating widget.

Core Features:

Frameless Window to optimize screen space.

Always on top.

Freely draggable across the Desktop.

Auto-login/session retention via platform web Cookies.

2. Tech Stack Selection
Core Framework: Electron.js (Node.js) - Wraps a web page into a Desktop App.

Language: JavaScript / TypeScript.

Styling (Optional): Tailwind CSS (if building a custom top toolbar for Close/Minimize buttons).

Communication (IPC): Signal transmission between the Main Process (OS) and Renderer Process (Web UI) to handle window dragging.

3. Implementation Phases
Phase 1: Window Setup and Configuration
Step 1: Initialize the Node.js project (npm init) and install Electron (npm install electron --save-dev).

Step 2: Build main.js. Initialize a BrowserWindow with mandatory properties:

width: 400, height: 600 (Default dimensions of a chat box).

frame: false (Hides the default Windows/macOS title bar).

alwaysOnTop: true (Pins the window above all other applications).

transparent: true (Allows transparent rounded corners if needed).

Phase 2: Content Embedding and UI Manipulation (DOM Manipulation)
Step 1: Instead of loading a local HTML file, use the command win.loadURL('[https://www.messenger.com/](https://www.messenger.com/)').

Step 2: Inject CSS into the webpage. Since Messenger has a two-column layout (Friends List & Chat Box), you need a background script (Preload script) to:

Use display: none; to hide the friends list column.

Force the current chat column width to 100% of the window width.

Step 3: Create a Drag Region. Configure the CSS property -webkit-app-region: drag; on the chat box header (the person's name) so users can click and hold to drag the entire window.

Phase 3: UX & Performance Optimization
Session Retention: Ensure the Electron session is saved between app restarts to prevent repeated logins.

Global Shortcuts: Implement a hotkey like Ctrl + Shift + M (or any custom combination) to quickly toggle the chat widget's visibility without using a mouse.

Phase 4: Testing
To ensure tool stability, you can apply test cases or use auto-test tools (like Playwright) for the following scenarios:

UI Test: Ensure the injected CSS layout does not break when Facebook updates its HTML classes (which happens very frequently).

Integration Test: Verify that the message send/receive flow operates smoothly within the webview environment.

System Test: Monitor the application's RAM usage to prevent memory leaks when the app is left running for extended periods.

Phase 5: Build & Distribution
Use the electron-builder library to package the source code into a standalone executable file (.exe for Windows)