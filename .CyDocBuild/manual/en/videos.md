---
id: videos
title: Video, GIF and frame stops
description: Choose timed feedback or still frames, then trim and export.
section: Manual
order: 50
parent: workspace
revision: 1
previous: images
next: models
---

## Choose the editing mode {#modes}

Import a video or GIF through the file picker, drag and drop, or supported clipboard data. It opens in a media tab alongside images and models. Playback depends on the browser's codecs. If an MP4 cannot play, use the local preview conversion offered by the app; changing the extension is not a conversion.

| Mode | What you annotate | Intended output |
| --- | --- | --- |
| Full timeline | A correction visible during a time interval | Video feedback with temporal instructions |
| Capture → tab | The displayed frame copied to a new image tab | An independent image you can edit with image tools |
| Step frame → export | Deliberately selected stops in this video tab | Still images for those stops, with their own annotations |

These modes have separate annotation scopes. A stop is a chosen frame, not a request to extract every video image. View zoom uses the wheel and right-button drag; **Fit** restores the full video view.

## Adjust timed annotations {#timeline}

Pause at the desired moment, choose a drawing tool and mark the video. Select its correction to set the message and start/end times. Drag the **body** of its timeline bar to move the whole interval, preserving duration. Drag the **right edge** to change its end time. Use the numeric fields when you need a precise value.

Timeline zoom changes the time scale; canvas zoom changes the displayed video size. Check both endpoints after dragging, especially near the retained clip boundaries.

## Tutorial: comment on two exact moments {#frame-stops}

```steps
{"items":[{"title":"Choose the first image","body":"Switch to Step frame → export and pause. Seek near the moment, then use the previous/next image controls over the paused video to select the displayed frame.","result":"You see the frame you intend to discuss, rather than a thumbnail chosen for you."},{"title":"Create a stop","body":"Use the create-stop action, select that stop and draw a correction. Write the request for this frame.","result":"The stop is marked on the timeline and has its own annotations."},{"title":"Add a second moment","body":"Seek to another moment, advance frame by frame and create another stop. Select each stop to check its picture and message.","result":"Two selected moments are ready to export as images; there is no full-frame extraction requirement."}]}
```

Frame stepping follows decoded video frames where supported; it is not a fixed 30 FPS assumption. Browser seeking, variable frame timing and codec support can affect what is available. Inspect the actual displayed image before creating each stop.

## Trim and reduce size {#trim}

Set **Start** and **End** in the video trim panel, using the current position or its controls. Check the kept duration and the annotations near its boundaries. **Keep all** restores the full range. Saving or exporting a trimmed video encodes the retained segment locally and can take time.

Use **Compress** to choose output settings and review the result. Keep an editable save before a lightweight export. Save retains original sources; recipient export can omit original videos unless you explicitly include them. See [package choices](doc:sharing#size).
