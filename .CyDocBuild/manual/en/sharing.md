---
id: sharing
title: Save, export and share
description: Keep an editable master and choose a lighter recipient package.
section: Manual
order: 70
parent: overview
revision: 1
previous: models
next: integration
---

## Save is your editable master {#save}

**Save** writes a reopenable .cyannota project containing the workspace, its messages, annotations and source media. The .cyannota extension identifies a ZIP-based project; .cyannota.zip and older exported ZIP packages can also be opened. Save keeps editing structure such as empty grouping frames.

Use **Open** to resume a project. Keep a file copy outside browser storage: a local draft or desktop recovery checkpoint is useful, but clearing application data can remove it.

## Export is for the recipient {#export}

**Export** opens a preparation panel. Review the audience, media options and prompt if offered, then use the final save or clipboard action. On desktop the native save dialog appears when that action is chosen. The default directory is Downloads until a successful save establishes a remembered directory.

| Audience | Included written feedback | Prompt files |
| --- | --- | --- |
| Human | General and individual annotation text | None |
| AI | General and individual instructions plus structured generated wording | Included in the selected language |

Your own text is not automatically translated. Global workspace instructions and general media messages are part of AI prompts even without a drawn correction. Empty grouping frames with no meaningful content are omitted from recipient exports, while Save retains them.

```diagram
{"type":"flow","title":"Choose the package","description":"Save for continued editing; export according to the recipient.","nodes":[{"id":"work","label":"Annotated workspace","x":0,"y":100},{"id":"master","label":"Save: sources and editing state","x":260,"y":0},{"id":"human","label":"Human export: written feedback","x":260,"y":130},{"id":"ai","label":"AI export: feedback and prompts","x":260,"y":260}],"edges":[{"from":"work","to":"master"},{"from":"work","to":"human"},{"from":"work","to":"ai"}]}
```

## Control package size {#size}

An export organizes open tabs into folders. Image optimization can reduce large image packages; review the quality setting against readable small text. Video/GIF output can be trimmed and compressed locally. Selected frame stops export still images instead of requiring the whole source sequence.

Recipient exports omit original videos unless you select their inclusion option. Save keeps originals for future editing. A lighter export therefore need not contain everything in your saved master. Check that the recipient has the visual references and media needed to understand the request.

## Files, clipboard and previews {#clipboard}

On supported desktop systems, use **ZIP clipboard** to copy an archive without first choosing a permanent save location. Copy-after-export is also available. Paste into a destination that accepts files; a text-only input cannot receive an archive. The browser's clipboard and download permissions may limit equivalent actions. Use a normal download when copy is unavailable.

Export filenames can be numbered to avoid replacing an existing file. Confirm the completed path or download before closing. A project preview can display its first thumbnail, tab count and annotation count without loading every media. [Integrated editors](doc:integration) can send their result directly to the host application.
