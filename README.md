# Kitchen Quest VR — I Am The Chef (phone, landscape)

Cook a HOTDOG on your **real stove** through the phone's back camera, with your **hand**.

Scan with the phone camera to play: https://lizilizi0422-cmd.github.io/kitchen-quest-vr/

<img src="qr-code.png" width="200" alt="QR code to play Kitchen Quest VR">

- Turn the phone sideways, tap **Start**, allow camera + motion.
- Point one finger at the burner you'll use and **hold still** (about 1 second), or tap it.
- Glass panels like the Unity prototype: INGREDIENT (Carbs / Protein / Fiber / Fat), SAUCE, UTENSIL, the HOTDOG card and its ingredient list.
- Point at an item and hold still (a ring fills around your fingertip) → a 3D version follows your finger → hold still over the pan to put it down. Buttons count even if your finger is a little off; the whole category title bar is the back button.
  Oil: hold the bottle over the pan to pour. Pepper: shake your hand over the pan. Knob: point and hold to turn the fire on/off.
- Pan ring bigger or smaller than your real burner? Point at **Smaller / Bigger** (the game remembers it).
- iPhone full screen: Safari can't go full screen, so tap Share → **Add to Home Screen** and open it from the icon.
- Firy's safety pop-ups before the hot stove and the hot sausage.

Hand tracking: MediaPipe Hand Landmarker (loaded from Google's CDN). Mouse / touch drag works too.
No build step: three.js + plain JS. Icons are from the original Unity project (`assets/img`).
`assets/stove-test.jpg` (a frame from the stove video) is shown only when there is no camera, for testing on a computer.
