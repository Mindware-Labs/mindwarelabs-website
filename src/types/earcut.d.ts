/* `earcut` 3.0 no trae sus tipos. Recorta un polígono con aberturas en triángulos. */
declare module "earcut" {
  export default function earcut(coordinates: ArrayLike<number>, holes?: ArrayLike<number>, dimensions?: number): number[];
}
