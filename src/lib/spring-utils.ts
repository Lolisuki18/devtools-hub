export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
  velocity: number;
}

export const DEFAULT_SPRING: SpringConfig = {
  stiffness: 100,
  damping: 10,
  mass: 1,
  velocity: 0,
};

export interface SpringSample {
  t: number;
  x: number;
}

/**
 * Numerically integrates a damped harmonic oscillator (the same physical model
 * framer-motion's `type: "spring"` is built on) from 0 toward a target of 1,
 * so the sidebar sliders can be previewed as a curve before the live demo runs.
 */
export function simulateSpring(config: SpringConfig, maxDurationMs = 4000): SpringSample[] {
  const { stiffness, damping, mass, velocity } = config;
  const dt = 1 / 120;
  const target = 1;

  let x = 0;
  let v = velocity;
  const samples: SpringSample[] = [{ t: 0, x }];

  const maxSteps = Math.round((maxDurationMs / 1000) / dt);
  let settledFor = 0;

  for (let i = 1; i <= maxSteps; i++) {
    const springForce = -stiffness * (x - target);
    const dampingForce = -damping * v;
    const acceleration = (springForce + dampingForce) / Math.max(mass, 0.01);

    v += acceleration * dt;
    x += v * dt;

    samples.push({ t: i * dt, x });

    const isSettled = Math.abs(x - target) < 0.002 && Math.abs(v) < 0.002;
    settledFor = isSettled ? settledFor + 1 : 0;

    // Stop once the spring has stayed settled for a quarter second, trimming
    // flat trailing samples off the end of the curve.
    if (settledFor > 30) break;
  }

  return samples;
}

export function formatSpringValue(value: number, decimals: number): string {
  const rounded = Number(value.toFixed(decimals));
  return String(rounded);
}

export function generateSpringCode(config: SpringConfig): string {
  const lines = [
    "<motion.div",
    "  initial={{ x: 0 }}",
    "  animate={{ x: 200 }}",
    "  transition={{",
    '    type: "spring",',
    `    stiffness: ${formatSpringValue(config.stiffness, 0)},`,
    `    damping: ${formatSpringValue(config.damping, 0)},`,
    `    mass: ${formatSpringValue(config.mass, 2)},`,
  ];
  if (config.velocity !== 0) {
    lines.push(`    velocity: ${formatSpringValue(config.velocity, 0)},`);
  }
  lines.push("  }}", "/>");
  return lines.join("\n");
}

export function estimateSettleTimeMs(config: SpringConfig): number {
  const samples = simulateSpring(config);
  return Math.round(samples[samples.length - 1].t * 1000);
}
