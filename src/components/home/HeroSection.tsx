"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useI18nStore } from "@/store/useI18nStore";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Layers,
  CheckCircle2,
  Cpu,
  MoveRight,
  Volume2,
  VolumeX,
  Play,
  Pause,
} from "lucide-react";
import { easeOutCubic, HoverElevate } from "@/components/ui/motion";

export const HeroSection: React.FC = () => {
  const { t, language } = useI18nStore();
  const isEn = language === "en";

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Ensure autoplay on mount
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay policy prevented playback, keep muted and retry
        if (videoRef.current) {
          videoRef.current.muted = true;
          videoRef.current.play().catch(() => {});
        }
      });
    }
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F5F2EB] to-[#FAF8F5] pt-12 pb-20 lg:pt-16 lg:pb-28 border-b border-stone-200/80">
      {/* Decorative ambient background blur with subtle pulse */}
      <motion.div
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.35, 0.5, 0.35],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-wood-200/40 rounded-full blur-3xl pointer-events-none -z-10"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* LEFT: Hero Copy */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Engineering Badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: easeOutCubic }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-wood-100/90 border border-wood-200/90 text-wood-950 text-xs font-semibold tracking-woodcoder-tag uppercase shadow-soft-sm"
            >
              <Cpu className="w-3.5 h-3.5 text-wood-700" />
              <span>{t.hero.badge}</span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: easeOutCubic }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-stone-900 tracking-tight leading-[1.1]"
            >
              <span>{t.hero.title1}</span>{" "}
              <span className="relative inline-block text-wood-800">
                {t.hero.titleHighlight}
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.45, ease: easeOutCubic }}
                  className="absolute bottom-1 left-0 w-full h-3 bg-wood-200/70 -z-10 rounded-sm origin-left"
                />
              </span>{" "}
              <span>{t.hero.title2}</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: easeOutCubic }}
              className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl font-normal"
            >
              {t.hero.subtitle}
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32, ease: easeOutCubic }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <HoverElevate yOffset={-3}>
                <Link
                  href="/configurator"
                  className="px-7 py-4 bg-wood-800 hover:bg-wood-900 text-white font-bold text-sm rounded-xl shadow-soft-md hover:shadow-soft-lg flex items-center gap-2.5 transition-all group active:scale-[0.98]"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform" />
                  <span>{t.hero.ctaPrimary}</span>
                  <MoveRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition-transform" />
                </Link>
              </HoverElevate>

              <HoverElevate yOffset={-2}>
                <Link
                  href="/products"
                  className="px-6 py-4 bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 font-semibold text-sm rounded-xl transition-all shadow-sm"
                >
                  {t.hero.ctaSecondary}
                </Link>
              </HoverElevate>
            </motion.div>

            {/* Feature Highlights Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="pt-8 border-t border-stone-300/70 grid grid-cols-2 gap-4 text-xs font-medium text-stone-700"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-wood-700 flex-shrink-0" />
                <span>{t.hero.featurePrecision}</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-wood-700 flex-shrink-0" />
                <span>{t.hero.feature3D}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-wood-700 flex-shrink-0" />
                <span>{t.hero.featureWarranty}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-wood-700 flex-shrink-0" />
                <span>{t.hero.featureDelivery}</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT: Visual Showcase Video Card (Replaced Floor display cabinet) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease: easeOutCubic }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-3xl overflow-hidden border border-stone-200/90 shadow-soft-xl bg-white p-2 group">
              <div className="relative h-[420px] rounded-2xl overflow-hidden bg-stone-900">
                {/* Auto-playing Desktop Video */}
                <video
                  ref={videoRef}
                  src="/home-page-desktop.mp4"
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  preload="auto"
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 ease-out"
                />

                {/* Subtle gradient overlay for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-transparent to-black/25 pointer-events-none" />

                {/* Top Interactive Controls & Live Pill */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                  <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 shadow-soft-md flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-xs font-semibold text-white tracking-wide">
                      {isEn ? "3D Studio Preview" : "3D Stüdyo Tanıtımı"}
                    </span>
                  </div>

                  {/* Play/Pause & Mute/Unmute Quick Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={togglePlay}
                      className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all shadow-sm active:scale-95"
                      title={isPlaying ? "Durdur" : "Oynat"}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      onClick={toggleMute}
                      className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all shadow-sm active:scale-95"
                      title={isMuted ? "Sesi Aç" : "Sesi Kapat"}
                    >
                      {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Bottom Overlay Info & Action */}
                <div className="absolute bottom-5 left-5 right-5 text-white space-y-2 z-10">
                  <div className="text-[11px] font-semibold text-amber-300 tracking-woodcoder-tag uppercase drop-shadow-sm flex items-center gap-2">
                    <span>{isEn ? "Interactive 3D Furniture Studio" : "İnteraktif 3D Mobilya Stüdyosu"}</span>
                  </div>
                  <div className="flex justify-between items-end gap-3">
                    <div>
                      <h3 className="font-extrabold text-lg text-white drop-shadow-sm">
                        Fanus WoodTech 3D
                      </h3>
                      <p className="text-xs text-stone-200 drop-shadow-sm">
                        {isEn ? "Smart Configurator & CNC Production" : "Akıllı 3D Konfigüratör & CNC Üretim"}
                      </p>
                    </div>
                    <Link
                      href="/configurator"
                      className="px-4 py-2.5 bg-white hover:bg-wood-50 text-stone-900 font-bold text-xs rounded-xl shadow-soft-md transition-all flex items-center gap-1.5 active:scale-95 shrink-0"
                    >
                      <span>{isEn ? "Customize 3D" : "3D Özelleştir"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
