# Kitchen Quest VR — I Am The Chef (phone, landscape)

Cook a HOTDOG on your **real stove** through the phone's back camera, with your **hand**.

- Turn the phone sideways, tap **Start**, allow camera + motion.
- Point at your stove and **pinch** (or tap) the burner you'll use.
- Glass panels like the Unity prototype: INGREDIENT (Carbs / Protein / Fiber / Fat), SAUCE, UTENSIL, the HOTDOG card and its ingredient list.
- Pinch an item in a panel → a 3D version appears in your hand → bring it to the pan and open your fingers.
  Oil: hold the bottle over the pan to pour. Pepper: shake your hand over the pan. Knob: pinch to turn the fire on/off.
- Firy's safety pop-ups before the hot stove and the hot sausage.

Hand tracking: MediaPipe Hand Landmarker (loaded from Google's CDN). Mouse / touch drag works too.
No build step: three.js + plain JS. Icons are from the original Unity project (`assets/img`).
`assets/stove-test.jpg` (a frame from the stove video) is shown only when there is no camera, for testing on a computer.
