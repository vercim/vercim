export const characterModels = {
  minecraft: '/models/minecraft.gltf',
  roblox: '/models/roblox.glb',
};

export type Character = keyof typeof characterModels;
