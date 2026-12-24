# Preview media

Run the examples from the site root. The [video catalog](../../_data/videos.yml)
defines the MP4 paths. Keep published filenames stable because the ALIS repository
links to the [served media](../../assets/media/) directly.

## Homepage preview media

Encode the approved widescreen cut at 720 px wide with H.264, yuv420p,
`-preset slow`, faststart and no audio. Preserve the source frame rate.
Apply compression only, with no colour grade, vignette or baked fade.
Keep the existing graded 24 fps `alis-trailer-loop.mp4` unchanged.

The world-generation example uses a 30 fps source. Match the input rate when
adapting this command.

```bash
ffmpeg -i WorldGeneration.mp4 \
  -vf "scale=720:-2:flags=lanczos,fps=30,format=yuv420p" \
  -an -c:v libx264 -profile:v high -level 3.1 -crf 34 -preset slow -movflags +faststart \
  assets/media/alis-worldgen-loop.mp4
```

## GitHub README previews

Generate the animated AVIF from the corresponding MP4 whenever the loop changes.
Use the same basename, 480 px width, `libsvtav1`, yuv420p, `-preset 4`, no audio
and infinite looping. Keep the full sequence at its original frame rate except
for leading black frames. The trailer skips half a second and the daylight
preview skips two frames.

```bash
ffmpeg -ss 0.5 -i assets/media/alis-trailer-loop.mp4 \
  -vf "scale=480:-2:flags=lanczos" \
  -an -c:v libsvtav1 -crf 36 -preset 4 -pix_fmt yuv420p -loop 0 \
  assets/media/alis-trailer-loop.avif

ffmpeg -i assets/media/alis-worldgen-loop.mp4 \
  -vf "scale=480:-2:flags=lanczos" \
  -an -c:v libsvtav1 -crf 40 -preset 4 -pix_fmt yuv420p -loop 0 \
  assets/media/alis-worldgen-loop.avif

ffmpeg -i assets/media/alis-daylight-loop.mp4 \
  -vf "trim=start_frame=2,setpts=PTS-STARTPTS,scale=480:-2:flags=lanczos" \
  -an -c:v libsvtav1 -crf 40 -preset 4 -pix_fmt yuv420p -loop 0 \
  assets/media/alis-daylight-loop.avif
```

## Verify both formats

- Keep each file at or below 3,145,728 bytes. Check the exact byte count with
  `stat -c %s FILE`. Increase `-crf` if needed and check visual quality again.
- GitHub Pages needs plain Git blobs. Exempt each served MP4 from the LFS rule
  in [.gitattributes](../../.gitattributes) and keep AVIF files outside LFS.
- Check the first visible frame and playback in a browser. Verify that the
  public URLs return the actual media before referencing them in the ALIS README.
  Follow the [homepage checks](guide.md#production-acceptance) for the carousel.
