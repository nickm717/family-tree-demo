# The painted scenes

Each scene is modelled and lit in Blender, repainted in brushstrokes, then moved in the browser by `src/js/live/scenes.js`. The places are imagined, and there are never people in them.

| Story | Scenes |
| --- | --- |
| Tregarth | `mine`, `light`, `home` |
| Lofoten | `cabins`, `boats`, `fiddle` |
| Bakery | `lucca`, `shop`, `oven` |

- `render/kit.py`, `town.py` and `place.py` are the shared parts: shapes, materials, houses, skies and light.
- `render/<scene>.py` is one scene. It is painted at `dusk`, at `night` and `lit` (night with the lamps on), so the browser can light one window at a time. `shop` and `oven` run from night to dawn instead.
- Its `mask` says what is solid, what sways, and what is water or sky.
- `render/paint.py` turns a render into a painting, `at.py` notes where the windows are, and `cover.py` cuts a story’s cover.

## Make one

You need Python 3.13. Blender comes with the `bpy` package.

    python3.13 -m venv venv
    venv/bin/pip install bpy pillow numpy opencv-python-headless
    mkdir renders
    art/make.sh "$PWD/venv/bin/python" "$PWD/renders" mine
    venv/bin/python art/render/cover.py src/js/live/mine .6

Each scene takes several minutes. For a quick look at one:

    venv/bin/python art/render/mine.py 720 450 8 "$PWD/renders/look.png" dusk

For a new scene, copy a script, add its movement to `src/js/live/scenes.js`, and name it in `src/family/live.js`.
