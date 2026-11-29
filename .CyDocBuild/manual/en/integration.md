---
id: integration
title: Use CyAnnota inside another app
description: Understand Send, Close, linked media and file previews.
section: Manual
order: 90
parent: sharing
revision: 1
previous: sharing
next: installation
---

## Send or close {#embedded}

A host application can open CyAnnota in an embedded frame or a separate window. Its session can replace the usual save/export actions with **Options**, **Send** and **Close**. Options configure the result. Send prepares it and returns it to the host; wait for the host's acceptance. Close leaves without sending a new result. The host decides where attachments and project revisions are stored.

In a **CyAI** workspace session (providerId cyai), pasting or importing a media on an empty board fills it. When media already exists, the import opens alongside it in a new tab. The original linked media is retained. Other linked-media providers can lock replacement/import to protect their attachment. A refusal in that case is intentional; open a standalone workspace when you need unrelated media.

## Archives and direct files {#results}

The standalone integration SDK supports three result modes: **archive** returns a project/ZIP attachment, **direct** returns structured files and the document without requiring the host to reopen a ZIP, and **both** supplies both representations. They describe the same work. These are integration options, not three separate annotation modes.

Projects include a lightweight manifest and thumbnail for attachment cards. A card can show the first available image, tab count and annotation count. A preview is a summary; reopen the project to inspect all media and messages.

## For host developers {#sdk}

The SDK is public/cyannota-integration.js. Its open method configures the editor; onSend receives the result and archiveFile creates an attachment from an archive result. readPackage reads a project with the host's JSZip dependency, while readDocument and summarizeDocument support structured data. mountPreview renders a card and returns its cleanup function.

See the maintained [integration contract and examples](https://github.com/MrMybal/CyAnnota/tree/main/integrations) for protocol version, origin checks, result limits, fields and TypeScript declarations. Those linked source guides require a connection; this manual's explanation remains local. The separate AI authoring guide is for tooling that creates annotations, not instructions a user must follow to annotate manually.
