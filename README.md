# Kitchen Quest VR — I Am The Chef (phone, landscape)

Cook real dishes on your **real stove** through the phone's back camera, with your **hand**.

Scan with the phone camera to play: https://lizilizi0422-cmd.github.io/kitchen-quest-vr/

<img src="qr-code.png" width="200" alt="QR code to play Kitchen Quest VR">

- Three recipes: **HOTDOG**, **VEGE-SALAD**, **SANDWICH**. Cook all three to unlock the ADVANCED menu (coming soon).
- Turn the phone sideways, tap **Start**, allow camera + motion, pick a recipe.
- Point one finger at the burner you'll use and **hold still** (about 1 second), or tap it.
- Point at an item and hold still (a ring fills around your fingertip) → a 3D version follows your finger → hold still over the pan, plate or board to put it down.
  Pour (oil, vinegar, water, dressing): hold the bottle still. Shake (pepper, salt): wiggle your hand. Chop: move the knife up and down over the board. Knob: point and hold to turn the fire on/off.
- Long lists: point near the top or bottom edge of a list to scroll it.
- STEPS checklist and a progress bar on the dish card; Eggie cheers each step; Firy's safety pop-ups for the stove, oil, knife and hot food.
- EXCELLENT! screen at the end with time, steps and safety tips learned.

Hand tracking: MediaPipe Hand Landmarker (loaded from Google's CDN). Mouse / touch drag works too.
No build step: three.js + plain JS. Icons are from the original Unity project (`assets/img`).
`assets/stove-test.jpg` (a frame from the stove video) is shown only when there is no camera, for testing on a computer.
