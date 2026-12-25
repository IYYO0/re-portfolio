import { useEffect, useRef } from 'react';
import type * as Three from 'three';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { LoopPhase } from '../hooks/useReturnByDeath';
import { canUseVisualMotion } from '../lib/env';

interface HeroSceneProps {
  phase?: LoopPhase;
  loopCount?: number;
}

const PARTICLE_COUNT = 240;

const backgroundVertex = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const backgroundFragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uLoop;
  uniform float uPulse;
  uniform float uPulseAge;
  uniform float uCrimson;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 spin = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p = spin * p * 2.03 + 11.7;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (vUv - 0.5) * aspect;
    float t = uTime * 0.12;

    // The checkpoint artifact sits on the right on desktop and low-center on mobile.
    float portrait = 1.0 - smoothstep(0.55, 0.95, aspect.x);
    vec2 focus = vec2(mix(0.24, 0.0, portrait), mix(0.01, -0.16, portrait));
    vec2 q = p + uPointer * vec2(0.045, 0.03);

    vec2 flow = q * 1.45;
    vec2 warp = vec2(
      fbm(flow + vec2(t * 0.9, -t * 0.6) + 1.7),
      fbm(flow + vec2(-t * 0.7, t * 0.8) + 6.2)
    );

    float n1 = fbm(flow * 1.15 + warp * 1.7 + vec2(t * 0.4, -t * 0.25));
    float n2 = fbm(q * 2.6 - warp * 1.3 + vec2(-t * 0.5, t * 0.3) + 9.4);

    vec3 ink = vec3(0.039, 0.051, 0.047);
    vec3 forest = vec3(0.090, 0.239, 0.180);
    vec3 forestMid = vec3(0.180, 0.420, 0.310);
    vec3 amber = vec3(0.910, 0.525, 0.176);
    vec3 amberSoft = vec3(0.957, 0.698, 0.353);
    vec3 crimson = vec3(0.698, 0.227, 0.180);

    float rightBias = mix(smoothstep(-0.55, 0.6, q.x), 0.62, portrait);

    float veil = smoothstep(0.25, 0.9, n1) * (0.35 + 0.65 * rightBias);
    vec3 col = ink;
    col = mix(col, forest, veil * 0.88);
    col = mix(col, forestMid, smoothstep(0.52, 0.95, n2) * 0.34 * rightBias);

    // Warm haze pooling around the sigil.
    vec2 focusDelta = q - focus;
    float dFocus = length(focusDelta * vec2(0.9, 1.25));
    float warmHaze = exp(-dFocus * 2.4) * (0.4 + 0.6 * n2);
    col += amber * warmHaze * (0.16 + 0.12 * uLoop);
    col += amberSoft * pow(warmHaze, 2.2) * (0.12 + 0.04 * uLoop);

    // Thin annular echoes that breathe around the artifact.
    float ang = atan(focusDelta.y, focusDelta.x);
    float radius = dFocus;
    float ringWarp = 0.035 * (fbm(vec2(ang * 1.6, radius * 4.0 - t * 1.5)) - 0.5);
    float rings = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float r = 0.36 + fi * 0.13 + 0.01 * sin(t * 2.0 + fi);
      float wobble = radius + ringWarp * (0.5 + fi * 0.4);
      float line = 1.0 - smoothstep(0.0, 0.014, abs(wobble - r));
      float dash = smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(ang * (6.0 + fi * 4.0) + t * (2.5 - fi)));
      rings += line * (0.25 + 0.75 * dash) * (0.55 - fi * 0.12);
    }
    float ringFade = 1.0 - smoothstep(0.1, 0.62, radius);
    col += amberSoft * rings * (0.24 + 0.12 * uLoop) * ringFade;
    col = mix(col, col + amber * 0.028, uLoop);

    // Drifting embers built from scattered cells.
    vec2 cells = q * 5.2;
    cells.y += t * 1.3;
    vec2 cellId = floor(cells);
    vec2 cellLocal = fract(cells) - 0.5;
    float seed = hash21(cellId);
    float spark = 0.0;
    if (seed > 0.78) {
      vec2 offset = vec2(hash21(cellId + 2.3), hash21(cellId + 7.1)) - 0.5;
      float d = length(cellLocal - offset * 0.5);
      float flicker = 0.55 + 0.45 * sin(uTime * (0.8 + seed * 1.7) + seed * 40.0);
      float core = 1.0 - smoothstep(0.0, 0.065, d);
      float halo = 1.0 - smoothstep(0.0, 0.22, d);
      spark = (core + halo * 0.08) * flicker * (0.25 + 0.75 * rightBias);
    }
    col += mix(amber, amberSoft, seed) * spark * 0.85;

    // A quiet sheen across the lower third.
    float sheen = exp(-pow((q.y + 0.28 - q.x * 0.22 + 0.05 * sin(q.x * 3.0 + t * 2.0)) * 5.0, 2.0));
    col += amber * sheen * 0.035 * (0.4 + 0.6 * rightBias);

    // Return by Death shockwave and crimson bleed.
    float shockRadius = mix(0.05, 1.05, uPulseAge);
    float shockDelta = abs(radius - shockRadius);
    float shock = (1.0 - smoothstep(0.0, 0.055, shockDelta)) * uPulse;
    float shockCore = (1.0 - smoothstep(0.0, 0.22, shockDelta)) * uPulse * 0.25;
    col += mix(amberSoft, crimson, uCrimson) * (shock * 0.9 + shockCore);

    col = mix(col, col * vec3(1.28, 0.72, 0.62) + crimson * 0.06, uCrimson * 0.75);

    // Keep the copy side quiet and vignette the edges.
    float leftShade = smoothstep(-0.65, 0.2, q.x);
    col *= mix(0.62, 1.0, leftShade);
    float vignette = 1.0 - smoothstep(0.25, 1.25, length(p * vec2(0.85, 1.25)));
    col *= 0.55 + 0.45 * vignette;

    col = pow(col, vec3(0.96));
    float grain = hash21(gl_FragCoord.xy + fract(uTime) * 51.7) - 0.5;
    col += grain * 0.028;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const particleVertex = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  attribute float aTint;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;

  varying float vAlpha;
  varying float vTint;
  varying float vFade;

  void main() {
    vec3 pos = position;
    pos.y = mod(pos.y + 1.0 + uTime * (0.008 + aSeed * 0.018), 2.0) - 1.0;
    pos.x += sin(uTime * 0.22 + aSeed * 31.0 + pos.y * 4.0) * 0.03;
    pos.xy += uPointer * 0.025 * (0.3 + aSeed * 0.9);

    gl_Position = vec4(pos.xy, 0.0, 1.0);

    float flicker = 0.5 + 0.5 * sin(uTime * (0.7 + aSeed * 1.6) + aSeed * 60.0);
    gl_PointSize = aSize * uPixelRatio * (0.85 + 0.3 * flicker);

    vAlpha = 0.25 + 0.75 * flicker;
    vTint = aTint;
    vFade = smoothstep(-0.65, 0.35, pos.x) * (1.0 - smoothstep(0.72, 1.0, abs(pos.y)));
  }
`;

const particleFragment = /* glsl */ `
  precision highp float;

  uniform vec3 uAmber;
  uniform vec3 uBone;
  uniform float uIntensity;

  varying float vAlpha;
  varying float vTint;
  varying float vFade;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = 1.0 - smoothstep(0.0, 0.5, d);
    float glow = pow(core, 2.2);
    vec3 color = mix(uAmber, uBone, vTint * 0.65);
    gl_FragColor = vec4(color * (0.7 + 0.5 * core), glow * vAlpha * vFade * uIntensity);
  }
`;

export function HeroScene({ phase = 'idle', loopCount = 0 }: HeroSceneProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loopRef = useRef(loopCount);
  const pulseRef = useRef({ strength: 0, start: -10000, crimsonTarget: 0 });

  useEffect(() => {
    loopRef.current = loopCount;
  }, [loopCount]);

  useEffect(() => {
    if (loopCount > 0) {
      pulseRef.current.strength = Math.max(pulseRef.current.strength, 0.85);
      pulseRef.current.start = performance.now();
    }
  }, [loopCount]);

  useEffect(() => {
    if (phase === 'dying') {
      pulseRef.current.strength = 1;
      pulseRef.current.start = performance.now();
      pulseRef.current.crimsonTarget = 1;
    } else if (phase === 'rewinding') {
      pulseRef.current.crimsonTarget = 0.65;
    } else {
      pulseRef.current.crimsonTarget = 0;
    }
  }, [phase]);

  useEffect(() => {
    if (prefersReducedMotion || !canUseVisualMotion()) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    // Three.js is loaded on demand so reduced-motion visitors and non-WebGL
    // environments never download the 3D bundle.
    import('three')
      .then((THREE) => {
        if (cancelled) return;

        let renderer: Three.WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: false,
            alpha: false,
            depth: false,
            stencil: false,
            powerPreference: 'high-performance',
          });
        } catch {
          return;
        }

        renderer.setClearColor(0x0a0d0c, 1);

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        const uniforms = {
          uTime: { value: 0 },
          uResolution: { value: new THREE.Vector2(1, 1) },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uLoop: { value: 0 },
          uPulse: { value: 0 },
          uPulseAge: { value: 0 },
          uCrimson: { value: 0 },
        };

        const planeGeometry = new THREE.PlaneGeometry(2, 2);
        const planeMaterial = new THREE.ShaderMaterial({
          vertexShader: backgroundVertex,
          fragmentShader: backgroundFragment,
          uniforms,
          depthTest: false,
          depthWrite: false,
        });
        const plane = new THREE.Mesh(planeGeometry, planeMaterial);
        plane.frustumCulled = false;
        plane.renderOrder = 0;
        scene.add(plane);

        const positions = new Float32Array(PARTICLE_COUNT * 3);
        const seeds = new Float32Array(PARTICLE_COUNT);
        const sizes = new Float32Array(PARTICLE_COUNT);
        const tints = new Float32Array(PARTICLE_COUNT);

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          positions[i * 3] = -1 + 2 * Math.pow(Math.random(), 0.6);
          positions[i * 3 + 1] = Math.random() * 2 - 1;
          positions[i * 3 + 2] = 0;
          seeds[i] = Math.random();
          sizes[i] = 4 + Math.pow(Math.random(), 2) * 20;
          tints[i] = Math.random() < 0.24 ? 1 : 0;
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
        particleGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
        particleGeometry.setAttribute('aTint', new THREE.BufferAttribute(tints, 1));

        const particleUniforms = {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uPixelRatio: { value: 1 },
          uAmber: { value: new THREE.Color(0xf4b25a) },
          uBone: { value: new THREE.Color(0xf1e9d8) },
          uIntensity: { value: 0.62 },
        };

        const particleMaterial = new THREE.ShaderMaterial({
          vertexShader: particleVertex,
          fragmentShader: particleFragment,
          uniforms: particleUniforms,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });

        const particles = new THREE.Points(particleGeometry, particleMaterial);
        particles.frustumCulled = false;
        particles.renderOrder = 1;
        scene.add(particles);

        const resize = () => {
          const parent = canvas.parentElement ?? canvas;
          const width = Math.max(1, parent.clientWidth);
          const height = Math.max(1, parent.clientHeight);
          const dpr = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 1.75);
          renderer.setPixelRatio(dpr);
          renderer.setSize(width, height, false);
          uniforms.uResolution.value.set(width * dpr, height * dpr);
          particleUniforms.uPixelRatio.value = dpr;
          particleUniforms.uIntensity.value = width < 700 ? 0.88 : 0.62;
        };
        resize();

        const resizeObserver =
          typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
        resizeObserver?.observe(canvas.parentElement ?? canvas);
        window.addEventListener('resize', resize);

        const pointerTarget = { x: 0, y: 0 };
        const pointer = { x: 0, y: 0 };
        let inView = true;
        const handlePointerMove = (event: PointerEvent) => {
          if (!inView || document.visibilityState === 'hidden') return;
          const rect = canvas.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          pointerTarget.x = THREE.MathUtils.clamp(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            -1,
            1,
          );
          pointerTarget.y = THREE.MathUtils.clamp(
            -(((event.clientY - rect.top) / rect.height) * 2 - 1),
            -1,
            1,
          );
        };
        window.addEventListener('pointermove', handlePointerMove, { passive: true });

        let crimson = 0;
        let loopSmooth = 0;

        const renderFrame = (timeMs: number) => {
          const time = timeMs * 0.001;
          const now = performance.now();
          const pulse = pulseRef.current;
          const age = THREE.MathUtils.clamp((now - pulse.start) / 1100, 0, 1);
          const pulseValue = age < 1 ? pulse.strength * Math.pow(1 - age, 1.6) : 0;

          crimson += (pulse.crimsonTarget - crimson) * 0.075;
          loopSmooth += (Math.min(1, loopRef.current / 3) - loopSmooth) * 0.03;
          pointer.x += (pointerTarget.x - pointer.x) * 0.045;
          pointer.y += (pointerTarget.y - pointer.y) * 0.045;

          uniforms.uTime.value = time;
          uniforms.uPointer.value.set(pointer.x, pointer.y);
          uniforms.uLoop.value = loopSmooth;
          uniforms.uPulse.value = pulseValue;
          uniforms.uPulseAge.value = age;
          uniforms.uCrimson.value = crimson;

          particleUniforms.uTime.value = time;
          particleUniforms.uPointer.value.set(pointer.x, pointer.y);

          renderer.render(scene, camera);
        };

        const syncLoop = () => {
          const shouldRun = inView && document.visibilityState !== 'hidden';
          renderer.setAnimationLoop(shouldRun ? renderFrame : null);
        };

        const intersectionObserver =
          typeof IntersectionObserver !== 'undefined'
            ? new IntersectionObserver(
                (entries) => {
                  inView = entries.some((entry) => entry.isIntersecting);
                  syncLoop();
                },
                { threshold: 0.01 },
              )
            : null;
        intersectionObserver?.observe(canvas);

        const handleVisibility = () => syncLoop();
        document.addEventListener('visibilitychange', handleVisibility);

        renderer.setAnimationLoop(renderFrame);

        cleanup = () => {
          intersectionObserver?.disconnect();
          resizeObserver?.disconnect();
          document.removeEventListener('visibilitychange', handleVisibility);
          window.removeEventListener('pointermove', handlePointerMove);
          window.removeEventListener('resize', resize);
          renderer.setAnimationLoop(null);
          planeGeometry.dispose();
          planeMaterial.dispose();
          particleGeometry.dispose();
          particleMaterial.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
        };
      })
      .catch(() => {
        // Keep the CSS backdrop when WebGL or the chunk cannot load.
      });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <div className="hero__scene" aria-hidden="true">
      <canvas ref={canvasRef} className="hero__canvas" />
    </div>
  );
}
