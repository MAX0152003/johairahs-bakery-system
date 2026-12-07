# V567 background removal integration

- OpenCV: https://github.com/opencv/opencv (Apache-2.0); actual cv.grabCut with a neural trimap, through existing pinned @techstark/opencv-js runtime.
- Rembg: https://github.com/danielgatis/rembg (MIT code); existing U2NETP model remains checksum-pinned; model rights are distinct from code rights.
- PyMatting: https://github.com/pymatting/pymatting (MIT); trimap concept only, not Python package integration.
- BiRefNet: https://github.com/ZhengPeng7/BiRefNet ; existing desktop fallback unchanged. No additional model weights introduced.

Refined candidates remain subject to V566 identity/alpha gate. Source RGB retained; solid-wrapper restoration excludes clear packaging. 640 px maximum source size for refinement and two GrabCut iterations. No new paid API. Synthetic fixtures test source pixels, label recovery, outside removal and transparent-package behavior; browser inference not covered.
