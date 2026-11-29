---
id: workspace
title: Workspace, tabs and messages
description: Keep each request attached to the right media and scope.
section: Manual
order: 30
parent: overview
revision: 1
previous: quickstart
next: images
---

## Tabs are media, layers organize an image {#tabs}

A workspace can contain images, videos, GIFs and 3D models in separate tabs. Importing another media while one is open normally adds a tab. Select a tab to return to its annotations and messages. Layers belong to an image; they are not the tabs exported as separate folders.

Save the workspace before closing tabs you still need. An export contains the open tabs, with their relevant output in separate folders. A saved project is the editable copy for continuing later.

## Three message scopes {#messages}

| Where you write | Applies to | Example |
| --- | --- | --- |
| Global message, at the top | Every tab in the workspace | Use the same visual style throughout. |
| General image/video/model message | That media as a whole | Make the lighting warmer in this scene. |
| Selected correction message | One marked area, frame stop or timed annotation | Move this icon to the right of the title. |

General messages are meaningful instructions even when there is no drawn correction. In AI exports they belong in the generated prompt. Human exports retain annotation text without prompt files. Choosing another language translates generated wording, not the text you entered.

## Group related requests {#groups}

Create a **frame** when several shapes, notes or references describe one change. Elements placed in the frame can be linked to it; inspect the linked frame in the selection panel. Move the frame to move its linked items together. Use layers to organize visibility while editing an image.

A blank grouping frame remains in **Save**, but is ignored in a recipient **Export** when it has no meaningful content. Add a clear instruction if its outline is meant to request a change. A dedicated delete marking already expresses a deletion request.

## Navigate without changing the media {#navigation}

On images and videos, use the wheel to zoom and right-button drag to move around the canvas. Zoom changes your view, not the stored image resolution. Use **Fit** where offered to recover the whole video. [3D controls](doc:models#controls) differ.

If switching tabs appears to lose a message, stop editing and [check recovery options](doc:troubleshooting#recovery). Do not overwrite your only project copy while investigating.
