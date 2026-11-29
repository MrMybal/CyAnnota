---
id: quickstart
title: Your first feedback package
description: Import an image, explain a change, save and share it.
section: Manual
order: 20
parent: overview
revision: 1
previous: overview
next: workspace
---

## Goal and preparation {#prepare}

You will create one annotated image and a package another person can read. Have a PNG, JPEG or WebP ready and [open CyAnnota](https://mrmybal.github.io/CyAnnota/), or start your installed copy. No account is needed.

```image
{"id":"workspace-preview","src":"assets/workspace.png","alt":"CyAnnota workspace: media tabs across the top, tools on the left, messages and layers on the right, and media import in the center.","controls":"minimal"}
```

## Make and check the package {#walkthrough}

```steps
{"items":[{"title":"Open your image","body":"Choose an image on the empty board, drag the file onto it, or paste a copied image with Ctrl+V.","result":"The image fills the board and its name appears in a tab.","troubleshooting":"If paste gives no image, choose the file instead. See [import problems](doc:troubleshooting#import)."},{"title":"Mark one change","body":"Choose the rectangle tool, draw around the area, and write a specific request in the message field. For example: ‘Increase the title size and align it with the left edge of the image.’","result":"A numbered correction and your text appear together."},{"title":"Add context","body":"Write a general message for this image. Use Global message for instructions that apply to every tab.","result":"The local image message and workspace message have different scopes."},{"title":"Keep an editable copy","body":"Choose Save and finish saving the .cyannota project. Remember where it was written.","result":"A project file exists outside the application and can be reopened."},{"title":"Prepare the recipient package","body":"Choose Export, select Human or AI and review its contents. Save the ZIP, or use ZIP clipboard on supported desktop systems.","result":"Human keeps written feedback without prompts. AI adds generated prompts containing general and individual instructions.","troubleshooting":"Opening the export panel alone does not write a file. Use its final save/copy action and wait for completion."}]}
```

## Before sending {#review}

Reopen the saved project with **Open** and check your message. To verify a recipient package, inspect its annotated image and, in AI mode, its prompt. Attach the actual package when sharing; a copied prompt alone does not include the media. Continue with [tabs and message scopes](doc:workspace) or [image tools](doc:images).
