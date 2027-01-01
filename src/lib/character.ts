import {
  AmbientLight, DirectionalLight, Group, Mesh, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, PointLight, Scene, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { characterModels, type Character } from '@/data/characters';
import { followPointer } from '@/lib/character-motion';

function lightScene(scene: Scene, model: Group, minecraft: boolean) {
  const key = new DirectionalLight(0xffffff, minecraft ? 1.28 : 5.2);
  key.position.set(-5, minecraft ? 2 : 5, minecraft ? 6 : 3.2);
  key.castShadow = true;
  const extent = minecraft ? 1.4 : 4;
  Object.assign(key.shadow.camera, {
    left: -extent, right: extent, top: extent, bottom: -extent, near: 0.1, far: 15,
  });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = extent * 0.002;
  key.shadow.radius = minecraft ? 3.5 : 1.5;

  const fill = new PointLight(0xffffff, minecraft ? 2.1 : 8);
  fill.position.set(minecraft ? -0.72 : -0.6, minecraft ? -0.04 : 2.3, minecraft ? 1.32 : 3.5);
  if (!minecraft) {
    const softbox = new PointLight(0xffffff, 3.2);
    softbox.position.set(-1.8, 1.4, 1.15);
    const rim = new DirectionalLight(0xffffff, 0.56);
    rim.position.set(-0.078, 0.9, -0.405);
    const bounce = new DirectionalLight(0xffffff, 0.21);
    bounce.position.set(-0.16, 0.56, -0.81);
    const hairLight = new PointLight(0xffffff, 5.5);
    hairLight.position.set(-1.8, 2.75, 0.4);
    scene.add(softbox, rim, bounce, hairLight);
  }
  scene.add(key, fill, new AmbientLight(0xffffff, minecraft ? 1.09 : 0.024));

  model.traverse(part => {
    if (!(part instanceof Mesh && part.material instanceof MeshStandardMaterial)) return;
    part.castShadow = true;
    part.receiveShadow = part.name !== 'left_arm';
    const { material } = part;
    if (!minecraft) {
      if (material.map) material.map.anisotropy = 4;
      if (part.name === 'torso') material.roughness = 0.55;
      if (part.name === 'right_leg') material.color.multiplyScalar(1.25);
      return;
    }

    switch (part.parent?.name) {
      case 'Right_Arm':
      case 'Left_Arm':
        part.material = material.clone();
        part.material.color.multiplyScalar(part.parent.name === 'Right_Arm' ? 1.17 : 1.12);
        break;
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
        part.material.roughness = 0.78;
        break;
    }
  });
  return key;
}

export async function renderCharacter(character: Character, canvas: HTMLCanvasElement, signal: AbortSignal) {
  const minecraft = character === 'minecraft';
  const { scene: model } = await new GLTFLoader().loadAsync(characterModels[character]);
  if (signal.aborted) return;
  const scene = new Scene();
  const camera = new PerspectiveCamera(12, canvas.width / canvas.height, 0.1, 60);
  camera.position.z = (minecraft ? 1.82 : 4.4) / (2 * Math.tan(camera.fov * Math.PI / 360));

  scene.add(model);
  const key = lightScene(scene, model, minecraft);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const maxWidth = canvas.width;
  const draw = () => renderer.render(scene, camera);
  let renderedWidth = 0;
  const resize = () => {
    const width = Math.min(maxWidth, Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    if (!width || width === renderedWidth) return;
    renderedWidth = width;
    renderer.setSize(width, Math.round(width / camera.aspect), false);
    draw();
  };

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const observer = new ResizeObserver(resize);
  signal.addEventListener('abort', () => {
    observer.disconnect();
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
  }, { once: true });
  if (renderer.extensions.has('KHR_parallel_shader_compile')) {
    await renderer.compileAsync(scene, camera);
  } else {
    renderer.compile(scene, camera);
  }
  if (signal.aborted) return;
  followPointer(canvas, model, character, draw, signal);
  canvas.addEventListener('webglcontextrestored', draw, { signal });
  resize();
  observer.observe(canvas);
}
