import { BufferGeometry, DataTexture, FloatType, Group, MathUtils, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Points, RGBAFormat, Scene, ShaderMaterial, Vector3 } from "three";
import { grainsFragment, grainsVertex } from "../shaders/grains";
import { occluderFragment, occluderVertex } from "../shaders/occluder";
import { shadowFragment, shadowVertex } from "../shaders/shadow";
import { CAMERA, GRAINS, LIGHT, POSE, REST_TIME, SHADOW, TILT } from "./config";
import type { StageMotion } from "./motion";
import type { Pulses } from "./pulses";
import { type Surface, SURFACE_WIDTH } from "./surface";

function dataTexture(data: Float32Array | Uint8Array) {
  const texture = new DataTexture(data, SURFACE_WIDTH, data.length / 4 / SURFACE_WIDTH, RGBAFormat);
  if (data instanceof Float32Array) texture.type = FloatType;
  texture.needsUpdate = true;
  return texture;
}

/* Las posiciones salen de las texturas: la geometría solo indica cuántos
   vértices se dibujan. */
function points(vertices: number, material: ShaderMaterial, order: number) {
  const geometry = new BufferGeometry();
  geometry.setDrawRange(0, vertices);
  const object = new Points(geometry, material);
  object.frustumCulled = false;
  object.renderOrder = order;
  return object;
}

/* Cámara, sombra y las dos pasadas del cerebro, en la pose del póster. */
export class Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(CAMERA.fov, 1, CAMERA.near, CAMERA.far);

  private readonly brain = new Group();
  private readonly shadow: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly arrival: DataTexture;
  private readonly uniforms;
  private readonly resources: { dispose(): void }[];

  constructor(surface: Surface, pulses: Pulses) {
    const position = dataTexture(surface.position);
    const normal = dataTexture(surface.normal);
    this.arrival = dataTexture(pulses.arrival);
    this.uniforms = {
      uHeight: { value: 1 },
      uForm: { value: 1 },
      uPosition: { value: position },
      uNormal: { value: normal },
      uArrival: { value: this.arrival },
      uTime: { value: REST_TIME },
      uAge: { value: pulses.ages },
      uLens: { value: new Vector3() },
      uLight: { value: new Vector3() },
      uStrength: { value: SHADOW.strength as number },
    };
    const { uHeight, uForm, uPosition, uNormal, uArrival, uTime, uAge, uLens, uLight, uStrength } = this.uniforms;

    const occluder = points(surface.count, new ShaderMaterial({
      uniforms: { uHeight, uForm, uPosition, uNormal },
      vertexShader: occluderVertex,
      fragmentShader: occluderFragment,
      colorWrite: false,
    }), 1);
    const grains = points(surface.count * GRAINS, new ShaderMaterial({
      uniforms: { uHeight, uForm, uPosition, uNormal, uArrival, uTime, uAge, uLens, uLight },
      vertexShader: grainsVertex,
      fragmentShader: grainsFragment,
      transparent: true,
      depthWrite: false,
    }), 2);
    this.shadow = new Mesh(new PlaneGeometry(SHADOW.width, SHADOW.height), new ShaderMaterial({
      uniforms: { uStrength },
      vertexShader: shadowVertex,
      fragmentShader: shadowFragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }));
    this.shadow.position.set(POSE.x, SHADOW.y, 0);

    this.brain.add(occluder, grains);
    this.scene.add(this.shadow, this.brain);
    this.camera.position.z = CAMERA.distance;
    this.camera.updateMatrixWorld();
    this.resources = [
      position, normal, this.arrival,
      ...[occluder, grains, this.shadow].flatMap(({ geometry, material }) => [geometry, material]),
    ];
  }

  /* Alto del lienzo en píxeles: de él depende el tamaño del grano. */
  set height(pixels: number) {
    this.uniforms.uHeight.value = pixels;
  }

  uploadPulses() {
    this.arrival.needsUpdate = true;
  }

  pose({ time, formation, lens, tiltX: { value: x }, tiltY: { value: y }, lensX, lensY }: StageMotion) {
    this.uniforms.uTime.value = REST_TIME + time;
    this.uniforms.uForm.value = formation;
    this.uniforms.uLens.value.set(lensX.value, lensY.value, lens);
    /* La luz acompaña al puntero y hace correr el brillo por los giros. */
    this.uniforms.uLight.value.set(LIGHT.x + x * LIGHT.follow.x, LIGHT.y + y * LIGHT.follow.y, LIGHT.z).normalize();
    this.brain.rotation.set(
      POSE.pitch + y * TILT.pitch,
      POSE.yaw + x * TILT.yaw + Math.sin(time * 0.28) * TILT.sway,
      POSE.roll + x * TILT.roll,
    );
    const lift = Math.sin(time * 0.7) * 0.012 - y * 0.018;
    this.brain.position.set(POSE.x + x * 0.022, POSE.y + lift, 0);
    /* Al subir la pieza, la sombra se abre y se aclara. */
    this.shadow.position.x = POSE.x + x * 0.03;
    this.shadow.scale.setScalar(1 + lift * 3);
    this.uniforms.uStrength.value = SHADOW.strength * (1 - lift * 9) * MathUtils.smoothstep(formation, 0.3, 1);
  }

  /* Del modelo a coordenadas de recorte, para buscar el punto bajo el puntero. */
  projection() {
    this.brain.updateMatrixWorld();
    return new Matrix4()
      .multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse)
      .multiply(this.brain.matrixWorld)
      .toArray();
  }

  dispose() {
    for (const resource of this.resources) resource.dispose();
  }
}
