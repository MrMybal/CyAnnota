---
id: models
title: 3D views and painted requests
description: Mark approximate mesh areas from clear camera viewpoints.
section: Manual
order: 60
parent: workspace
revision: 1
previous: videos
next: sharing
---

## Import a model {#import}

GLB is the simplest self-contained format. glTF can depend on separate buffers and textures: supply its companion files when requested. FBX, OBJ and supported USD-family files can be converted locally to GLB. Material and format features may not survive conversion; inspect the result. Blender .blend files require Blender itself; export GLB from Blender before importing.

The viewer needs WebGL 2. An unavailable graphics context or unsupported asset should produce an error; see [3D troubleshooting](doc:troubleshooting#models). A successfully opened tab alone does not prove that its geometry is displayed.

## Camera and brush controls {#controls}

| Input | Result |
| --- | --- |
| Middle-button drag | Move the view |
| Right-button drag | Orbit around the model |
| Wheel | Zoom |
| Left-button drag during an annotation session | Paint the marked area |
| Ctrl + left-button drag during a session | Erase paint |

The top-left overlay repeats the available controls. **Textured**, **Solid** and **Wireframe** change display. **Hide marks** lets you inspect the model without hiding or removing its saved requests.

## Tutorial: one request across several sides {#paint}

```steps
{"items":[{"title":"Choose the request type","body":"Choose Do something here, Delete this area, Change color here or Separate mesh here.","result":"One active annotation session starts, using that action's initial color."},{"title":"Paint from several views","body":"Paint with the left button. Orbit or move the view and paint another part belonging to the same request. Erase excess paint with Ctrl + left drag.","result":"The strokes belong to one annotation. Other annotations fade while you work."},{"title":"Explain and finish","body":"Write the desired change and choose a replacement color when relevant. Choose End annotation to keep the request, or Cancel to abandon the session.","result":"You return to navigation. Finished marks remain translucent."}]}
```

Paint is an approximate indication of the requested area. It is not a strict face selection, segmentation boundary or an operation that deletes, separates or recolors the actual mesh. The recipient interprets the marking with your text.

## Give a camera reference {#camera}

Use **Annotate this view** for a request tied to the current camera. **Save camera view** retains a viewpoint you can return to. Camera references are relative to the model or reference mesh, making the intended view clearer than a screen-space mark alone.

Select a saved correction to inspect its request and deletion control. Erasing paint changes the area within an active session; deleting the correction removes the whole request. Finish or cancel an active session before saving, closing or changing workspace.
