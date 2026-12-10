export const rockVertex = /* glsl */ String.raw`
  attribute vec3 sourcePosition;
  attribute vec3 surfaceNormal;
  attribute float frontFace;
  attribute float fracture;
  varying vec3 vSource;
  varying vec3 vLocalNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorld;
  varying float vFrontFace;
  varying float vPhotoFacing;
  varying float vFracture;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vSource = sourcePosition;
    vLocalNormal = surfaceNormal;
    vWorldNormal = normalize(mat3(modelMatrix) * surfaceNormal);
    vWorld = world.xyz;
    vFrontFace = frontFace;
    vPhotoFacing = normalize(vec3(modelMatrix[0].z, modelMatrix[1].z, modelMatrix[2].z)).z;
    vFracture = fracture;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const rockFragment = /* glsl */ String.raw`
  uniform vec3 uKey;
  uniform vec3 uLightCenter;
  uniform float uLightScale;
  uniform vec3 uProjection;
  uniform sampler2D uStone;
  uniform sampler2D uStoneDetail;
  varying vec3 vSource;
  varying vec3 vLocalNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorld;
  varying float vFrontFace;
  varying float vPhotoFacing;
  varying float vFracture;

  void main() {
    vec3 geometric = normalize(cross(dFdx(vSource), dFdy(vSource)));
    vec3 weights = pow(abs(normalize(vLocalNormal)), vec3(4.25));
    weights *= smoothstep(0.12, 0.48, abs(geometric));
    weights /= max(dot(weights, vec3(1.0)), 0.0001);
    vec3 across = texture2D(uStoneDetail, vSource.zy * vec2(0.76, 0.81) + vec2(0.42, 0.27)).rgb;
    vec3 above = texture2D(uStoneDetail, vSource.xz * vec2(-0.78, 0.83) + vec2(0.21, 0.64)).rgb;
    vec3 depth = texture2D(uStoneDetail, vSource.xy * vec2(0.77, 0.83) + vec2(0.67, 0.39)).rgb;
    vec3 detail = across * weights.x + above * weights.y + depth * weights.z;
    vec4 front = texture2D(uStone, uProjection.xy + vSource.xy * uProjection.z);
    vec2 dx = dFdx(vSource.xy);
    vec2 dy = dFdy(vSource.xy);
    float area = abs(dx.x * dy.y - dx.y * dy.x);
    float stretch = area / max(max(dot(dx, dx), dot(dy, dy)), 0.00000001);
    float photoFit = vFrontFace * smoothstep(0.20, 0.91, vPhotoFacing) * smoothstep(0.48, 0.78, stretch);
    vec3 albedo = mix(detail, front.rgb, photoFit * smoothstep(0.10, 0.97, front.a));

    vec3 face = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    vec3 normal = normalize(mix(vWorldNormal, face, mix(0.08, 0.64, vFracture)));
    vec2 positionInLight = (vWorld.xy - uLightCenter.xy) / uLightScale;
    float upperLeft = smoothstep(-0.43, 0.74, dot(positionInLight, vec2(-0.66, 0.75)));
    float lit = smoothstep(0.03, 0.69, dot(normal, uKey));
    float exposure = 0.092 + 1.47 * pow(upperLeft, 1.43) * lit;
    vec3 direct = albedo * exposure * vec3(0.92, 0.985, 1.055) * mix(1.0, 0.76, vFracture);

    vec3 halfway = normalize(uKey + vec3(0.0, 0.0, 1.0));
    float reflection = pow(max(dot(normal, halfway), 0.0), 10.0);
    float mineral = smoothstep(0.015, 0.36, dot(albedo, vec3(0.2126, 0.7152, 0.0722)));
    float silver = upperLeft * upperLeft * lit * mineral * (0.046 + 0.26 * reflection);
    float glimpse = pow(1.0 - max(normal.z, 0.0), 2.5);
    vec3 bounceDirection = normalize(vec3(0.73, -0.54, -0.41));
    float shadowRim = (1.0 - upperLeft) * smoothstep(0.16, 0.91, dot(normal, bounceDirection))
      * glimpse * (0.004 + 0.012 * mineral);
    vec3 color = direct + vec3(0.75, 0.88, 1.0) * silver + vec3(1.0, 0.56, 0.35) * shadowRim;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export const coreVertex = /* glsl */ String.raw`
  varying vec3 vLocal;
  varying vec3 vNormal;

  void main() {
    vLocal = position;
    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const diamondFragmentVertex = /* glsl */ String.raw`
  varying vec3 vFacet;
  varying vec2 vSurface;
  varying vec2 vLocalFacet;
  varying float vDepth;

  void main() {
    vFacet = normalMatrix * normal;
    vSurface = uv;
    vLocalFacet = position.xy;
    vDepth = (modelMatrix * vec4(position, 1.0)).z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const diamondFragmentSurface = /* glsl */ String.raw`
  uniform sampler2D uBrilliant;
  uniform sampler2D uReflection;
  uniform vec2 uParallax;
  uniform float uDepthRange;
  uniform float uSpread;
  uniform float uGlintTime;
  varying vec3 vFacet;
  varying vec2 vSurface;
  varying vec2 vLocalFacet;
  varying float vDepth;

  void main() {
    vec3 normal = normalize(vFacet);
    vec3 incident = normalize(vec3(-uParallax.x * 0.15 * uSpread, uParallax.y * 0.12 * uSpread, -1.0));
    vec3 ray = reflect(incident, normal);
    float key = max(dot(ray, normalize(vec3(-0.49, 0.77, 0.53))), 0.0);
    float edge = max(dot(ray, normalize(vec3(0.91, 0.18, 0.42))), 0.0);
    float rim = pow(1.0 - clamp(abs(normal.z), 0.0, 1.0), 2.1);
    float near = smoothstep(-uDepthRange, uDepthRange, vDepth);
    float open = smoothstep(0.02, 0.72, uSpread);
    float panel = exp(-abs(ray.x + ray.y * 0.37 + 0.24) * 4.6);
    float sweepLine = dot(vLocalFacet, vec2(0.88, 0.56)) + ray.x * 0.21
      - sin(uGlintTime * 0.66 + near * 3.9) * 0.23;
    float glint = exp(-abs(sweepLine) * 32.0);
    float sheen = exp(-abs(sweepLine) * 7.2);
    vec3 cool = vec3(0.56, 0.73, 1.0);
    vec3 white = vec3(0.91, 0.96, 1.0);
    vec3 silver = vec3(0.43, 0.49, 0.58) + near * vec3(0.085, 0.088, 0.093);
    vec3 color = silver + cool * (0.18 * panel + 0.23 * pow(key, 6.0))
      + white * (0.32 * rim + 0.26 * pow(edge, 18.0) + 0.17 * sheen + 0.22 * glint);
    vec4 crystal = texture2D(uBrilliant, vSurface);
    color = mix(color, crystal.rgb, crystal.a * (1.0 - open) * 0.72);
    float glassAlpha = min(0.91, 0.012 + 0.023 * near + 0.075 * sheen + 0.43 * glint
      + 0.28 * rim * rim + 0.12 * pow(edge, 18.0));
    vec2 reflectionUV = vSurface + ray.xy * 0.24 + (near - 0.62) * vec2(0.48, -0.31)
      + uParallax * vec2(0.19, -0.16) * mix(0.62, 1.0, near);
    vec3 reflection = texture2D(uReflection, reflectionUV).rgb;
    float imageLight = smoothstep(0.012, 0.38, max(reflection.r, max(reflection.g, reflection.b)));
    float facing = smoothstep(0.55, 0.92, abs(normal.z));
    float reflectionAlpha = 0.58 * imageLight * facing * mix(0.32, 1.0, near) * (1.0 - glassAlpha);
    float reflectedAlpha = glassAlpha + reflectionAlpha;
    vec3 litReflection = vec3(1.0) - exp(-3.25 * reflection);
    color = mix(color, litReflection, open * reflectionAlpha / reflectedAlpha);
    float alpha = mix(1.0, min(reflectedAlpha, 0.94), open);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), alpha);
    #include <colorspace_fragment>
  }
`;

export const coreFragment = /* glsl */ String.raw`
  uniform vec3 uEye;
  uniform mat3 uOrientation;
  uniform vec4 uPlanes[PLANE_COUNT];
  uniform sampler2D uBrilliant;
  uniform float uHasBrilliant;
  uniform vec4 uBrilliantFrame;
  varying vec3 vLocal;
  varying vec3 vNormal;

  vec3 studio(vec3 ray) {
    vec3 d = uOrientation * ray;
    float key = max(dot(d, normalize(vec3(-0.72, 0.92, 0.63))), 0.0);
    float edge = max(dot(d, normalize(vec3(0.93, 0.34, -0.81))), 0.0);
    float strip = exp(-abs(d.x + 0.23 * d.y + 0.13) * 24.0) * smoothstep(-0.31, 0.61, d.y);
    float card = max(dot(d, normalize(vec3(0.40, -0.85, 0.64))), 0.0);
    float lowStrip = exp(-abs(d.y + 0.32 + d.x * 0.08) * 28.0) * smoothstep(-0.65, 0.50, d.z);
    return vec3(0.018, 0.022, 0.029)
      + vec3(0.87, 0.93, 1.0) * (pow(key, 15.0) * 5.3 + pow(key, 4.0) * 0.44)
      + vec3(0.74, 0.87, 1.0) * (pow(edge, 31.0) * 5.8 + pow(edge, 9.0) * 0.42)
      + vec3(1.0, 0.96, 0.88) * (pow(card, 17.0) * 3.4 + strip * 2.2 + lowStrip * 3.4);
  }

  vec3 internalReflection(vec3 start, vec3 ray) {
    vec3 color = vec3(0.0);
    float energy = 1.0;
    for (int bounce = 0; bounce < 4; bounce++) {
      float travel = 1000.0;
      vec3 normal = vec3(0.0, 1.0, 0.0);
      for (int side = 0; side < PLANE_COUNT; side++) {
        vec4 plane = uPlanes[side];
        float approach = dot(ray, plane.xyz);
        if (approach > 0.0001) {
          float hit = (plane.w - dot(start, plane.xyz)) / approach;
          if (hit > 0.0005 && hit < travel) {
            travel = hit;
            normal = plane.xyz;
          }
        }
      }
      if (travel > 999.0) break;

      start += ray * travel;
      vec3 green = refract(ray, -normal, 2.417);
      if (dot(green, green) > 0.0) {
        vec3 red = refract(ray, -normal, 2.395);
        vec3 blue = refract(ray, -normal, 2.465);
        float fresnel = 0.17 + 0.83 * pow(1.0 - clamp(dot(ray, normal), 0.0, 1.0), 5.0);
        red = dot(red, red) > 0.0 ? red : green;
        blue = dot(blue, blue) > 0.0 ? blue : green;
        color += energy * (1.0 - fresnel) * vec3(studio(red).r, studio(green).g, studio(blue).b);
        energy *= fresnel;
      }
      ray = reflect(ray, normal);
      start += ray * 0.001;
    }
    return color + energy * studio(ray) * 0.23;
  }

  void main() {
    vec3 view = normalize(uEye);
    vec3 normal = normalize(vNormal);
    float fresnel = 0.17 + 0.83 * pow(1.0 - max(dot(normal, view), 0.0), 5.0);
    vec3 ray = refract(-view, normal, 1.0 / 2.417);
    vec3 outside = studio(reflect(-view, normal));
    vec3 inside = internalReflection(vLocal + ray * 0.006, ray);
    vec3 color = mix(inside, outside, fresnel) * 1.26 + vec3(0.013, 0.016, 0.022);
    vec3 traced = clamp(color / (1.0 + color * 0.51), 0.0, 1.0);
    const float octant = 0.7853981634;
    float yaw = atan(view.x, view.z);
    float sectorPhase = fract(yaw / octant + 0.5) - 0.5;
    float canonical = yaw - sectorPhase * octant;
    vec3 across = vec3(cos(canonical), 0.0, -sin(canonical));
    vec2 attached = vec2(dot(vLocal, across), vLocal.y);
    vec4 reference = texture2D(uBrilliant, uBrilliantFrame.xy + attached * uBrilliantFrame.zw);
    vec2 projected = (uOrientation * vLocal).xy;
    vec4 calibration = texture2D(uBrilliant, uBrilliantFrame.xy + projected * uBrilliantFrame.zw);
    // Reference facets travel with the 3D body. Live refraction carries the handoff
    // between neighboring round-cut views so the reference never snaps sectors.
    float coverage = smoothstep(0.12, 0.91, reference.a);
    float poseWeight = 1.0 - smoothstep(0.22, 0.50, abs(sectorPhase));
    vec3 calibrated = mix(traced, calibration.rgb, uHasBrilliant * 0.31 * calibration.a);
    vec3 result = mix(calibrated, reference.rgb, uHasBrilliant * 0.78 * poseWeight * coverage);
    gl_FragColor = vec4(pow(result, vec3(1.32)), 1.0);
    #include <colorspace_fragment>
  }
`;
