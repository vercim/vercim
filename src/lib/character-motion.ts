import { Group, Object3D, Vector2, Vector3 } from 'three';
import { getMotionEnabled, subscribePreferences } from '@/lib/preferences';
import type { Character } from '@/data/characters';

// Keep the exported pose while adding screen-aligned axes through each joint.
function pivot(parent: Group, center: Vector3, ...parts: Object3D[]) {
  const joint = new Group();
  joint.position.copy(parent.worldToLocal(center));
  parent.add(joint);
  for (const part of parts) joint.attach(part);
  return joint;
}

function rig(model: Group, character: Character) {
  const hips = pivot(model, new Vector3(0, character === 'minecraft' ? -0.46 : 0, 0), ...model.children);
  if (character === 'minecraft') {
    const waist = hips.getObjectByName('Waist')!;
    const [head, , right, left] = waist.children;
    const chest = pivot(hips, new Vector3(-0.05, -0.44, 0), waist);
    return {
      hips, chest,
      neck: pivot(chest, head.getWorldPosition(new Vector3()), head),
      right: pivot(chest, right.getWorldPosition(new Vector3()), right),
      left: pivot(chest, left.getWorldPosition(new Vector3()), left),
    };
  }

  const part = (name: string) => hips.getObjectByName(name)!;
  const chest = pivot(hips, new Vector3(0.35, -0.3, 0.6), part('torso'));
  return {
    hips, chest,
    neck: pivot(
      chest, new Vector3(-1, 0.9, -0.45),
      part('head'), part('hair_front'), part('hair_back'), part('headphones'),
    ),
    right: pivot(chest, new Vector3(-1.85, 0.65, -0.85), part('right_arm')),
    left: pivot(chest, new Vector3(-0.48, 0.9, -1.95), part('left_arm')),
  };
}

// Exact critically damped spring step for a stationary target between frames.
function spring(frequency: number) {
  const value = new Vector2();
  const velocity = new Vector2();
  const offset = new Vector2();
  const slope = new Vector2();

  return {
    value,
    reset() {
      value.set(0, 0);
      velocity.set(0, 0);
    },
    step(target: Vector2, dt: number) {
      const decay = Math.exp(-frequency * dt);
      offset.subVectors(value, target);
      slope.copy(velocity).addScaledVector(offset, frequency);
      value.copy(target).addScaledVector(offset, decay).addScaledVector(slope, dt * decay);
      velocity.addScaledVector(slope, -frequency * dt).multiplyScalar(decay);
      if (value.distanceToSquared(target) > 1e-6 || velocity.lengthSq() > 0.0001) return true;
      value.copy(target);
      velocity.set(0, 0);
      return false;
    },
  };
}

export function followPointer(
  canvas: HTMLCanvasElement,
  model: Group,
  character: Character,
  draw: () => void,
  signal: AbortSignal,
) {
  const standing = character === 'minecraft';
  const joints = rig(model, character);
  const gaze = spring(20);
  const torso = spring(12);
  const arms = spring(9);
  const pelvis = spring(7);
  const springs = [gaze, torso, arms, pelvis];
  const target = new Vector2();
  let pointer: Vector2 | undefined;
  let visible = false;
  let targetDirty = false;
  let frame = 0;
  let previous = 0;

  function pose() {
    const head = gaze.value;
    const body = torso.value;
    const base = pelvis.value;
    const reach = arms.value;
    const weight = standing ? 1 : 0.55;

    joints.hips.rotation.set(base.y * 0.006, base.x * 0.018, 0);
    joints.chest.rotation.set(body.y * 0.019 * weight, body.x * 0.046 * weight, -body.x * 0.008);
    joints.neck.rotation.set(head.y * 0.065, head.x * 0.095, -head.x * 0.014);
    const swing = (reach.x - body.x) * 0.045 + reach.x * 0.012;
    joints.right.rotation.set(-swing, -reach.x * 0.014, reach.y * 0.006);
    joints.left.rotation.set(swing, -reach.x * 0.014, -reach.y * 0.006);
    draw();
  }

  function measureTarget() {
    if (pointer) {
      const rect = canvas.getBoundingClientRect();
      const dx = pointer.x - rect.left - rect.width * (standing ? 0.4 : 0.36);
      const dy = pointer.y - rect.top - rect.height * (standing ? 0.22 : 0.25);
      target.set(Math.tanh(dx / (innerWidth * 0.32)), Math.tanh(dy / (innerHeight * 0.42)));
    } else {
      target.set(0, 0);
    }
    targetDirty = false;
  }

  function tick(now: number) {
    if (targetDirty) measureTarget();
    const dt = Math.max(0, Math.min((now - previous) / 1000, 0.064));
    previous = now;
    let moving = false;
    for (const joint of springs) {
      if (joint.step(target, dt)) moving = true;
    }
    pose();
    frame = moving ? requestAnimationFrame(tick) : 0;
  }

  function update() {
    if (!visible || document.hidden || !getMotionEnabled()) return;
    targetDirty = true;
    if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function reposition() {
    if (pointer) update();
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    pointer ??= new Vector2();
    pointer.set(event.clientX, event.clientY);
    update();
  }

  function release() {
    pointer = undefined;
    update();
  }

  function sync() {
    if (visible && !document.hidden && getMotionEnabled()) {
      if (pointer) update();
      return;
    }
    if (!frame && target.lengthSq() === 0) return;
    cancelAnimationFrame(frame);
    frame = 0;
    target.set(0, 0);
    for (const joint of springs) joint.reset();
    pose();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(canvas);
  const unsubscribe = subscribePreferences(sync);
  window.addEventListener('pointermove', move, { signal, passive: true });
  window.addEventListener('scroll', reposition, { signal, passive: true });
  window.addEventListener('resize', reposition, { signal });
  window.addEventListener('blur', release, { signal });
  document.documentElement.addEventListener('pointerleave', release, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    unsubscribe();
  }, { once: true });
}
