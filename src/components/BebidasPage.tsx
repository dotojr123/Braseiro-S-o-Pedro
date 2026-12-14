import React, { useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ArrowDown, ArrowLeft, Search, X } from 'lucide-react';
import {
  CERVEJAS_ITEMS,
  DRINKS_ITEMS,
  MenuDish,
  NAO_ALCOOLICOS_ITEMS,
  RESTAURANT_INFO,
} from '../data/menuData';
import { MenuTabId } from '../types';
import { CARDAPIO_CATEGORIES, filterDishList } from '../utils/menuFilter';

interface BebidasPageProps {
  onSelectCategory: (category: MenuTabId) => void;
  onBackToMenu: () => void;
  onNavigateHome: () => void;
  onOpenReserve: (notes?: string) => void;
}

const CLIP_A_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261211_150315_39226edb-0050-43ce-8e18-5664045f3339.mp4';
const CLIP_B_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261211_184302_9ba11d5a-ed37-4ff5-a21d-db8b1d7336fc.mp4';
const STILL_EMPTY_PNG =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261211_090451_b2391564-aa45-40cf-8781-f70f9da2b319.png';
const STILL_FINISHED_PNG =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261211_100115_3e8b073c-0b4a-4dca-a752-dfcd54eff77f.png';

const proxyImageUrl = (url: string) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(url)}&w=1080&q=85`;

const TOTAL_FRAMES = 355;
const FPS = 24;
const MAX_CLIP_TIME = (TOTAL_FRAMES - 1) / FPS; // 14.75s
const LRU_LIMIT = 72;

interface DrinkStepNote {
  start: number;
  end: number;
  label: string;
}

const DRINK_NOTES: DrinkStepNote[] = [
  { start: 0.5, end: 3.45, label: 'xarope de cereja' },
  { start: 3.5, end: 5.2, label: 'gelo cristalino' },
  { start: 5.25, end: 8.9, label: 'soda gelada' },
  { start: 9.1, end: 10.45, label: 'creme rosado' },
  { start: 10.5, end: 11.65, label: 'cacau em pó' },
  { start: 11.7, end: 13.3, label: 'mexe devagar' },
  { start: 13.35, end: 99, label: 'cerejas no topo' },
];

const VERTEX_SHADER_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
uniform float uExt;
uniform float uUvOffsetX;
uniform float uUvSpanX;

void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
  float nx = aPos.x * 0.5 + 0.5;
  float ny = 1.0 - (aPos.y * 0.5 + 0.5);
  vUv = vec2(uUvOffsetX + nx * uUvSpanX, ny);
}
`;

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uMix;
uniform float uExt;
uniform vec2 uTexelSize;

const vec3 K = vec3(0.024, 0.635, 0.259);

float matteAt(sampler2D tex, vec2 uv) {
  vec3 c = texture(tex, uv).rgb;
  float d = c.g - max(c.r, c.b);
  return 1.0 - smoothstep(0.07, 0.24, d);
}

vec4 sampleKeyed(sampler2D tex, vec2 uv) {
  vec3 c = texture(tex, uv).rgb;
  float d = c.g - max(c.r, c.b);
  float a = 1.0 - smoothstep(0.07, 0.24, d);
  float e = min(
    min(matteAt(tex, uv + vec2(uTexelSize.x, 0.0)), matteAt(tex, uv - vec2(uTexelSize.x, 0.0))),
    min(matteAt(tex, uv + vec2(0.0, uTexelSize.y)), matteAt(tex, uv - vec2(0.0, uTexelSize.y)))
  );
  a = min(a, mix(a, e, 0.85));
  if (a > 0.02 && a < 0.98) {
    c = clamp((c - (1.0 - a) * K) / a, 0.0, 1.0);
  }
  c.g = min(c.g, max(c.r, c.b) * 0.96);
  return vec4(c * a, a);
}

void main() {
  vec2 uv = vec2(vUv.x, vUv.y);
  vec4 colA = sampleKeyed(uTexA, uv);
  vec4 colB = uMix > 0.001 ? sampleKeyed(uTexB, uv) : colA;
  vec4 col = mix(colA, colB, uMix);
  float edgeFade =
    smoothstep(0.0, 0.03, vUv.x) *
    smoothstep(uExt, max(0.03, uExt - 0.03), vUv.x) *
    smoothstep(0.0, 0.03, vUv.y) *
    smoothstep(1.0, 0.97, vUv.y);
  fragColor = col * edgeFade;
}
`;

function buildSpliceWorkerCode(): string {
  return `
    const CLIP_A_URL = ${JSON.stringify(CLIP_A_URL)};
    const CLIP_B_URL = ${JSON.stringify(CLIP_B_URL)};

    function buildCodecDescription(track, mp4boxfile) {
      try {
        const trak = mp4boxfile.getTrackById(track.id);
        const entry = trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd && trak.mdia.minf.stbl.stsd.entries[0];
        if (!entry) return undefined;
        const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
        if (!box) return undefined;
        const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
        box.write(stream);
        return new Uint8Array(stream.buffer, 8);
      } catch {
        return undefined;
      }
    }

    async function decodeClip(url, onFrame) {
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const buffer = await res.arrayBuffer();
      buffer.fileStart = 0;

      const mp4boxfile = MP4Box.createFile();
      const pendingOutputs = [];
      let trackReadyResolve;
      let samplesResolve;
      const trackReady = new Promise((r) => (trackReadyResolve = r));
      const allSamples = new Promise((r) => (samplesResolve = r));

      let targetTrack = null;
      let decoder = null;
      let totalExpected = 0;
      let queued = 0;
      let frameIndex = 0;

      mp4boxfile.onError = (e) => { throw new Error(String(e)); };

      mp4boxfile.onReady = (info) => {
        targetTrack = info.videoTracks[0];
        if (!targetTrack) {
          samplesResolve();
          return;
        }
        totalExpected = targetTrack.nb_samples || 0;
        const description = buildCodecDescription(targetTrack, mp4boxfile);
        decoder = new VideoDecoder({
          output: (frame) => {
            const idx = frameIndex++;
            const p = Promise.resolve(onFrame(idx, frame)).finally(() => {
              try { frame.close(); } catch {}
            });
            pendingOutputs.push(p);
          },
          error: (err) => {
            console.warn('VideoDecoder error:', err);
          },
        });
        decoder.configure({
          codec: targetTrack.codec,
          codedWidth: targetTrack.video.width,
          codedHeight: targetTrack.video.height,
          description,
          optimizeForLatency: false,
        });
        mp4boxfile.setExtractionOptions(targetTrack.id, null, { nbSamples: 600 });
        mp4boxfile.start();
        trackReadyResolve();
      };

      mp4boxfile.onSamples = (id, user, samples) => {
        for (const s of samples) {
          const chunk = new EncodedVideoChunk({
            type: s.is_sync ? 'key' : 'delta',
            timestamp: (s.cts * 1e6) / s.timescale,
            duration: (s.duration * 1e6) / s.timescale,
            data: s.data,
          });
          decoder.decode(chunk);
          queued++;
        }
        if (totalExpected > 0 && queued >= totalExpected) {
          samplesResolve();
        }
      };

      mp4boxfile.appendBuffer(buffer);
      mp4boxfile.flush();
      await trackReady;
      await Promise.race([
        allSamples,
        new Promise((r) => setTimeout(r, 12000)),
      ]);
      if (decoder) {
        await decoder.flush();
        decoder.close();
      }
      await Promise.all(pendingOutputs);
    }

    self.onmessage = async (ev) => {
      if (!ev.data || ev.data.type !== 'start') return;
      const { cw, ch } = ev.data;
      try {
        importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');
        if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof MP4Box === 'undefined') {
          self.postMessage({ type: 'fallback' });
          return;
        }
      } catch {
        self.postMessage({ type: 'fallback' });
        return;
      }

      const poolSize = 4;
      const canvases = Array.from({ length: poolSize }, () => new OffscreenCanvas(cw, ch));
      const ctxs = canvases.map((c) => c.getContext('2d'));
      if (ctxs.some((c) => !c)) {
        self.postMessage({ type: 'fallback' });
        return;
      }

      const scale = cw / 1080;
      const stripW = Math.ceil(10 * scale);
      const bx = 9 * scale;
      const by = -3 * scale;
      const bw = 1099 * scale;
      const bh = 1954 * scale;

      const drawClipB = (ctx, frame, alpha = 1) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#08a443';
        ctx.fillRect(0, 0, stripW, ch);
        ctx.drawImage(frame, bx, by, bw, bh);
        ctx.restore();
      };

      const slotBusy = new Array(poolSize).fill(false);
      const acquireSlot = async () => {
        while (true) {
          const free = slotBusy.indexOf(false);
          if (free !== -1) {
            slotBusy[free] = true;
            return free;
          }
          await new Promise((r) => setTimeout(r, 4));
        }
      };

      const clipBBlend = [];

      try {
        // Step 1: Decode Clip B (frames 0..96). Emit 3..96 -> spliced indices 127..220; save 0..2 for blend
        await decodeClip(CLIP_B_URL, async (idx, frame) => {
          if (idx <= 2) {
            const bmp = await createImageBitmap(frame);
            clipBBlend[idx] = bmp;
            return;
          }
          if (idx >= 3 && idx <= 96) {
            const slot = await acquireSlot();
            try {
              const ctx = ctxs[slot];
              ctx.clearRect(0, 0, cw, ch);
              drawClipB(ctx, frame, 1);
              const blob = await canvases[slot].convertToBlob({ type: 'image/jpeg', quality: 0.85 });
              self.postMessage({ type: 'frame', idx: 127 + (idx - 3), blob });
            } finally {
              slotBusy[slot] = false;
            }
          }
        });

        // Step 2: Decode Clip A (frames 0..360). Map 0..123 -> 0..123, 124..126 -> blended, 227..360 -> 221..354
        await decodeClip(CLIP_A_URL, async (idx, frame) => {
          if (idx <= 123) {
            const slot = await acquireSlot();
            try {
              const ctx = ctxs[slot];
              ctx.clearRect(0, 0, cw, ch);
              ctx.drawImage(frame, 0, 0, cw, ch);
              const blob = await canvases[slot].convertToBlob({ type: 'image/jpeg', quality: 0.85 });
              self.postMessage({ type: 'frame', idx, blob });
            } finally {
              slotBusy[slot] = false;
            }
          } else if (idx >= 124 && idx <= 126) {
            const slot = await acquireSlot();
            try {
              const ctx = ctxs[slot];
              ctx.clearRect(0, 0, cw, ch);
              ctx.drawImage(frame, 0, 0, cw, ch);
              const bIdx = idx - 124;
              if (clipBBlend[bIdx]) {
                drawClipB(ctx, clipBBlend[bIdx], (idx - 123) / 4);
                clipBBlend[bIdx].close();
                clipBBlend[bIdx] = null;
              }
              const blob = await canvases[slot].convertToBlob({ type: 'image/jpeg', quality: 0.85 });
              self.postMessage({ type: 'frame', idx, blob });
            } finally {
              slotBusy[slot] = false;
            }
          } else if (idx >= 227 && idx <= 360) {
            const splicedIdx = idx - 6;
            if (splicedIdx <= 354) {
              const slot = await acquireSlot();
              try {
                const ctx = ctxs[slot];
                ctx.clearRect(0, 0, cw, ch);
                ctx.drawImage(frame, 0, 0, cw, ch);
                const blob = await canvases[slot].convertToBlob({ type: 'image/jpeg', quality: 0.85 });
                self.postMessage({ type: 'frame', idx: splicedIdx, blob });
              } finally {
                slotBusy[slot] = false;
              }
            }
          }
        });

        self.postMessage({ type: 'done' });
      } catch (err) {
        self.postMessage({ type: 'fallback', reason: String(err) });
      }
    };
  `;
}

function loadCorsImage(primaryUrl: string, fallbackUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(img);
    img.onerror = () => {
      const fb = new Image();
      fb.crossOrigin = 'anonymous';
      fb.referrerPolicy = 'no-referrer';
      fb.onload = () => resolve(fb);
      fb.onerror = (e) => reject(e);
      fb.src = fallbackUrl;
    };
    img.src = primaryUrl;
  });
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function mapScrollToTime(v: number): number {
  if (v <= 0) return 0;
  if (v <= 1.05) return (v / 1.05) * 3.1;
  if (v <= 2.35) return 3.1 + ((v - 1.05) / 1.3) * (190 / 24 - 3.1);
  if (v <= 3.35) return 190 / 24 + ((v - 2.35) / 1.0) * (MAX_CLIP_TIME - 190 / 24);
  return MAX_CLIP_TIME;
}

export const BebidasPage: React.FC<BebidasPageProps> = ({
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  onOpenReserve,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const s1Ref = useRef<HTMLElement>(null);
  const s2Ref = useRef<HTMLElement>(null);
  const s3Ref = useRef<HTMLElement>(null);
  const s4Ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [visiblePins, setVisiblePins] = useState<Record<string, boolean>>({ s1: true });
  const [cardVisible, setCardVisible] = useState(false);
  const [activeNote, setActiveNote] = useState<string>('');
  const [glassHidden, setGlassHidden] = useState(false);
  const [stillFallbackMode, setStillFallbackMode] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // IntersectionObserver for section reveal
  useEffect(() => {
    const sections = [
      { id: 's1', el: s1Ref.current },
      { id: 's2', el: s2Ref.current },
      { id: 's3', el: s3Ref.current },
      { id: 's4', el: s4Ref.current },
    ];
    if (typeof IntersectionObserver === 'undefined') {
      setVisiblePins({ s1: true, s2: true, s3: true, s4: true });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const key = entry.target.getAttribute('data-sec');
            if (key) {
              setVisiblePins((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
            }
          }
        }
      },
      { threshold: 0.18 }
    );

    sections.forEach((s) => {
      if (s.el) observer.observe(s.el);
    });
    return () => observer.disconnect();
  }, []);

  // Main WebGL2 + WebCodecs Worker + Lenis scroll choreography
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setStillFallbackMode(true);
      return;
    }

    const compileShader = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      setStillFallbackMode(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setStillFallbackMode(true);
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPosLoc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    const createTex = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    };

    const texA = createTex();
    const texB = createTex();

    const uTexALoc = gl.getUniformLocation(program, 'uTexA');
    const uTexBLoc = gl.getUniformLocation(program, 'uTexB');
    const uMixLoc = gl.getUniformLocation(program, 'uMix');
    const uExtLoc = gl.getUniformLocation(program, 'uExt');
    const uUvOffsetXLoc = gl.getUniformLocation(program, 'uUvOffsetX');
    const uUvSpanXLoc = gl.getUniformLocation(program, 'uUvSpanX');
    const uTexelSizeLoc = gl.getUniformLocation(program, 'uTexelSize');

    let emptyStill: HTMLImageElement | null = null;
    let finishedStill: HTMLImageElement | null = null;

    const frameBlobs: (Blob | null)[] = new Array(TOTAL_FRAMES).fill(null);
    let availCount = 0;
    const lruMap = new Map<number, ImageBitmap>();
    const inflightDecodes = new Map<number, number>();
    let nextDecodeToken = 1;
    let videoFailed = false;

    const setLruBitmap = (idx: number, bmp: ImageBitmap) => {
      if (lruMap.has(idx)) {
        const old = lruMap.get(idx);
        if (old && old !== bmp) old.close();
        lruMap.delete(idx);
      }
      lruMap.set(idx, bmp);
      while (lruMap.size > LRU_LIMIT) {
        const oldestKey = lruMap.keys().next().value;
        if (oldestKey === undefined) break;
        const oldestBmp = lruMap.get(oldestKey);
        oldestBmp?.close();
        lruMap.delete(oldestKey);
      }
    };

    const requestBitmap = (idx: number) => {
      if (idx < 0 || idx >= TOTAL_FRAMES) return;
      const blob = frameBlobs[idx];
      if (!blob || lruMap.has(idx) || inflightDecodes.has(idx)) return;
      const token = nextDecodeToken++;
      inflightDecodes.set(idx, token);
      createImageBitmap(blob)
        .then((bmp) => {
          if (inflightDecodes.get(idx) !== token) {
            bmp.close();
            return;
          }
          inflightDecodes.delete(idx);
          setLruBitmap(idx, bmp);
        })
        .catch(() => {
          inflightDecodes.delete(idx);
        });
    };

    // Layout geometry state
    let geom = {
      W: 1440,
      H: 900,
      dpr: 1,
      fx: 600,
      canvasLeft: 600,
      canvasTop: 0,
      canvasWidth: 500,
      canvasHeight: 900,
      ext: 1,
      uvOffsetX: 0,
      uvSpanX: 1,
      Hf: 900,
      Wf: 506,
      glassCentre: 853,
      glassBase: 802,
      glassRim: 492,
      glassW: 230,
      mobile: false,
    };

    const computeLayout = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const mobile = W <= 820 || H >= W;

      let Hf: number;
      let Wf: number;
      let fx: number;
      let ext: number;
      let canvasTop: number;

      if (!mobile) {
        Hf = H;
        Wf = Hf * (9 / 16);
        fx = Math.min(W - Wf, 0.6 * W - Wf / 2);
        ext = Math.max(1, (W - fx) / Wf);
        canvasTop = 0;
      } else {
        Hf = Math.min(W * (16 / 9), 0.8 * H);
        Wf = Hf * (9 / 16);
        fx = (W - Wf) / 2;
        ext = 1;
        canvasTop = Math.round(H - Hf - 46);
      }

      const cLeft = Math.max(0, Math.floor(fx));
      const cRight = Math.min(W, Math.ceil(fx + Wf * ext));
      const cWidth = Math.max(2, cRight - cLeft);
      const cHeight = Math.max(2, Math.ceil(Hf));

      const uvOffsetX = (cLeft - fx) / Wf;
      const uvSpanX = cWidth / Wf;

      const glassCentre = fx + 0.5 * Wf;
      const glassBase = canvasTop + 0.892 * Hf;
      const glassRim = canvasTop + 0.547 * Hf;
      const glassW = 0.456 * Wf;

      geom = {
        W,
        H,
        dpr,
        fx,
        canvasLeft: cLeft,
        canvasTop,
        canvasWidth: cWidth,
        canvasHeight: cHeight,
        ext,
        uvOffsetX,
        uvSpanX,
        Hf,
        Wf,
        glassCentre,
        glassBase,
        glassRim,
        glassW,
        mobile,
      };

      canvas.style.left = `${cLeft}px`;
      canvas.style.top = `${canvasTop}px`;
      canvas.style.width = `${cWidth}px`;
      canvas.style.height = `${cHeight}px`;

      const targetPixW = Math.round(cWidth * dpr);
      const targetPixH = Math.round(cHeight * dpr);
      if (canvas.width !== targetPixW || canvas.height !== targetPixH) {
        canvas.width = targetPixW;
        canvas.height = targetPixH;
      }

      if (shadowRef.current) {
        const s = shadowRef.current.style;
        s.left = `${Math.round(glassCentre - 0.42 * glassW)}px`;
        s.top = `${Math.round(glassBase - 0.07 * glassW)}px`;
        s.width = `${Math.round(1.35 * glassW)}px`;
        s.height = `${Math.round(0.16 * glassW)}px`;
      }

      if (noteRef.current) {
        const n = noteRef.current.style;
        if (!mobile) {
          n.left = `${Math.round(Math.max(16, glassCentre - glassW * 1.04))}px`;
          n.top = `${Math.round(Math.max(96, glassRim - 52))}px`;
        } else {
          n.left = `${Math.round(Math.max(12, glassCentre - glassW * 0.72))}px`;
          n.top = `${Math.round(Math.max(96, glassRim - 44))}px`;
        }
      }
    };

    computeLayout();

    // Load Empty + Finished stills immediately so glass is visible at t=0
    let destroyed = false;
    loadCorsImage(proxyImageUrl(STILL_EMPTY_PNG), STILL_EMPTY_PNG)
      .then((img) => {
        if (destroyed) return;
        emptyStill = img;
        drawKey = '';
      })
      .catch(() => {
        if (!destroyed) setStillFallbackMode(true);
      });

    loadCorsImage(proxyImageUrl(STILL_FINISHED_PNG), STILL_FINISHED_PNG)
      .then((img) => {
        if (destroyed) return;
        finishedStill = img;
        drawKey = '';
      })
      .catch(() => {});

    // Start MP4Box + WebCodecs Blob Worker unless reducedMotion
    let worker: Worker | null = null;
    let workerUrl: string | null = null;
    if (!reducedMotion && typeof Worker !== 'undefined') {
      try {
        const ch = clamp(Math.ceil((geom.Hf * geom.dpr) / 64) * 64, 640, 1920);
        const cw = Math.round((ch * 9) / 16 / 2) * 2;
        const code = buildSpliceWorkerCode();
        workerUrl = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
        worker = new Worker(workerUrl);
        worker.onmessage = (ev) => {
          if (destroyed) return;
          const msg = ev.data;
          if (!msg) return;
          if (msg.type === 'frame' && msg.blob) {
            if (!frameBlobs[msg.idx]) availCount++;
            frameBlobs[msg.idx] = msg.blob;
          } else if (msg.type === 'fallback') {
            videoFailed = true;
          }
        };
        worker.onerror = () => {
          videoFailed = true;
        };
        worker.postMessage({ type: 'start', cw, ch });
      } catch {
        videoFailed = true;
      }
    }

    // Lenis smooth scroll setup
    let lenis: Lenis | null = null;
    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
      });
    }

    let currentTime = 0;
    let lastTs = performance.now();
    let drawKey = '';
    let lastUploadedA = -1;
    let lastUploadedB = -1;
    let rafId = 0;

    const uploadTexture = (tex: WebGLTexture | null, source: ImageBitmap | HTMLImageElement) => {
      if (!tex) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    };

    const findNearestAvailable = (target: number, maxRadius = 24): number => {
      if (frameBlobs[target]) return target;
      for (let d = 1; d <= maxRadius; d++) {
        if (target - d >= 0 && frameBlobs[target - d]) return target - d;
        if (target + d < TOTAL_FRAMES && frameBlobs[target + d]) return target + d;
      }
      return -1;
    };

    const tick = (now: number) => {
      if (destroyed) return;
      rafId = window.requestAnimationFrame(tick);

      if (lenis) lenis.raf(now);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const vh = Math.max(1, window.innerHeight);
      const scrollY = window.scrollY;
      const v = scrollY / vh;

      // Toggle card in s4 and fade glass smoothly when entering #carta-bebidas below #s4
      const showCard = v >= 3.15;
      setCardVisible((prev) => (prev === showCard ? prev : showCard));

      const s4El = s4Ref.current;
      let shouldHideGlass = false;
      if (s4El) {
        const s4Bottom = s4El.offsetTop + s4El.offsetHeight;
        shouldHideGlass = scrollY > s4Bottom - vh * 0.42;
      }
      setGlassHidden((prev) => (prev === shouldHideGlass ? prev : shouldHideGlass));

      const targetTime = mapScrollToTime(v);
      if (reducedMotion) {
        currentTime = targetTime;
      } else {
        const diff = targetTime - currentTime;
        const maxStep = Math.max(0.45, Math.abs(diff) * 9) * dt;
        if (Math.abs(diff) <= 0.01) {
          currentTime = Math.round(targetTime * FPS) / FPS;
        } else {
          currentTime += clamp(diff * (1 - Math.exp(-10 * dt)), -maxStep, maxStep);
        }
      }

      // Handwritten note label
      let nextNote = '';
      if (!shouldHideGlass) {
        for (const item of DRINK_NOTES) {
          if (currentTime >= item.start && currentTime <= item.end) {
            nextNote = item.label;
            break;
          }
        }
      }
      setActiveNote((prev) => (prev === nextNote ? prev : nextNote));

      if (shouldHideGlass) return;

      // Render WebGL frame
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      // Use decoded frames once avail > 2 and not reducedMotion/fallback
      const useVideoFrames = !reducedMotion && !videoFailed && availCount > 2;

      if (useVideoFrames) {
        const exactF = clamp(currentTime * FPS, 0, TOTAL_FRAMES - 1);
        const fA = Math.floor(exactF);
        const fB = Math.min(TOTAL_FRAMES - 1, fA + 1);
        const rawMix = exactF - fA;
        const quantizedMix = Math.round(rawMix * 16) / 16;

        // Prefetch +/-6 frames around playhead
        for (let k = -6; k <= 6; k++) {
          requestBitmap(fA + k);
        }

        const idxA = lruMap.has(fA) ? fA : findNearestAvailable(fA, 24);
        const idxB = lruMap.has(fB) ? fB : findNearestAvailable(fB, 24);

        const bmpA = idxA >= 0 ? lruMap.get(idxA) : undefined;
        const bmpB = idxB >= 0 ? lruMap.get(idxB) : undefined;

        if (bmpA) {
          const finalMix = bmpB && idxB !== idxA ? quantizedMix : 0;
          const nextKey = `vid:${idxA}:${idxB}:${finalMix}:${canvas.width}x${canvas.height}:${geom.uvOffsetX.toFixed(4)}`;
          if (nextKey === drawKey) return;
          drawKey = nextKey;

          gl.activeTexture(gl.TEXTURE0);
          if (lastUploadedA !== idxA) {
            uploadTexture(texA, bmpA);
            lastUploadedA = idxA;
          } else {
            gl.bindTexture(gl.TEXTURE_2D, texA);
          }

          gl.activeTexture(gl.TEXTURE1);
          if (bmpB && finalMix > 0) {
            if (lastUploadedB !== idxB) {
              uploadTexture(texB, bmpB);
              lastUploadedB = idxB;
            } else {
              gl.bindTexture(gl.TEXTURE_2D, texB);
            }
          } else {
            gl.bindTexture(gl.TEXTURE_2D, texA);
          }

          gl.uniform1i(uTexALoc, 0);
          gl.uniform1i(uTexBLoc, 1);
          gl.uniform1f(uMixLoc, finalMix);
          gl.uniform1f(uExtLoc, geom.ext);
          gl.uniform1f(uUvOffsetXLoc, geom.uvOffsetX);
          gl.uniform1f(uUvSpanXLoc, geom.uvSpanX);
          gl.uniform2f(uTexelSizeLoc, 1 / bmpA.width, 1 / bmpA.height);

          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          return;
        }
      }

      // Fallback / Initial Load Still Mode: emptyStill -> finishedStill crossfade
      if (emptyStill) {
        const currentFrameF = clamp(currentTime * FPS, 0, TOTAL_FRAMES - 1);
        const ratio =
          currentFrameF >= 300 && finishedStill
            ? 1
            : clamp(currentTime / MAX_CLIP_TIME, 0, 1);
        const qMix = finishedStill ? Math.round(ratio * 16) / 16 : 0;
        const stillKey = `still:${qMix}:${Boolean(finishedStill)}:${canvas.width}x${canvas.height}`;
        if (stillKey === drawKey) return;
        drawKey = stillKey;

        gl.activeTexture(gl.TEXTURE0);
        uploadTexture(texA, emptyStill);
        lastUploadedA = -1;

        gl.activeTexture(gl.TEXTURE1);
        if (finishedStill) {
          uploadTexture(texB, finishedStill);
          lastUploadedB = -1;
        } else {
          gl.bindTexture(gl.TEXTURE_2D, texA);
        }

        gl.uniform1i(uTexALoc, 0);
        gl.uniform1i(uTexBLoc, 1);
        gl.uniform1f(uMixLoc, qMix);
        gl.uniform1f(uExtLoc, geom.ext);
        gl.uniform1f(uUvOffsetXLoc, geom.uvOffsetX);
        gl.uniform1f(uUvSpanXLoc, geom.uvSpanX);
        gl.uniform2f(uTexelSizeLoc, 1 / emptyStill.naturalWidth, 1 / emptyStill.naturalHeight);

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };

    const onResize = () => {
      computeLayout();
      drawKey = '';
    };

    window.addEventListener('resize', onResize, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      lenis?.destroy();
      worker?.terminate();
      if (workerUrl) URL.revokeObjectURL(workerUrl);
      lruMap.forEach((bmp) => bmp.close());
      lruMap.clear();
      gl.deleteTexture(texA);
      gl.deleteTexture(texB);
      gl.deleteBuffer(quadBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reducedMotion]);

  const filteredCervejas = useMemo(() => filterDishList(CERVEJAS_ITEMS, search), [search]);
  const filteredNaoAlcoolicos = useMemo(
    () => filterDishList(NAO_ALCOOLICOS_ITEMS, search),
    [search]
  );
  const filteredDrinks = useMemo(() => filterDishList(DRINKS_ITEMS, search), [search]);
  const totalMenuCount =
    filteredCervejas.length + filteredNaoAlcoolicos.length + filteredDrinks.length;

  const scrollToCarta = () => {
    const el = document.getElementById('carta-bebidas');
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 96);
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div ref={stageRef} className="bebidas-editorial">
      <div className="beb-ambient-glow" aria-hidden="true" />

      {/* Grounding Shadow under the Glass */}
      <div
        ref={shadowRef}
        className="beb-shadow"
        style={{ opacity: glassHidden ? 0 : 1 }}
        aria-hidden="true"
      />

      {/* WebGL2 Live Chroma-Key Glass Canvas */}
      <canvas
        ref={canvasRef}
        id="glass"
        className="beb-glass-canvas"
        style={{ opacity: glassHidden ? 0 : 1 }}
        aria-label="Preparo interativo do Cherry Float no bar do Braseiro São Pedro"
      />

      {/* Static Fallback Image if WebGL2 fails completely */}
      {stillFallbackMode && !glassHidden && (
        <img
          src={proxyImageUrl(STILL_FINISHED_PNG)}
          alt="Drink preparado na taça"
          referrerPolicy="no-referrer"
          className="fixed right-[10%] bottom-[8%] h-[68vh] w-auto object-contain pointer-events-none z-1"
        />
      )}

      {/* Handwritten Bar Step Note (Gaegu) */}
      <div
        ref={noteRef}
        className={`beb-note ${activeNote && !glassHidden ? 'show' : ''}`}
        aria-hidden="true"
      >
        <span className="beb-note__label">{activeNote}</span>
        <svg className="beb-note__arrow" viewBox="0 0 80 42">
          <path d="M6 10c24-2 46 6 62 22M54 34l16-1-3-16" />
        </svg>
      </div>

      {/* 4 Scroll-Story Sections */}
      <main className="beb-stage">
        <section ref={s1Ref} id="s1" data-sec="s1" className="beb-section beb-section--s1">
          <div className={`beb-pin ${visiblePins.s1 ? 'in' : ''}`}>
            <button
              type="button"
              onClick={onBackToMenu}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#dfb774] hover:text-[#fbf1dc] mb-5 transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Cardápio · Seção 06 de 07</span>
            </button>

            <p className="beb-copy">
              Cereja escura, soda gelada e
              <br />
              espuma rosada na medida certa.
            </p>
            <h1 className="beb-headline">Bebidas &amp; Drinks</h1>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollToCarta}
                className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-xs font-semibold whitespace-nowrap cursor-pointer shadow-[0_8px_24px_rgba(212,163,89,0.28)]"
              >
                <span>Ver Carta Completa</span>
                <ArrowDown size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenReserve('Preferência de reserva: Bebidas & Drinks')}
                className="inline-flex items-center justify-center min-h-[46px] px-5 rounded-full border border-[#d4a359]/45 bg-[#14161c]/85 text-[#eed4a3] text-xs font-semibold whitespace-nowrap hover:border-[#eed4a3] transition-colors cursor-pointer"
              >
                Reservar Mesa
              </button>
            </div>
          </div>
        </section>

        <section ref={s2Ref} id="s2" data-sec="s2" className="beb-section beb-section--s2">
          <div className="beb-pin-wrap">
            <div className={`beb-pin ${visiblePins.s2 ? 'in' : ''}`}>
              <span className="beb-counter tabular-nums">01</span>
              <p className="beb-copy">
                Um xarope intenso de cereja
                <br />
                cria a base do preparo.
              </p>
              <h2 className="beb-headline">Cereja primeiro</h2>
            </div>
          </div>
        </section>

        <section ref={s3Ref} id="s3" data-sec="s3" className="beb-section beb-section--s3">
          <div className="beb-pin-wrap">
            <div className={`beb-pin ${visiblePins.s3 ? 'in' : ''}`}>
              <span className="beb-counter tabular-nums">02</span>
              <p className="beb-copy">
                Gelo cristalino e soda gelada
                <br />
                trazem brilho e frescor.
              </p>
              <h2 className="beb-headline">Efervescência</h2>
            </div>
          </div>
        </section>

        <section ref={s4Ref} id="s4" data-sec="s4" className="beb-section beb-section--s4">
          <div className="beb-pin-wrap">
            <div className={`beb-pin ${visiblePins.s4 ? 'in' : ''}`}>
              <span className="beb-counter tabular-nums">03</span>
              <p className="beb-copy">
                Creme batido e cacau no topo
                <br />
                finalizam o ritual.
              </p>
              <h2 className="beb-headline">Creme &amp; cacau</h2>

              <article className={`beb-card ${cardVisible ? 'show' : ''}`} aria-label="Destaque do Bar">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
                  Coquetelaria &amp; Chopp · {RESTAURANT_INFO.name}
                </p>
                <h3 className="font-serif text-3xl font-semibold text-[#fbf1dc] mt-1">
                  Bar &amp; Drinks da Casa
                </h3>
                <p className="text-sm text-[#d6d0c4] mt-2 leading-relaxed">
                  Do ritual refrescante na taça ao chopp Amstel &amp; Heineken trincando, Negroni, Aperol Spritz, Carajillo e Moscow Mule preparados na hora.
                </p>

                <div className="flex flex-wrap items-baseline justify-between gap-2 mt-4 pt-3 border-t border-[#d4a359]/20">
                  <span className="font-serif text-2xl font-semibold text-[#eed4a3] tabular-nums">
                    Drinks a partir de R$ 25
                  </span>
                  <span className="text-xs text-[#a6aab5]">
                    Gelado · Gaseificado · Artesanal
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={scrollToCarta}
                    className="inline-flex items-center justify-center min-h-[42px] px-5 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Explorar Carta Abaixo ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenReserve('Preferência de reserva: Drinks e Coquetelaria')}
                    className="text-xs font-semibold text-[#eed4a3] hover:text-[#fbf1dc] underline underline-offset-4 decoration-[#d4a359] cursor-pointer"
                  >
                    Garantir Mesa
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>

      {/* Full Official Bebidas & Drinks Menu Catalog */}
      <section
        id="carta-bebidas"
        aria-label="Carta Oficial de Bebidas & Drinks"
        className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 pt-16 scroll-mt-24 pb-28 md:pb-20 border-t border-[#d4a359]/25 bg-[#08090c]"
      >
        {/* 7-Category Switcher */}
        <nav
          aria-label="Outras categorias do cardápio"
          className="flex flex-wrap items-center gap-2 pb-8 border-b border-[#d4a359]/15"
        >
          {CARDAPIO_CATEGORIES.map((cat) => {
            const isActive = cat.id === 'bebidas';
            return (
              <button
                key={cat.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b]'
                    : 'bg-[#14161c] border border-[#d4a359]/25 text-[#d6d0c4] hover:border-[#eed4a3] hover:text-[#fbf1dc]'
                }`}
              >
                {cat.index}. {cat.label}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-6 py-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
              Carta Oficial · Chopp, Doses &amp; Coquetéis
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#fbf1dc] mt-1">
              Cardápio de Bebidas &amp; Drinks
            </h2>
          </div>

          <div className="w-full sm:w-80">
            <label htmlFor="busca-bebidas" className="sr-only">
              Buscar cerveja, suco, dose ou drink
            </label>
            <div className="flex items-center gap-2.5 min-h-[46px] px-4 rounded-full border border-[#d4a359]/35 bg-[#14161c]">
              <Search size={16} className="text-[#dfb774] shrink-0" aria-hidden="true" />
              <input
                id="busca-bebidas"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar chopp, drink ou dose..."
                className="flex-1 min-w-0 bg-transparent text-sm text-[#fbf1dc] placeholder:text-[#9ca0ab] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Limpar busca"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[#eed4a3] hover:bg-[#d4a359]/20"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        {totalMenuCount === 0 ? (
          <div className="py-10 px-6 rounded-2xl border border-[#d4a359]/25 bg-[#14161c]">
            <p className="font-serif text-2xl text-[#eed4a3] mb-2">Nenhuma bebida encontrada</p>
            <p className="text-sm text-[#a6aab5] mb-4">
              Não encontramos opções para &ldquo;{search.trim()}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="px-5 py-2.5 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold cursor-pointer"
            >
              Mostrar todas as bebidas
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {[
              { title: 'Drinks Clássicos & Autorais', items: filteredDrinks },
              { title: 'Cervejas & Chopp', items: filteredCervejas },
              { title: 'Não Alcoólicos & Doses', items: filteredNaoAlcoolicos },
            ]
              .filter((g) => g.items.length > 0)
              .map((group) => (
                <div key={group.title}>
                  <div className="flex items-baseline justify-between pb-3 border-b border-[#d4a359]/25">
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#fbf1dc]">
                      {group.title}
                    </h3>
                    <span className="text-xs text-[#a6aab5] tabular-nums">
                      {group.items.length} opções
                    </span>
                  </div>
                  <ol className="divide-y divide-[#d4a359]/20 border-b border-[#d4a359]/20">
                    {group.items.map((item: MenuDish) => (
                      <li
                        key={`${group.title}-${item.name}`}
                        className="grid grid-cols-[minmax(108px,152px)_minmax(0,1fr)_auto] sm:items-center gap-3 sm:gap-6 py-4 px-2 hover:bg-[#d4a359]/[0.05] transition-colors"
                      >
                        <span className="font-serif text-lg sm:text-xl font-semibold text-[#eed4a3] tabular-nums">
                          {item.price}
                        </span>
                        <div className="min-w-0">
                          <p className="text-base font-semibold text-[#fbf1dc]">{item.name}</p>
                          {item.description && (
                            <p className="text-sm text-[#a6aab5] mt-0.5 leading-snug">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenReserve(`Preferência de reserva: ${item.name} (${item.price})`)
                          }
                          className="text-xs font-semibold text-[#eed4a3] hover:text-[#fbf1dc] underline underline-offset-4 decoration-[#d4a359] whitespace-nowrap cursor-pointer"
                        >
                          Reservar
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
          </div>
        )}

        <div className="mt-14 pt-8 border-t border-[#d4a359]/20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onBackToMenu}
              className="text-sm font-medium text-[#eed4a3] hover:text-[#fbf1dc] transition-colors cursor-pointer"
            >
              ← Ver todas as 7 categorias
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="text-sm text-[#a6aab5] hover:text-[#fbf1dc] transition-colors cursor-pointer"
            >
              Página Inicial
            </button>
          </div>
          <p className="text-xs text-[#9ca0ab]">
            {RESTAURANT_INFO.address} · {RESTAURANT_INFO.hours}
          </p>
        </div>
      </section>
    </div>
  );
};
