---
id: troubleshooting
title: Troubleshooting
description: Find a symptom, check its cause and confirm recovery.
section: Manual
order: 100
parent: overview
revision: 1
previous: installation
next:
---

## A paste or drop imports nothing {#import}

Check whether the clipboard contains a real file/image or only a path, and whether the browser allowed access. Try the file picker with the same file. Drop on the main canvas for media, or on a selected correction's reference area for a reference. In a protected integration, use the host's allowed import route; CyAI workspace sessions allow added tabs.

**Success:** a media tab or intended reference thumbnail appears. If only one method fails, keep its exact error and the browser/application version when reporting it.

## The video is black or cannot be read {#video}

An MP4 container does not identify its codec. Try the local compatible-preview conversion when offered and wait for completion. If the converted preview still fails, record its exact error; try a shorter clip exported with a codec your browser supports. Large or complex videos may exceed memory available to local conversion.

**Success:** duration is nonzero, the picture advances during playback and seeking shows a new frame. Do not annotate a black preview assuming the underlying frame was captured.

## A 3D tab opens but no model appears {#models}

Read the notice at the bottom of the 3D view. Check WebGL 2 availability, graphics acceleration and the model's companion assets. Try a self-contained GLB. If conversion succeeded but rendering fails, include both error stages in the report. A model that also fails in another editor may be malformed or use unsupported features.

**Success:** actual geometry appears and responds to orbit. Changing display mode or hiding marks can help inspect it; it cannot repair an invalid asset. Do not rename a file to .glb as a substitute for conversion.

## Messages or frames seem missing {#recovery}

Check the active tab, selected frame stop, editing mode, layer visibility and selected correction. A per-image message differs from the global workspace message. Export can intentionally omit an empty grouping frame; Save should retain it.

Before further changes, keep a separate copy of the current project. If available, use **Resume** or desktop recovery, then compare every tab. Reopen a known saved .cyannota copy. Recovery cannot recreate text absent from all stored copies. Report the affected tab/mode and how it was saved, rather than overwriting the only evidence.

**Success:** each intended tab has the right message and markings after switching away and back, and after reopening a saved copy.

## Saving or copying a package fails {#save}

Opening Export is only preparation: choose its final save/copy action. Check free disk space, destination permissions and the full error dialog. Wait for encoding to finish and finish/cancel an active 3D paint session. If clipboard transfer fails, save the package and attach it as a file instead. Browser downloads and file clipboard support differ from desktop.

**Success:** a nonempty file exists and reopens, or the receiving app accepts the copied archive. Do not treat a dismissed dialog or a copied prompt as a saved project.

## Help is blank or an update check fails {#help}

For local help, keep Documentation.html and its entire DocData folder together. Recopy the complete manual if a script or asset is missing. Online update checks require connectivity; an offline/error state is not a confirmed latest version. Managed installations with a missing update engine need repair through their setup.

For unresolved problems, [open an issue](https://github.com/MrMybal/CyAnnota/issues) with the application version, platform, steps, expected result and exact error. Use a small media example intended to be public; inspect what you attach.
