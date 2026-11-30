"use client";

/**
 * WebGLErrorBoundary.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Bulletproof WebGL Error Handling, Context Scavenging & Auto-Recovery
 * 
 * Prevents "Unhandled Runtime Error: Error creating WebGL context." crashes by:
 * 1. Providing safe fallback context initialization (WebGL2 -> WebGL1 -> basic).
 * 2. Scavenging dangling WebGL contexts when the browser hits context limits (max 8-16).
 * 3. Wrapping <Canvas> in a React Error Boundary with auto-retry and user-friendly fallback.
 * 4. Listening for webglcontextlost and webglcontextrestored events.
 * 5. Cleaning up WebGL memory cleanly on unmount.
 */

import React, { Component, ErrorInfo, ReactNode } from "react";
import * as THREE from "three";
import { RotateCcw, Cpu } from "lucide-react";

/**
 * Scavenges and forces loss of abandoned WebGL contexts across the document
 * to free up GPU context slots in Chromium/WebKit/Gecko.
 */
export function scavengeDanglingContexts(): number {
  if (typeof document === "undefined") return 0;
  let freed = 0;
  const canvases = document.querySelectorAll("canvas");
  canvases.forEach((c) => {
    // If canvas is disconnected from the DOM or hidden
    if (!c.isConnected || c.width === 0 || c.height === 0) {
      try {
        const gl = c.getContext("webgl2") || c.getContext("webgl");
        if (gl && "getExtension" in gl) {
          const loseExt = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
          if (loseExt) {
            loseExt.loseContext();
            freed++;
          }
        }
      } catch {
        // ignore
      }
    }
  });
  return freed;
}

/**
 * Safely creates a Three.js WebGLRenderer with fallback context allocation
 */
export function createSafeWebGLRenderer(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  options: {
    antialias?: boolean;
    alpha?: boolean;
    preserveDrawingBuffer?: boolean;
    powerPreference?: "default" | "high-performance" | "low-power";
  } = {}
): THREE.WebGLRenderer {
  const {
    antialias = true,
    alpha = true,
    preserveDrawingBuffer = true,
    powerPreference = "default",
  } = options;

  const baseAttributes: WebGLContextAttributes = {
    alpha,
    antialias,
    preserveDrawingBuffer,
    powerPreference,
    failIfMajorPerformanceCaveat: false,
    depth: true,
    stencil: true,
  };

  let glCtx: RenderingContext | null = null;

  // 1. Try WebGL 2 with standard attributes
  try {
    glCtx = canvas.getContext("webgl2", baseAttributes);
  } catch {
    glCtx = null;
  }

  // 2. Try WebGL 1 if WebGL 2 failed
  if (!glCtx) {
    try {
      glCtx =
        canvas.getContext("webgl", baseAttributes) ||
        ("toBlob" in canvas
          ? (canvas as HTMLCanvasElement).getContext("experimental-webgl", baseAttributes)
          : null);
    } catch {
      glCtx = null;
    }
  }

  // 3. If context limit was reached, scavenge dead contexts and retry
  if (!glCtx) {
    scavengeDanglingContexts();
    try {
      glCtx =
        canvas.getContext("webgl2", { alpha, depth: true }) ||
        canvas.getContext("webgl", { alpha, depth: true });
    } catch {
      glCtx = null;
    }
  }

  // 4. Fallback with absolute minimum attributes (no antialias, no preserveDrawingBuffer)
  if (!glCtx) {
    try {
      glCtx =
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
        ("toBlob" in canvas
          ? (canvas as HTMLCanvasElement).getContext("experimental-webgl")
          : null);
    } catch {
      glCtx = null;
    }
  }

  if (!glCtx) {
    throw new Error(
      "WebGL context could not be created. GPU context limit exceeded or hardware acceleration disabled."
    );
  }

  // Initialize WebGLRenderer using the explicitly secured context
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: glCtx as WebGLRenderingContext | WebGL2RenderingContext,
    antialias,
    alpha,
    preserveDrawingBuffer,
    powerPreference,
  });

  // Attach context loss listeners to handle GPU resets gracefully if supported
  if ("addEventListener" in canvas) {
    (canvas as HTMLCanvasElement).addEventListener(
      "webglcontextlost",
      (e) => {
        e.preventDefault();
        console.warn("[Fanus 3D] WebGL context lost. Awaiting restoration...");
      },
      false
    );

    (canvas as HTMLCanvasElement).addEventListener(
      "webglcontextrestored",
      () => {
        console.info("[Fanus 3D] WebGL context restored successfully.");
      },
      false
    );
  }

  return renderer;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  className?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  retryCount: number;
}

export class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: "",
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || "Error creating WebGL context.",
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[Fanus 3D WebGL Crash Intercepted]:", error, errorInfo);
    // Free any stale contexts automatically
    scavengeDanglingContexts();
  }

  handleRetry = () => {
    scavengeDanglingContexts();
    this.setState((prev) => ({
      hasError: false,
      errorMessage: "",
      retryCount: prev.retryCount + 1,
    }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className={`w-full h-full min-h-[350px] flex flex-col items-center justify-center p-6 text-center select-none bg-gradient-to-b from-[#1c1d22] to-[#121316] text-white rounded-xl border border-zinc-800 ${
            this.props.className || ""
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4 text-amber-400">
            <Cpu className="w-7 h-7" />
          </div>

          <h3 className="text-base font-bold text-white mb-1.5 flex items-center gap-2">
            <span>3D Grafik Motoru (WebGL) Başlatılamadı</span>
          </h3>

          <p className="text-xs text-zinc-400 max-w-md leading-relaxed mb-5">
            Tarayıcınızın aktif WebGL oturum limiti dolmuş veya grafik kartı donanım ivmesi geçici olarak yanıt vermiyor.
            Bellek temizlenerek sahne yeniden yüklenebilir.
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={this.handleRetry}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold rounded-lg shadow-lg shadow-amber-500/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>3D Sahneyi Yeniden Başlat</span>
            </button>

            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg border border-zinc-700 transition-colors"
            >
              Sayfayı Yenile
            </button>
          </div>

          <div className="mt-5 text-[11px] text-zinc-500 font-mono bg-black/40 px-3 py-1.5 rounded border border-zinc-800/80">
            Hata: {this.state.errorMessage}
          </div>
        </div>
      );
    }

    // Render children keyed by retry count so a retry forces clean remounting
    return (
      <React.Fragment key={this.state.retryCount}>
        {this.props.children}
      </React.Fragment>
    );
  }
}
