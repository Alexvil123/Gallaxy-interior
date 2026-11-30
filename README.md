# Galaxy Interiors homepage

Homepage only. Run `node server.cjs` and open http://127.0.0.1:4173/.

The new supplied 10-second video (`dist/assets/interior-film-v2.mp4`) autoplays silently in a loop, with Pause/Play controls. Its inset frame expands to the full viewport on scroll while the headline fades out. The homepage includes word reveals, image parallax, a pinned oversized marquee with a central image that expands to fill the viewport, and a three-room image wipe sequence. Menu links stay on this homepage. No additional pages were built.

Brand colours and the existing SVG mark are retained. The generated interiors are labelled as AI design concepts. The project brief is generated on the visitor's device; no information is submitted to a server. Motion can be disabled in the footer; system reduced-motion preferences are respected. Fonts have system fallbacks.

See [ASSETS.md](ASSETS.md) for image provenance and generation prompts.

The premium homepage adds an editorial material-detail section, compact desktop anchor navigation, refined typography and shorter pinned sequences. The hero has no pause button or scroll prompt. The footer motion toggle controls visual scroll effects; it does not pause the video.
