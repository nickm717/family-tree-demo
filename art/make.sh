#!/bin/sh
# Renders and paints scenes: make.sh <python with bpy> <folder for the renders> <scene>…   Each takes several minutes.
# The masks are small and soft-edged; the paintings go to src/js/live/<scene>/.
cd "$(dirname "$0")"; P=$1; O=$2; shift 2
for s in "$@"; do
  for m in dusk night lit; do [ -f "$O/$s-$m.png" ] || "$P" render/$s.py 1920 1200 16 "$O/$s-$m-part.png" $m; [ -f "$O/$s-$m-part.png" ] && mv "$O/$s-$m-part.png" "$O/$s-$m.png"; done
  [ -f "$O/$s-mask.png" ] || "$P" render/$s.py 960 600 4 "$O/$s-mask.png" mask
  mkdir -p ../src/js/live/$s
  for m in dusk night lit; do "$P" render/paint.py "$O/$s-$m.png" "$O/$s-$m-paint" gouache & done; wait
  for m in dusk night lit; do cp "$O/$s-$m-paint.webp" ../src/js/live/$s/$m.webp; done
  "$P" render/at.py "$O/$s" ../src/js/live/$s/at.json
  "$P" -c "import cv2,sys; cv2.imwrite(sys.argv[2], cv2.GaussianBlur(cv2.imread(sys.argv[1]), (0, 0), .7), [64, 88])" "$O/$s-mask.png" ../src/js/live/$s/mask.webp
done
