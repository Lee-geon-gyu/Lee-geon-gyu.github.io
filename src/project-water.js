import {
  Camera, Mesh, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Texture, Vector2, Vector4, WebGLRenderer,
} from 'three';

const wakeSamples = 10;
const wakeInterval = 75;

const vertexShader = `
  varying vec2 imagePoint;
  void main() {
    imagePoint = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D photo;
  uniform vec2 cover;
  uniform vec2 photoPosition;
  uniform vec2 cursor;
  uniform float aspect;
  uniform float seconds;
  uniform float hover;
  uniform vec4 wakeSegments[${wakeSamples}];
  uniform vec2 wakeStates[${wakeSamples}];
  varying vec2 imagePoint;

  void main() {
    vec2 proportions = vec2(aspect, 1.0);
    vec2 surface = imagePoint * proportions;
    float swell = sin(dot(surface, vec2(5.2, 6.7)) - seconds * 0.84);
    vec2 drift = vec2(
      sin(surface.y * 6.7 - seconds * 1.05 + swell * 0.8) * 0.0028,
      sin(dot(surface, vec2(5.4, -4.1)) + seconds * 0.92 + swell * 0.4) * 0.0031
    );

    vec2 fromCursor = surface - cursor * proportions;
    float cursorDistance = length(fromCursor);
    float ring = sin(cursorDistance * 32.0 - seconds * 4.1);
    float falloff = exp(-cursorDistance * cursorDistance * 28.0) * smoothstep(0.0, 0.075, cursorDistance);
    vec2 ripple = fromCursor / max(cursorDistance, 0.001) * ring * falloff * hover * 0.007;

    vec2 wake = vec2(0.0);
    for (int i = 0; i < ${wakeSamples}; i++) {
      float age = wakeStates[i].x;
      if (age >= 0.73) continue;
      vec2 start = wakeSegments[i].xy * proportions;
      vec2 end = wakeSegments[i].zw * proportions;
      vec2 outside = max(min(start, end) - surface, surface - max(start, end));
      if (max(outside.x, outside.y) > 0.31) continue;
      vec2 path = end - start;
      float along = clamp(dot(surface - start, path) / max(dot(path, path), 0.00001), 0.0, 1.0);
      vec2 normal = surface - (start + along * path);
      float radius = length(normal);
      float front = radius - (0.021 + age * 0.23);
      float spread = front / (0.058 + age * 0.055);
      float fade = smoothstep(0.0, 0.08, age) * (1.0 - smoothstep(0.13, 0.73, age));
      float wave = sin(front * 46.0) * exp(-spread * spread) * fade * smoothstep(0.0, 0.045, radius);
      wake += normal / max(radius, 0.001) * wave * wakeStates[i].y * 0.012;
    }
    ripple += wake / (1.0 + length(wake) * 32.0);

    vec2 edges = min(imagePoint, 1.0 - imagePoint);
    float edgeFade = smoothstep(0.0, 0.045, min(edges.x, edges.y));
    vec2 refraction = (drift + ripple) / proportions * edgeFade;
    vec2 samplePoint = (1.0 - cover) * photoPosition + (imagePoint + refraction) * cover;
    gl_FragColor = texture2D(photo, samplePoint);
    #include <colorspace_fragment>
  }
`;

export function mountProjectWater(canvas, photo, pointer) {
  const renderer = new WebGLRenderer({
    canvas, alpha: true, premultipliedAlpha: false, antialias: false, powerPreference: 'low-power',
  });
  const context = renderer.getContext();
  const texture = new Texture(photo);
  let textureUploaded = false;
  texture.onUpdate = () => { textureUploaded = true; };
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;

  const uniforms = {
    photo: { value: texture },
    cover: { value: new Vector2(1, 1) },
    photoPosition: { value: new Vector2(.5, .5) },
    cursor: { value: new Vector2(.5, .5) },
    aspect: { value: 1 },
    seconds: { value: 0 },
    hover: { value: 0 },
    wakeSegments: { value: Array.from({ length: wakeSamples }, () => new Vector4()) },
    wakeStates: { value: Array.from({ length: wakeSamples }, () => new Vector2(1, 0)) },
  };
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false });
  const plane = new Mesh(geometry, material);
  plane.frustumCulled = false;
  const scene = new Scene();
  scene.add(plane);
  const camera = new Camera();
  const card = canvas.parentElement;
  const anchor = new Vector2();
  const emittedAt = new Float64Array(wakeSamples).fill(-Infinity);
  let wakeIndex = 0;
  let anchorAt = 0;
  let tracking = false;
  let frame;
  let previous;
  let sizeReady = false;
  let firstFrameChecked = false;

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    const ratio = width / height;
    const imageRatio = photo.naturalWidth / photo.naturalHeight;
    uniforms.aspect.value = ratio;
    uniforms.cover.value.set(Math.min(1, ratio / imageRatio), Math.min(1, imageRatio / ratio));
    const [photoX, photoY] = getComputedStyle(photo).objectPosition.split(' ').map(parseFloat);
    // CSS measures from the top, while the texture measures from the bottom.
    uniforms.photoPosition.value.set(Number.isFinite(photoX) ? photoX / 100 : .5,
      Number.isFinite(photoY) ? 1 - photoY / 100 : .5);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(2000000 / (width * height))));
    renderer.setSize(width, height, false);
    sizeReady = true;
  }

  function recordWake(input, now) {
    if (!input.active) {
      tracking = false;
      return;
    }
    if (!tracking) {
      anchor.copy(input);
      anchorAt = now;
      tracking = true;
      return;
    }
    if (now - anchorAt < wakeInterval) return;

    const distance = Math.hypot((input.x - anchor.x) * uniforms.aspect.value, input.y - anchor.y);
    if (distance < .009) return;
    uniforms.wakeSegments.value[wakeIndex].set(anchor.x, anchor.y, input.x, input.y);
    uniforms.wakeStates.value[wakeIndex].y = Math.min(1, .22 + distance * 4.5);
    emittedAt[wakeIndex] = now;
    wakeIndex = (wakeIndex + 1) % wakeSamples;
    anchor.copy(input);
    anchorAt = now;
  }

  function render(now) {
    frame = requestAnimationFrame(render);
    const delta = Math.min(.1, (now - (previous ?? now)) / 1000);
    previous = now;
    if (!sizeReady || card.style.visibility === 'hidden' || context.isContextLost()) {
      tracking = false;
      return;
    }

    const input = pointer.current;
    recordWake(input, now);
    uniforms.wakeStates.value.forEach((state, index) => { state.x = Math.min(1, (now - emittedAt[index]) / 1000); });

    const blend = 1 - Math.exp(-delta * 13);
    const cursor = uniforms.cursor.value;
    cursor.x += (input.x - cursor.x) * blend;
    cursor.y += (input.y - cursor.y) * blend;
    uniforms.hover.value += (Number(input.active) - uniforms.hover.value) * (1 - Math.exp(-delta * 5));
    uniforms.seconds.value = now / 1000;
    try {
      renderer.render(scene, camera);
    } catch {
      hide();
      cancelAnimationFrame(frame);
      return;
    }

    if (firstFrameChecked || !textureUploaded || context.isContextLost()) return;
    firstFrameChecked = true;
    if (context.getError() === context.NO_ERROR) canvas.setAttribute('data-water-ready', '');
    else cancelAnimationFrame(frame);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  frame = requestAnimationFrame(render);

  function hide() {
    textureUploaded = false;
    firstFrameChecked = false;
    canvas.removeAttribute('data-water-ready');
  }
  canvas.addEventListener('webglcontextlost', hide);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    canvas.removeEventListener('webglcontextlost', hide);
    hide();
    geometry.dispose();
    material.dispose();
    texture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
