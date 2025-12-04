export enum ShapeType {
  TREE = 0,
  EXPLODE_1 = 1,
  HEART = 2,
  EXPLODE_2 = 3,
  GALAXY = 4
}

export interface ParticleConfig {
  count: number;
  colorStart: string;
  colorEnd: string;
}
