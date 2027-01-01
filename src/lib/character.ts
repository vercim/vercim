import {
  AmbientLight, DirectionalLight, Group, Mesh, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, PointLight, Scene, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export type Character = 'minecraft' | 'roblox';

function lightScene(scene: Scene, model: Group, minecraft: boolean) {
  const key = new DirectionalLight(0xffffff, minecraft ? 1.34 : 4.8);
  key.position.set(-5, minecraft ? 2 : 5, minecraft ? 6 : 3.2);
  key.castShadow = true;
  const extent = minecraft ? 1.4 : 4;
  Object.assign(key.shadow.camera, {
    left: -extent, right: extent, top: extent, bottom: -extent, near: 0.1, far: 15,
  });
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = extent * 0.002;
  key.shadow.radius = minecraft ? 7 : 3;

  const fill = new PointLight(0xffffff, minecraft ? 2.1 : 9);
  fill.position.set(minecraft ? -0.72 : -0.6, minecraft ? 0.06 : 2.3, minecraft ? 1.32 : 3.5);
  if (!minecraft) {
    const softbox = new PointLight(0xffffff, 3.2);
    softbox.position.set(-1.8, 1.4, 1.15);
    const rim = new DirectionalLight(0xffffff, 0.47);
    rim.position.set(-0.065, 0.9, -0.435);
    const bounce = new DirectionalLight(0xffffff, 0.2);
    bounce.position.set(-0.16, 0.56, -0.81);
    const hairLight = new PointLight(0xffffff, 3.2);
    hairLight.position.set(-1.8, 2.75, 0.4);
    scene.add(softbox, rim, bounce, hairLight);
  }
  scene.add(key, fill, new AmbientLight(0xffffff, minecraft ? 1.04 : 0.02));

  model.traverse(part => {
    if (!(part instanceof Mesh && part.material instanceof MeshStandardMaterial)) return;
    part.castShadow = true;
    part.receiveShadow = part.name !== 'left_arm';
    const { material } = part;
    if (!minecraft && material.map) material.map.anisotropy = 4;
    if (!minecraft) return;

    switch (part.parent?.name) {
      case 'Right_Leg':
      case 'Left_Leg':
        part.material = material.clone();
        part.material.color.multiplyScalar(2.4);
        part.material.roughness = 0.93;
        break;
      case 'Body':
        part.castShadow = false;
        break;
      case 'Head':
        part.material = material.clone();
        part.material.color.multiplyScalar(1.12);
        part.material.roughness = 0.74;
        break;
    }
  });
  return key;
}

export async function renderCharacter(character: Character, canvas: HTMLCanvasElement) {
  const minecraft = character === 'minecraft';
  const { scene: model } = await new GLTFLoader().loadAsync(
    minecraft ? '/models/minecraft.gltf' : '/models/roblox.glb',
  );
  const scene = new Scene();
  const camera = new PerspectiveCamera(12, canvas.width / canvas.height, 0.1, 60);
  camera.position.z = (minecraft ? 1.82 : 4.4) / (2 * Math.tan(camera.fov * Math.PI / 360));

  scene.add(model);
  const key = lightScene(scene, model, minecraft);
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  try {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.setSize(canvas.width, canvas.height);
    renderer.render(scene, camera);
    // Use the rendered alpha for the hard-edged silhouette behind the model.
    const context = canvas.getContext('2d')!;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const x = canvas.width * (minecraft ? 0.065 : -0.024);
    const y = canvas.height * (minecraft ? 0.04 : 0.058);
    context.drawImage(renderer.domElement, x, y);
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = 'rgba(0, 0, 0, 0.1)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = 'source-over';
    context.drawImage(renderer.domElement, 0, 0);
  } finally {
    key.shadow.dispose();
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
