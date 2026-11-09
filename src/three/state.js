// Shared, mutable animation state for the WebGL sculpture.
// GSAP tweens these plain numbers (entrance, scroll scrub, mouse quickTo);
// the three.js render loop reads them every frame. Kept in its own tiny
// module so the GSAP side doesn't have to load the lazy three.js chunk.
export const sculpture = {
  scale: 0,      // entrance grow
  build: 0,
  current: null,  // shape currently on screen (used to morph across route changes)
  sequence: ['globe'], // shape names for the current page (set from sequences.js)
  morph: 0,      // particle shape: 0 globe, 1 tower, 2 leaf, 3 shield (4 loops to 0)      // 0→1 campus assembly progress (each piece grows on its own slice)
  spin: 0,       // extra Y rotation (scroll)
  tilt: 0,       // extra X rotation (scroll)
  lift: 0,       // vertical offset in world units (scroll)
  amp: 0.17,     // surface displacement strength
  freq: 0.85,    // displacement noise frequency
  speed: 0.32,   // morph speed
  mouseX: 0,     // -1..1, eased by gsap.quickTo
  mouseY: 0,
  pointer: false, // true once a real mouse moves (touch never pushes particles)
  orbit: 1,      // orbiting sphere visibility / scale
  // scroll-only channels (scrubbed by ScrollTrigger, never touched by the entrance)
  scrollSpin: 0,
  scrollAmp: 0,
  scrollFreq: 0,
};
