---
name: blood-animate
description: Add animated UI components, 3D scenes and WGSL shaders to a Blood v0.0.28 project.
---

# Blood Animate

1. Find names in `llms.txt`, or run `npx blood-animate list <word>`.
2. Run `npx blood-animate add <name> [name..]` inside the project. The theme and helpers come along. Your edited files are never replaced without `--force`.
3. If `package.blood` lacks `ui` or `motion`, show the user the `blood pkg add` commands the tool prints. `ui` needs native access, so let the user approve it.
4. Copy the call from the `// @demo` line at the top of the file. Swap the demo state `s` for the app's own state and `.Toggle` or `Msg.Pick` for its own messages.
5. Files marked `// @live` read the clock, so the app must keep asking for frames while they show.
6. Run `blood check`.
