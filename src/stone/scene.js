import {
  Group,
  LoadingManager,
  MathUtils,
  Matrix3,
  Matrix4,
  Mesh,
  MirroredRepeatWrapping,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';
import { epilogueTiming, fractureTiming, reformTiming } from '../epilogue-motion.js';
import obsidianImage from '../assets/obsidian.webp';
import obsidianDetail from '../assets/obsidian-detail.webp';
import brilliantImage from '../assets/brilliant-cut.webp';
import { compactContactFragmentX, contactFleckLayout, contactFragmentLayout } from './contact-fragments.js';
import { diamondSlotWidth, measureStoneFrame } from './framing.js';
import { makeCore, makeDiamondFragments, makeFragments } from './geometry.js';
import { pixelsPerUnit, referenceOrigin, referenceSize } from './obsidian.js';
import { coreFragment, coreVertex, diamondFragmentSurface, diamondFragmentVertex, rockFragment, rockVertex } from './shaders.js';

const stoneTurnSpeed = Math.PI * 2 / 48;
const undockTurnSpeed = Math.PI * 2 / 13;
const displayTurnSpeed = MathUtils.degToRad(26);
const floatDuration = 10.5;
const categoryResponse = 11;
const front = new Vector3(0, 0, 1);
const up = new Vector3(0, 1, 0);
const key = new Vector3(-0.76, 0.65, 0.27).normalize();

export function mountStone(container, { onReady, motion, parallax, headerGem }) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    container.dataset.scene = 'fallback';
    container.dataset.reveal = 'intact';
    onReady();
    return;
  }

  let disposed = false;
  let textureSettled = false;
  let firstFrame = true;
  const loader = new TextureLoader(new LoadingManager(finishLoading));
  const anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const hasBrilliant = { value: 0 };

  function loadColorTexture(source, onLoad) {
    const texture = loader.load(source, onLoad);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = anisotropy;
    return texture;
  }

  const texture = loadColorTexture(obsidianImage);
  const detail = loadColorTexture(obsidianDetail);
  detail.wrapS = detail.wrapT = MirroredRepeatWrapping;
  const brilliant = loadColorTexture(brilliantImage, () => {
    hasBrilliant.value = 1;
  });
  const rockMaterial = new ShaderMaterial({
    uniforms: {
      uKey: { value: key },
      uLightCenter: { value: new Vector3() },
      uLightScale: { value: 1 },
      uStone: { value: texture },
      uStoneDetail: { value: detail },
      uProjection: {
        value: new Vector3(
          referenceOrigin[0] / referenceSize,
          1 - referenceOrigin[1] / referenceSize,
          pixelsPerUnit / referenceSize,
        ),
      },
    },
    vertexShader: rockVertex,
    fragmentShader: rockFragment,
  });

  const { geometry, planes } = makeCore();
  const { min, max } = geometry.boundingBox;
  const insetX = 4 / 1116;
  const insetY = 4 / 691;
  const scaleX = (1 - 2 * insetX) / (max.x - min.x);
  const scaleY = (1 - 2 * insetY) / (max.y - min.y);
  const coreUniforms = {
    uEye: { value: new Vector3() },
    uOrientation: { value: new Matrix3() },
    uPlanes: { value: planes.map(({ normal, offset }) => new Vector4(normal.x, normal.y, normal.z, offset)) },
    uBrilliant: { value: brilliant },
    uHasBrilliant: hasBrilliant,
    uBrilliantFrame: { value: new Vector4(insetX - min.x * scaleX, insetY - min.y * scaleY, scaleX, scaleY) },
  };
  const coreMaterial = new ShaderMaterial({
    uniforms: coreUniforms,
    defines: { PLANE_COUNT: planes.length },
    vertexShader: coreVertex,
    fragmentShader: coreFragment,
  });
  const core = new Mesh(geometry, coreMaterial);
  core.visible = false;
  container.dataset.reveal = 'intact';
  const sculpture = new Group();
  sculpture.add(core);
  const fragments = makeFragments().map((fragment) => {
    const mesh = new Mesh(fragment.geometry, rockMaterial);
    mesh.position.copy(fragment.center);
    sculpture.add(mesh);
    return { ...fragment, mesh };
  });

  const scene = new Scene();
  scene.add(sculpture);
  const reflection = new TextureLoader().load(import.meta.env.BASE_URL + 'images/projects/fuselab-bg-img.png');
  reflection.colorSpace = SRGBColorSpace;
  reflection.wrapS = reflection.wrapT = MirroredRepeatWrapping;
  const shardMaterial = new ShaderMaterial({
    uniforms: {
      uBrilliant: { value: brilliant },
      uReflection: { value: reflection },
      uParallax: { value: new Vector2() },
      uDepthRange: { value: 1 },
      uSpread: { value: 0 },
      uGlintTime: { value: 0 },
    },
    vertexShader: diamondFragmentVertex,
    fragmentShader: diamondFragmentSurface,
    transparent: true,
    depthWrite: false,
  });
  const shardGroup = new Group();
  shardGroup.visible = false;
  scene.add(shardGroup);
  function addShard(shardGeometry, center, target, startScale) {
    const mesh = new Mesh(shardGeometry, shardMaterial);
    const { min, max } = shardGeometry.boundingBox;
    const width = max.x - min.x;
    const height = max.y - min.y;
    shardGroup.add(mesh);
    return { mesh, center, origin: new Vector3(), width, height, target, startScale };
  }

  const diamondShards = makeDiamondFragments(geometry).map(({ geometry: shardGeometry, center }) =>
    addShard(shardGeometry, center, null, 1));
  const shardPlacements = [...contactFragmentLayout].sort((a, b) =>
    Math.atan2(-a.y, a.x) - Math.atan2(-b.y, b.x));
  const diamondFlecks = contactFleckLayout.map((target, index) => {
    const source = diamondShards[index * 5 % diamondShards.length];
    return addShard(source.mesh.geometry, source.center, target, .001);
  });
  const floatingShards = [...diamondShards, ...diamondFlecks];
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 5000);
  camera.position.z = 2000;
  const headerScene = new Scene();
  const headerDiamond = new Mesh(geometry, coreMaterial);
  headerScene.add(headerDiamond);
  const headerCamera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  headerCamera.position.z = 3;
  const headerTarget = new WebGLRenderTarget(1, 1, { colorSpace: SRGBColorSpace });
  const rotation = new Matrix4();
  const inverse = new Matrix3();
  let width;
  let height;
  let sceneScale;
  let contactScale;
  let endingParallaxGain;
  let frame;
  let lastTime;
  let yaw = 0;
  let turnSpeed = stoneTurnSpeed;
  let headerYaw = 0;
  let previousPose;
  let previousHeader = null;
  let headerReadPending = false;
  let headerReadFailed = false;
  let headerPixels;
  let headerImage;
  let floatTime = 0;
  let categoryAngle = 0;
  let categoryTarget = 0;
  let categoryVelocity = 0;
  let revealProgress = 0;
  let lastStage = 'intact';
  let shardYaw = 0;

  function measure() {
    width = container.clientWidth;
    height = container.clientHeight;
    const framing = measureStoneFrame(width, height);
    sceneScale = framing.scale;
    const styles = getComputedStyle(container);
    contactScale = Number(styles.getPropertyValue('--stone-contact-scale')) || 1;
    endingParallaxGain = Number(styles.getPropertyValue('--ending-object-parallax')) || 1;
    shardMaterial.uniforms.uDepthRange.value = sceneScale * 1.45;
    rockMaterial.uniforms.uLightCenter.value.set(framing.x, framing.y, 0);
    rockMaterial.uniforms.uLightScale.value = sceneScale;
    const resolutionBudget = Math.sqrt(7_000_000 / Math.max(1, width * height));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2.5, resolutionBudget));
    renderer.setSize(width, height, false);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
  }

  function updateShell(progress) {
    if (revealProgress === progress) return;
    revealProgress = progress;
    const drop = height / sceneScale * 1.05;
    let attached = 0;
    let visible = 0;
    for (const { mesh, center, outward, axis, start, duration, tumble } of fragments) {
      const travel = MathUtils.clamp((progress - start) / duration, 0, 1);
      const impulse = 1 - (1 - travel) ** 3;
      mesh.position.copy(center).addScaledVector(outward, impulse * 0.41 + travel * 0.61);
      mesh.position.y += impulse * (1 - travel) * 0.14 - drop * travel * travel;
      mesh.quaternion.setFromAxisAngle(axis, impulse * 0.18 + travel * tumble);
      mesh.visible = travel < 1;
      attached += Number(travel === 0);
      visible += Number(mesh.visible);
    }

    core.visible = attached < fragments.length;
    const stage = !core.visible ? 'intact' : visible === 0 ? 'complete' : 'breaking';
    if (stage !== lastStage) {
      container.dataset.reveal = stage;
      lastStage = stage;
    }
  }

  function orientCore(orientation) {
    inverse.setFromMatrix4(rotation.makeRotationFromEuler(orientation)).transpose();
    coreUniforms.uOrientation.value.copy(inverse).transpose();
    coreUniforms.uEye.value.copy(front).applyMatrix3(inverse);
  }

  function prepareDiamondShards(orientation) {
    shardYaw = orientation;
    for (const shard of floatingShards) shard.origin.copy(shard.center).applyAxisAngle(up, orientation);
    const ordered = [...diamondShards].sort((a, b) =>
      Math.atan2(a.origin.y, a.origin.x) - Math.atan2(b.origin.y, b.origin.x));
    ordered.forEach((shard, index) => { shard.target = shardPlacements[index]; });
  }

  function updateDiamondShards(progress, seconds) {
    const pixelsPerSceneUnit = sceneScale * contactScale;
    const facetUnit = Math.min(width, height) / pixelsPerSceneUnit;
    const viewX = parallax.current.x * endingParallaxGain;
    const viewY = parallax.current.y * endingParallaxGain;
    const viewDistance = MathUtils.clamp(width * .034, 16, 38) / pixelsPerSceneUnit;
    shardMaterial.uniforms.uSpread.value = progress;
    shardMaterial.uniforms.uGlintTime.value = seconds;
    shardMaterial.uniforms.uParallax.value.set(viewX, viewY);
    shardGroup.position.copy(rockMaterial.uniforms.uLightCenter.value);
    shardGroup.scale.setScalar(sceneScale);
    floatingShards.forEach(({ mesh, origin, width: facetWidth, height: facetHeight, target, startScale }, index) => {
      const delay = .016 * (index % 5);
      const released = MathUtils.clamp((progress - delay) / (1 - delay), 0, 1);
      const spread = 1 - (1 - released) ** 3;
      const float = seconds * (.37 + index % 4 * .08) + index * 1.62;
      const horizontalCenter = width < 550 ? compactContactFragmentX(target) : target.x;
      const x = horizontalCenter * width / pixelsPerSceneUnit;
      const y = -target.y * height / pixelsPerSceneUnit;
      const stretchX = target.width * facetUnit / facetWidth;
      const stretchY = target.height * facetUnit / facetHeight;
      const thickness = Math.min(stretchX, stretchY) * .008;
      const turn = MathUtils.degToRad(target.turn) - shardYaw;
      const yawDelta = MathUtils.euclideanModulo(turn + Math.PI, 2 * Math.PI) - Math.PI;
      const depthResponse = target.parallaxDepth;
      // The stage follows the Epilogue diamond. Far pieces offset part of that movement.
      const parallaxX = viewX * viewDistance * (depthResponse - 1);
      const parallaxY = viewY * viewDistance * (depthResponse - 1) * .74;
      mesh.position.set(
        MathUtils.lerp(origin.x, x + parallaxX + Math.cos(float * .76) * .06, spread),
        MathUtils.lerp(origin.y, y - parallaxY + Math.sin(float) * .095, spread),
        MathUtils.lerp(origin.z, target.depth * 1.45 + Math.cos(float) * .08, spread),
      );
      mesh.rotation.set(
        spread * (MathUtils.degToRad(target.tilt) + Math.sin(float) * .11 + viewY * .055 * depthResponse),
        shardYaw + spread * (yawDelta + Math.cos(float * .87) * .13 - viewX * .075 * depthResponse),
        spread * (MathUtils.degToRad(-target.roll) + Math.sin(float * .83) * .09),
        'ZYX',
      );
      mesh.scale.set(
        MathUtils.lerp(startScale, stretchX, spread),
        MathUtils.lerp(startScale, stretchY, spread),
        MathUtils.lerp(startScale, thickness, spread),
      );
    });
  }

  function renderHeader(target, yaw) {
    if (headerReadPending || headerReadFailed) return;
    const context = target.getContext('2d');
    if (!context || !target.clientWidth || !target.clientHeight) return;
    const samples = Math.max(2, renderer.getPixelRatio());
    const pixelsWide = Math.round(target.clientWidth * samples);
    const pixelsHigh = Math.round(target.clientHeight * samples);

    if (target.dataset.rendered === 'true' && target.width === pixelsWide && target.height === pixelsHigh) return;

    if (target.width !== pixelsWide || target.height !== pixelsHigh) {
      target.width = pixelsWide;
      target.height = pixelsHigh;
    }
    if (headerTarget.width !== pixelsWide || headerTarget.height !== pixelsHigh) {
      headerTarget.setSize(pixelsWide, pixelsHigh);
      headerPixels = new Uint8Array(pixelsWide * pixelsHigh * 4);
      headerImage = context.createImageData(pixelsWide, pixelsHigh);
      headerCamera.right = diamondSlotWidth / 2;
      headerCamera.left = -headerCamera.right;
      headerCamera.top = headerCamera.right * pixelsHigh / pixelsWide;
      headerCamera.bottom = -headerCamera.top;
      headerCamera.updateProjectionMatrix();
    }

    // Read only the small render target so the header never waits for the full scene.
    renderer.setRenderTarget(headerTarget);
    headerDiamond.rotation.y = yaw;
    orientCore(headerDiamond.rotation);
    renderer.render(headerScene, headerCamera);
    const read = renderer.readRenderTargetPixelsAsync(headerTarget, 0, 0, pixelsWide, pixelsHigh, headerPixels);
    renderer.setRenderTarget(null);

    headerReadPending = true;
    void read.then(() => {
      if (disposed || headerGem.current !== target || renderer.getContext().isContextLost()) return;
      const rowSize = pixelsWide * 4;
      for (let row = 0; row < pixelsHigh; row += 1) {
        const start = (pixelsHigh - row - 1) * rowSize;
        headerImage.data.set(headerPixels.subarray(start, start + rowSize), row * rowSize);
      }
      context.putImageData(headerImage, 0, 0);
      if (target.dataset.rendered !== 'true') target.dataset.rendered = 'true';
    }).catch(() => {
      headerReadFailed = !renderer.getContext().isContextLost();
      delete target.dataset.rendered;
    }).finally(() => {
      headerReadPending = false;
    });
  }

  function render(now) {
    const delta = lastTime === undefined ? 0 : Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    frame = requestAnimationFrame(render);

    const motionState = motion.current;
    const { pose, fractureStart, reformStart, dockedAt, contactBurstAt, contactReformAt } = motionState;
    const poseChanged = previousPose !== pose;
    const reformingDiamond = pose === 'contact-reform';
    const continuingShardMotion = reformingDiamond && previousPose === 'contact-shards';
    const showingShards = pose === 'contact-shards' || reformingDiamond;
    if (previousPose === 'contact-reform' && pose === 'ending-diamond') yaw = shardYaw - categoryAngle;
    const leavingHeader = pose === 'diamond-undocking' || pose === 'diamond-departing';
    const thumbnail = headerGem.current;
    if (thumbnail) {
      if (previousHeader !== thumbnail) headerYaw = previousPose === 'diamond-docking' ? sculpture.rotation.y : 0;
      renderHeader(thumbnail, headerYaw);
    } else if (previousHeader && leavingHeader) {
      yaw = headerYaw - categoryAngle;
      turnSpeed = 0;
    }
    previousHeader = thumbnail;
    previousPose = pose;
    const landingFade = dockedAt !== null && now - dockedAt < fractureTiming.overlap;
    if ((pose === 'hidden' || (pose === 'diamond-docked' && !landingFade)) && !firstFrame) return;

    const inFlight = pose === 'diamond-docking' || leavingHeader;
    const exposedDiamond = pose === 'diamond-preview' || inFlight || landingFade ||
      pose === 'ending-diamond' || pose === 'contact-focus' || showingShards;
    let targetSpeed = stoneTurnSpeed;
    if (pose === 'diamond-preview') targetSpeed = displayTurnSpeed;
    if (pose === 'diamond-docking') targetSpeed = 0;
    if (leavingHeader) targetSpeed = undockTurnSpeed;
    turnSpeed = MathUtils.damp(turnSpeed, targetSpeed, 7, delta);
    yaw = (yaw + delta * turnSpeed) % (Math.PI * 2);
    floatTime += delta;

    if (pose === 'project') categoryTarget = motionState.turns * Math.PI;
    // Carry angular velocity through rapid changes of project instead of restarting the turn.
    const error = categoryAngle - categoryTarget;
    const slope = categoryVelocity + categoryResponse * error;
    const decay = Math.exp(-categoryResponse * delta);
    categoryAngle = categoryTarget + (error + slope * delta) * decay;
    categoryVelocity = (categoryVelocity - categoryResponse * slope * delta) * decay;

    const compact = width <= 700;
    const floatAmplitude = MathUtils.clamp(height * 0.012, 5.5, compact ? 8 : 11);
    const lift = Math.sin(floatTime / floatDuration * Math.PI * 2) * floatAmplitude;
    // The enclosing shell and core use the same position, camera, yaw, and float phase.
    sculpture.position.copy(rockMaterial.uniforms.uLightCenter.value);
    sculpture.position.y += lift;
    sculpture.scale.setScalar(sceneScale);
    sculpture.rotation.y = landingFade && thumbnail ? headerYaw : yaw + categoryAngle;
    orientCore(sculpture.rotation);
    sculpture.visible = !showingShards;
    shardGroup.visible = showingShards;

    if (showingShards) {
      if (poseChanged && !continuingShardMotion) prepareDiamondShards(sculpture.rotation.y);
      const elapsed = now - contactBurstAt;
      const progress = reformingDiamond
        ? 1 - MathUtils.smoothstep(now - contactReformAt, 0, epilogueTiming.contactShift)
        : Math.min(1, elapsed / epilogueTiming.contactBreak);
      updateDiamondShards(progress, elapsed / 1000);
    }

    const approachProgress = fractureStart === null ? 0 : (now - fractureStart) / fractureTiming.approach;
    let shellProgress = MathUtils.smoothstep(approachProgress, .09, .98);
    if (exposedDiamond) shellProgress = 1;
    if (reformStart !== null) {
      const elapsed = now - reformStart;
      shellProgress = pose === 'project-reforming'
        ? MathUtils.smoothstep(1 - elapsed / reformTiming.projectTravel, .09, .98)
        : 1 - MathUtils.smoothstep(elapsed, 0, reformTiming.shell);
    }
    updateShell(shellProgress);
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      onReady();
    }
  }

  function loseContext(event) {
    event.preventDefault();
    cancelAnimationFrame(frame);
    container.dataset.scene = 'fallback';
    if (headerGem.current) delete headerGem.current.dataset.rendered;
    if (firstFrame) {
      firstFrame = false;
      onReady();
    }
  }

  function finishLoading() {
    if (disposed) return;
    textureSettled = true;
    if (!renderer.getContext().isContextLost()) restoreContext();
  }

  function restoreContext() {
    if (!textureSettled) return;
    cancelAnimationFrame(frame);
    lastTime = undefined;
    headerReadFailed = false;
    container.dataset.scene = 'live';
    frame = requestAnimationFrame(render);
  }

  const canvas = renderer.domElement;
  canvas.addEventListener('webglcontextlost', loseContext);
  canvas.addEventListener('webglcontextrestored', restoreContext);
  container.append(canvas);
  const observer = new ResizeObserver(measure);
  observer.observe(container);
  measure();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    canvas.removeEventListener('webglcontextlost', loseContext);
    canvas.removeEventListener('webglcontextrestored', restoreContext);
    geometry.dispose();
    for (const fragment of fragments) fragment.geometry.dispose();
    for (const shard of diamondShards) shard.mesh.geometry.dispose();
    texture.dispose();
    detail.dispose();
    brilliant.dispose();
    reflection.dispose();
    rockMaterial.dispose();
    coreMaterial.dispose();
    shardMaterial.dispose();
    headerTarget.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
