import {
  AmbientLight, DirectionalLight, Group, Matrix4, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export type Character = 'minecraft' | 'roblox';

function poseMinecraft(model: Group) {
  const [waist, rightLeg, leftLeg] = model.children;
  const [head, , right, left] = waist.children;
  head.rotation.set(-0.002, -0.19, 0.023);
  head.scale.set(1.015, 1.055, 1.015);
  head.position.y -= 0.003;
  right.scale.x = left.scale.x = 0.75;
  right.position.x = 0.298;
  left.position.x = -0.298;
  right.rotation.set(0.045, 0, 0.06);
  left.rotation.set(-0.06, 0, -0.103);
  rightLeg.rotation.set(-0.1, 0.04, 0.04);
  leftLeg.rotation.set(0.11, 0, -0.08);
  model.rotation.y = Math.PI - 0.31;
  model.position.set(-0.045, -1.214, 0);
}

function poseRoblox(model: Group) {
  function place(name: string, position: number[], across: number[], up: number[]) {
    const part = model.getObjectByName(name)!;
    const x = new Vector3().fromArray(across).normalize();
    const z = x.clone().cross(new Vector3().fromArray(up)).normalize();
    const y = z.clone().cross(x);
    part.setRotationFromMatrix(new Matrix4().makeBasis(x, y, z));
    part.position.fromArray(position);
  }

  place('torso', [-0.075, -0.065, 0], [-0.78, -0.2, 0.59], [-0.63, 0.43, -0.65]);
  for (const name of ['head', 'handle', 'handle_2', 'handle_3']) {
    place(name, [-1.11, 1.09, -0.45], [-0.86, -0.42, 0.38], [-0.52, 0.86, -0.1]);
  }
  place('right_arm', [-1.98, 0.21, 0.64], [-0.98, -0.07, 0.25], [0.19, -0.48, 0.87]);
  place('left_arm', [-0.11, 0.74, -1.68], [-0.87, 0.26, 0.41], [-0.74, 0.27, -0.64]);
  place('right_leg', [0.96, -0.515, 1.68], [-0.59, -0.44, 0.7], [-0.85, -0.025, -0.52]);
  place('left_leg', [1.84, -0.88, 0.1], [-0.74, -0.5, 0.46], [-0.73, 0.32, -0.57]);
}

export async function renderCharacter(character: Character, canvas: HTMLCanvasElement) {
  const minecraft = character === 'minecraft';
  const { scene: model } = await new GLTFLoader().loadAsync(
    minecraft ? '/models/minecraft.gltf' : '/models/roblox.glb',
  );
  const scene = new Scene();
  const camera = new PerspectiveCamera(12, canvas.width / canvas.height, 0.1, 60);
  camera.position.z = (minecraft ? 1.82 : 4.4) / (2 * Math.tan(camera.fov * Math.PI / 360));
  if (minecraft) poseMinecraft(model);
  else poseRoblox(model);

  const key = new DirectionalLight(0xffffff, minecraft ? 3.12 : 3.2);
  key.position.set(-5, 5, minecraft ? 5 : 2);
  if (!minecraft) {
    const rim = new DirectionalLight(0xffffff, 4);
    rim.position.set(-3, 5, -1);
    scene.add(rim);
    model.traverse(part => {
      if (part instanceof Mesh && part.material instanceof MeshStandardMaterial) {
        const accessory = part.name.startsWith('handle');
        part.material.roughness = accessory ? 0.47 : 0.54;
        if (part.name === 'handle') part.material.color.multiplyScalar(0.35);
        else if (accessory) part.material.color.multiplyScalar(2.5);
      }
    });
  }
  scene.add(model, key, new AmbientLight(0xffffff, minecraft ? 1.13 : 0.04));

  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  try {
    renderer.setSize(canvas.width, canvas.height);
    renderer.render(scene, camera);
    canvas.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
  } finally {
    model.traverse(part => {
      if (part instanceof Mesh && part.material instanceof MeshStandardMaterial) {
        part.geometry.dispose();
        part.material.map?.dispose();
        part.material.dispose();
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
  }
}
