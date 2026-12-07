# SignCoach V7

Webcam practice for American Sign Language: the full alphabet, fingerspelled words, and simple phrases. SignCoach tracks your hand with Google's MediaPipe. When the shape isn't right, it tells you what's wrong, how to fix it, and which letter you're accidentally making. All video is processed on your device and never uploaded.

## Try it

[Open the live SignCoach demo](https://misterantoniochow-gif.github.io/SignCoach/), select **Enable camera**, and allow camera access.

To run locally, start a server from the repository root with Python 3:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser.

## What's new in V7

**The whole alphabet (A–Z)**
- Letters are recognized from finger joint angles and where the thumb sits, so the app can tell apart pairs that look alike: A/S/T/N/M/E, U/V/H/R/K/P, G/Q/L/D, C/O.
- **J and Z** are recognized from their motion. Make the shape, then trace the letter. A green trail shows your path.
- E, M, N, S, and T are marked "tricky for the camera" because a tucked thumb is hard to see.

**A coach that explains mistakes**
- The coach says what your hand is doing, how to fix it, and why it matters. For example: "Your ring finger is straight up. Fold your ring finger down into your palm. Only two fingers stand up in V — three makes W."
- When your hand matches a different letter, the coach names it ("That looks like W, not V.").
- The finger to fix is circled on the video and labeled.
- After a few seconds of trying, the coach shows up to three fixes instead of one.
- A **shape guide** shows a 3-D drawing of every letter and sign, mirrored to match your camera view. There's a side-view button, and a setting for right or left hand. The problem finger is highlighted in the drawing.
- Every letter and sign has step-by-step instructions.

**Words**
- Three levels: Easy, Double letters (BOOK, TREE…), and J·Z·Q words. For a double letter, slide your hand a little before signing it again, the way you would in ASL.
- **Spell my name**: type your name and fingerspell it.

**Phrases**
- 11 beginner phrases made from 13 real one-handed signs. The signs are HELLO, THANK YOU, PLEASE, SORRY, YES, NO, I LOVE YOU, ME, MY, FINE, MOTHER, FATHER and WATER. The phrases include "No, thank you", "Water, please", "My mom", and "Hi, I'm ___", which ends by fingerspelling your name.
- Signs are checked for:
  - **handshape**
  - **location**: forehead, chin or chest, found with a light face tracker that loads only in Phrases mode
  - **movement**: touch-and-move-away, circles, nodding, snapping

**Runs smoother**
- Hand tracking runs on a background thread (Web Worker), so the page doesn't stutter. If workers aren't available, it falls back to the main thread automatically.
- It always processes the newest camera frame and never builds up a backlog.
- A One Euro filter steadies a still hand without lagging when you move.
- Text updates about 10 times a second, while the video overlay updates every frame.
- After the first visit, the tracker files are cached by a service worker, so later starts are fast and it keeps working on weak Wi-Fi.
- It uses the GPU when possible, including a CPU fallback if the GPU fails mid-session.

## Files
| File | What it does |
|---|---|
| `signs.js` | Letters, phrase signs, phrases, words, instructions, and "why" notes |
| `handshape.js` | Measures the hand and scores it against a shape. **All thresholds are in `TUNING` at the top.** |
| `motion.js` | J/Z tracing, sign movements, face-relative locations, double letters |
| `coach.js` | Feedback text and look-alike detection |
| `poses.js` | 3-D example hands, used for the shape guide |
| `reference.js` | Draws the shape guide |
| `filters.js` | Smoothing and the hold timer |
| `tracker.js`, `tracker-worker.js` | MediaPipe on a background thread, with fallback |
| `stats.js` | Progress and smart practice sessions |
| `app.js`, `index.html`, `styles.css` | The interface |
| `sw.js` | Caches the tracker files |

## Before a demo: tune with real hands
Check recognition with real camera data before a demo:

1. Open the **Tuning view** (link in the footer). It lists every check for the current letter or sign with its live value and threshold.
2. Have several people sign every letter and phrase, using both hands, at a few distances, in normal room lighting.
3. If something won't lock or locks too easily, see which value sits on the wrong side of its threshold. Adjust it in `TUNING`, then retest the affected signs.
4. Expect M, N, S, T, and E to need the most tuning.

## Limitations
- One hand at a time. Two-handed signs (NAME, MORE, HELP…) aren't included.
- Phrase locations are approximate. They come from a face box, not from body tracking.
- Word mode practices handshape sequences, not the natural movement and rhythm of real fingerspelling.
- ASL grammar differs from English. The phrases are common beginner versions.
- This is a practice aid, not an authoritative ASL assessment. Handshape descriptions, signs, and feedback should be reviewed with qualified Deaf/ASL instructors before any instructional claims.

## License

SignCoach's original code is available under the [MIT License](LICENSE). Third-party dependencies retain their own licenses.
