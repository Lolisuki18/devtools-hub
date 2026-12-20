import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Framer Motion Spring Visualizer",
  category: "Design",
  overview:
    "framer-motion's `type: \"spring\"` animation simulates a real physical spring instead of a fixed easing curve (ease-in-out, cubic-bezier...). The three parameters stiffness, damping and mass interact through the damped harmonic oscillator equation, so picturing the \"feel\" of a motion just from reading numbers is almost impossible; developers usually edit a number, save, wait for hot reload, look at the browser, and repeat dozens of times. The Verdbench Spring Visualizer solves that loop: every slider change is applied instantly to a real test box (built with framer-motion itself) and an oscillation curve chart, and the matching `<motion.div>` snippet is always shown, ready to copy into your project.",
  features: [
    {
      title: "Real-time physics simulation",
      description:
        "The stiffness, damping, mass and velocity sliders instantly update both the test box and the oscillation curve, using numerical integration of the damped spring equation, the same physical model framer-motion uses internally.",
    },
    {
      title: "Three ways to trigger the animation",
      description:
        "Tap or hover directly on the box, or use the separate \"Play / Replay\" button; each trigger replays the animation from the start so you can compare configurations easily.",
    },
    {
      title: "Exact React code, instantly",
      description:
        "A `<motion.div transition={{ type: \"spring\", ... }}>` block is generated and syntax-highlighted with the current slider values, with a copy button, ready to paste into a React component without edits.",
    },
  ],
  cheatsheet: {
    title: "What the framer-motion spring parameters mean",
    description:
      "Four parameters control the whole \"feel\" of a spring motion, just like a real physical spring:",
    headers: ["Parameter", "Role", "Effect when increased"],
    rows: [
      [
        "stiffness",
        "Spring stiffness: the force pulling the object toward its target",
        "Faster, snappier motion; likely to overshoot if damping is low",
      ],
      [
        "damping",
        "Resistance/friction that damps the oscillation",
        "Less bounce, smoother and quicker to settle; too high loses the spring feel (like ordinary easing)",
      ],
      [
        "mass",
        "The \"virtual\" mass of the moving object",
        "Higher mass makes the motion slower and heavier, and the oscillation lasts longer for the same stiffness/damping",
      ],
      [
        "velocity",
        "Initial velocity when the animation starts",
        "A non-zero value makes the object start as if already moving (useful when chaining after another animation)",
      ],
    ],
  },
  faqs: [
    {
      question: "Why does the same stiffness/damping/mass feel different between projects?",
      answer:
        "Because a spring's duration and bounce depend on the real distance travelled (moving 50px feels \"quicker and snappier\" than moving 500px with the same parameters). This tool uses a fixed distance (200px) so you have a consistent reference when comparing configurations; in a real project with a different distance you may need to fine-tune the feel.",
    },
    {
      question: "How is the oscillation curve calculated?",
      answer:
        "By numerical integration of the damped harmonic oscillator equation: acceleration = (-stiffness × displacement - damping × velocity) / mass, repeated in very small time steps (1/120 second) until the object settles at its target. This is the physical model `type: \"spring\"` in framer-motion is built on, so the curve closely matches the real animation.",
    },
    {
      question: "Why use a spring instead of a fixed duration and easing?",
      answer:
        "A fixed easing (for example ease-in-out 0.3s) always takes exactly 0.3 seconds regardless of the object's state, so if the animation is interrupted midway (for example the user interacts again before the previous one ends) it feels jerky. A spring calculates from the current velocity, so it can smoothly continue or reverse an animation in progress. That is why framer-motion recommends springs for direct user interactions (drag, drop, swipe).",
    },
    {
      question: "When should velocity be non-zero?",
      answer:
        "Leave it at 0 in most cases, so the animation starts from rest. Set a non-zero velocity only when you want to simulate this animation following straight on from another motion that already has speed (for example the user just dragged and released an element, and framer-motion can use the drag velocity as the initial velocity of the following \"fly\" animation).",
    },
  ],
};
