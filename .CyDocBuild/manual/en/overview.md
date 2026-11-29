---
id: overview
title: CyAnnota
description: Choose a workflow for image, video, GIF and 3D feedback.
section: Manual
order: 10
revision: 1
previous:
next: quickstart
---

## Visual feedback for people and teams {#about}

CyAnnota helps you show what should change in an image, video, GIF or 3D model. Mark a location, describe the request and share an editable package with a person, a team or an AI tool. Markings communicate requests; they do not modify the original video or mesh.

This manual covers the **0.4.6, in beta**. Published downloads can be older. Check the version below the application logo before comparing controls. The browser edition processes media on your computer; it downloads its application resources and checks GitHub for releases. The manual itself works offline.

## Choose your route {#getting-started}

| Your goal | Start here |
| --- | --- |
| Make your first annotated package | [Five-minute walkthrough](doc:quickstart) |
| Organize several media and messages | [Workspace and tabs](doc:workspace) |
| Explain a change on a screenshot | [Image tools](doc:images) |
| Comment on a sequence or selected frame | [Video and GIF](doc:videos) |
| Mark an approximate area on a mesh | [3D feedback](doc:models) |
| Send the right files to someone | [Save and export](doc:sharing) |
| Run the app or resolve a problem | [Installation](doc:installation) · [Troubleshooting](doc:troubleshooting) |

```diagram
{"type":"flow","title":"From media to feedback","description":"Keep an editable project and prepare a separate package for the recipient.","nodes":[{"id":"open","label":"Open media","x":0,"y":0},{"id":"annotate","label":"Mark and explain","x":220,"y":0},{"id":"save","label":"Save editable project","x":440,"y":0},{"id":"export","label":"Export for a recipient","x":440,"y":150}],"edges":[{"from":"open","to":"annotate"},{"from":"annotate","to":"save"},{"from":"annotate","to":"export"}]}
```

## Languages and help {#help}

English is the default. Choose **Français** in the application to change its interface and generated prompts. Text you wrote stays as written. Choose the manual language separately in its reader. **Help / F1** opens the relevant manual topic from the editor.

Search this manual with **Ctrl+K**. Use the topic tree or the previous/next links to follow a route. Images and diagrams enlarge inside this window; **Escape** closes their enlarged view. Bookmarks and personal reading notes belong to this reader, not to your CyAnnota project.

CyAnnota is licensed under **AGPL-3.0-only**. The integration SDK has its own MIT notice; the CyDoc reader is MIT licensed. These component licenses do not change the application license.
