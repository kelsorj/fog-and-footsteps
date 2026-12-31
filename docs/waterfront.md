# Ghirardelli Square to Pier 39

The pilot manifest lists 63 camera views from the local Mapillary survey archive. Each src names an untracked JSON in .cache/secondTown with a data URL in image and calibrated photo metadata. The ID identifies the original capture. Multiple directions can share a capture. This is a sample, with gaps between stops. No access tokens or street photographs go into git.

With the survey server running on localhost port 5175 and one idle renderer, run from the project root.

```sh
ssh sparky 'mkdir -p ~/.local/share/sf-walk-survey/waterfront && cd ~/.local/share/sf-walk-survey/waterfront && cat >compare.cu && /usr/local/cuda/bin/nvcc -arch=sm_121 -O2 compare.cu -o compare' <tools/waterfront.cu
node tools/waterfront.mjs pilotBefore
.venv/bin/python tools/waterfront_compare.py
# After editing, select affected views or omit the names to rerender all.
node tools/waterfront.mjs pilotAfter piergarageBeach1
.venv/bin/python tools/waterfront_compare.py
```

Existing baselines are skipped. Review .cache/secondTown/waterfront-review.json alongside pilotBefore and pilotAfter images for each key. Suffix 0 is the street view, 1 the game. Each phase records camera, source, date, center building and hashes. The Spark receives grayscale frames over SSH one pair at a time. It compares oriented edges within seven pixels both ways, ignoring the lower fifth. Higher mismatch is a reason to inspect. Camera errors, trees, shadows, people and vehicles can still affect it. Check adjacent angles and dates before editing. No automatic sign-off or geometry changes.
