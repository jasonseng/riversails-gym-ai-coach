import React, { useEffect, useState } from 'react';
import { ArrowRight, Cpu, Film, Maximize2, Pause, Play, Sparkles, X } from 'lucide-react';
import type { Exercise } from '../types/gym';
import { BiomechanicalDiagram } from './BiomechanicalDiagram';

interface ExerciseVisualProps {
  exercise: Exercise;
  compact?: boolean;
}

const prefetchedSlugs = new Set<string>();

/**
 * Prefetches lightweight compressed preview thumbnails for the next exercise in queue.
 */
export function prefetchExerciseThumbs(slug: string): void {
  if (typeof window === 'undefined' || !slug || prefetchedSlugs.has(slug)) return;
  prefetchedSlugs.add(slug);
  const base = import.meta.env.BASE_URL || './';
  for (const phase of ['start', 'end'] as const) {
    const img = new Image();
    img.decoding = 'async';
    img.src = `${base}exercises/thumbs/${slug}-${phase}.jpg`;
  }
}

/**
 * Dual-panel Start Position -> Peak Contraction visual (Fixes P2-15):
 * - Card views load lightweight compressed 480x480 JPG previews (<120 KB per pair vs 1.56 MB PNGs)
 *   falling back to full PNG -> crisp offline BiomechanicalDiagram SVG.
 * - Tap-to-expand Lightbox loads full 800x800 studio PNGs on demand.
 */
export const ExerciseVisual: React.FC<ExerciseVisualProps> = ({ exercise, compact = false }) => {
  const base = import.meta.env.BASE_URL || './';
  const startThumb = `${base}exercises/thumbs/${exercise.slug}-start.jpg`;
  const endThumb = `${base}exercises/thumbs/${exercise.slug}-end.jpg`;
  const startFull = `${base}exercises/${exercise.slug}-start.png`;
  const endFull = `${base}exercises/${exercise.slug}-end.png`;
  const demoVideoSrc = `${base}exercises/videos/${exercise.slug}.mp4`;

  // 0 = try compressed thumb, 1 = try full PNG, 2 = SVG fallback
  const [startStage, setStartStage] = useState<0 | 1 | 2>(exercise.hasGeneratedImages ? 0 : 2);
  const [endStage, setEndStage] = useState<0 | 1 | 2>(exercise.hasGeneratedImages ? 0 : 2);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeAnimPhase, setActiveAnimPhase] = useState<'start' | 'end'>('start');
  const [showVideo, setShowVideo] = useState<boolean>(
    Boolean(exercise.hasDemoVideo && !compact)
  );
  const [videoFailed, setVideoFailed] = useState(false);

  const videoAvailable = Boolean(exercise.hasDemoVideo && !videoFailed);

  useEffect(() => {
    setStartStage(exercise.hasGeneratedImages ? 0 : 2);
    setEndStage(exercise.hasGeneratedImages ? 0 : 2);
    setIsAnimating(false);
    setActiveAnimPhase('start');
    setVideoFailed(false);
    setShowVideo(Boolean(exercise.hasDemoVideo && !compact));
  }, [exercise.slug, exercise.hasGeneratedImages, exercise.hasDemoVideo, compact]);

  useEffect(() => {
    if (!isAnimating) return;
    const id = window.setInterval(() => {
      setActiveAnimPhase((prev) => (prev === 'start' ? 'end' : 'start'));
    }, 1100);
    return () => window.clearInterval(id);
  }, [isAnimating]);

  const panelHeight = compact ? 'h-28 sm:h-32' : 'h-40 sm:h-48';

  const renderPanel = (
    phase: 'start' | 'end',
    stage: 0 | 1 | 2,
    thumbSrc: string,
    fullSrc: string,
    onFail: () => void
  ) => {
    const activeSrc = stage === 0 ? thumbSrc : fullSrc;
    const isFallback = stage === 2;
    return (
      <div className="relative flex-1 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
        <div className={`relative w-full ${panelHeight}`}>
          {!isFallback ? (
            <img
              src={activeSrc}
              alt={`${exercise.name} — ${phase === 'start' ? 'Start Position' : 'Peak Contraction'}`}
              onError={onFail}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <BiomechanicalDiagram
              posture={exercise.posture}
              phase={phase}
              primaryMuscles={exercise.primaryMuscles}
              secondaryMuscles={exercise.secondaryMuscles}
              exerciseName={exercise.name}
            />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent px-2 pb-1.5 pt-5">
            <div className="flex items-center justify-between gap-1">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  phase === 'start' ? 'text-sky-300' : 'text-emerald-300'
                }`}
              >
                {phase === 'start' ? '1. Start' : '2. Peak'}
              </span>
              {!isFallback ? (
                <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                  <Sparkles className="h-2.5 w-2.5" /> Photo
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 rounded bg-slate-800/90 px-1.5 py-0.5 text-[9px] font-medium text-slate-300">
                  <Cpu className="h-2.5 w-2.5" /> SVG
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="relative">
        {showVideo && videoAvailable ? (
          <div className="relative overflow-hidden rounded-xl border border-cyan-500/45 bg-black">
            <div className={`relative w-full ${compact ? 'h-48 sm:h-56' : 'h-60 sm:h-72'}`}>
              <video
                src={demoVideoSrc}
                poster={startStage < 2 ? (startStage === 0 ? startThumb : startFull) : undefined}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                onError={() => {
                  setVideoFailed(true);
                  setShowVideo(false);
                }}
                className="h-full w-full object-contain bg-black"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent px-2.5 pb-1.5 pt-5">
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                  <Film className="h-3 w-3" /> Form Demo Loop
                </span>
              </div>
            </div>
          </div>
        ) : isAnimating ? (
          <div className="relative overflow-hidden rounded-xl border border-emerald-500/40 bg-slate-950">
            <div className={`relative w-full ${compact ? 'h-40 sm:h-48' : 'h-56 sm:h-64'}`}>
              {startStage < 2 && endStage < 2 ? (
                <>
                  <img
                    src={startStage === 0 ? startThumb : startFull}
                    alt={`${exercise.name} — Start Position`}
                    className={`absolute inset-0 h-full w-full object-contain bg-slate-950 transition-opacity duration-300 ${
                      activeAnimPhase === 'start' ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <img
                    src={endStage === 0 ? endThumb : endFull}
                    alt={`${exercise.name} — Peak Contraction`}
                    className={`absolute inset-0 h-full w-full object-contain bg-slate-950 transition-opacity duration-300 ${
                      activeAnimPhase === 'end' ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              ) : (
                <BiomechanicalDiagram
                  posture={exercise.posture}
                  phase={activeAnimPhase}
                  primaryMuscles={exercise.primaryMuscles}
                  secondaryMuscles={exercise.secondaryMuscles}
                  exerciseName={exercise.name}
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent px-3 pb-2 pt-6">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                    activeAnimPhase === 'start'
                      ? 'bg-sky-500/25 text-sky-300'
                      : 'bg-emerald-500/25 text-emerald-300'
                  }`}
                >
                  {activeAnimPhase === 'start' ? '1. Start Position' : '2. Peak Contraction'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {renderPanel('start', startStage, startThumb, startFull, () =>
              setStartStage((s) => (s === 0 ? 1 : 2))
            )}
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-emerald-400">
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
            {renderPanel('end', endStage, endThumb, endFull, () =>
              setEndStage((s) => (s === 0 ? 1 : 2))
            )}
          </div>
        )}

        <div className="absolute right-1.5 top-1.5 flex items-center gap-1">
          {videoAvailable && (
            <button
              type="button"
              onClick={() => {
                setIsAnimating(false);
                setShowVideo((v) => !v);
              }}
              className={`flex h-9 items-center gap-1 rounded-lg px-2 text-[11px] font-bold backdrop-blur transition ${
                showVideo
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-slate-950/85 text-cyan-200 hover:bg-slate-800'
              }`}
              aria-label={showVideo ? 'Switch to Start and Peak photos' : 'Play AI demo video loop'}
            >
              <Film className="h-3.5 w-3.5" />
              <span>{showVideo ? 'Photos' : 'Video'}</span>
            </button>
          )}
          {!(showVideo && videoAvailable) && (
            <button
              type="button"
              onClick={() => setIsAnimating((v) => !v)}
              className={`flex h-9 items-center gap-1 rounded-lg px-2 text-[11px] font-bold backdrop-blur transition ${
                isAnimating
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-950/80 text-slate-200 hover:bg-slate-800'
              }`}
              aria-label={isAnimating ? 'Stop Start to Peak motion loop' : 'Animate Start to Peak motion'}
            >
              {isAnimating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isAnimating ? 'Pause' : 'Motion'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950/80 text-slate-200 backdrop-blur transition hover:bg-slate-800"
            aria-label="Expand full-resolution visual comparison"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0f1620] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">{exercise.name}</h4>
                <p className="text-xs text-slate-400">Full-Resolution Start → Peak Alignment</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close lightbox"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <div className="h-56 w-full">
                  {startStage < 2 ? (
                    <img
                      src={startFull}
                      alt="Start Position"
                      onError={() => setStartStage(2)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <BiomechanicalDiagram
                      posture={exercise.posture}
                      phase="start"
                      primaryMuscles={exercise.primaryMuscles}
                      secondaryMuscles={exercise.secondaryMuscles}
                      exerciseName={exercise.name}
                    />
                  )}
                </div>
                <div className="bg-slate-900/90 px-3 py-2 text-xs font-semibold text-sky-300">
                  1 · Start Position — {exercise.steps[0].phase}
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <div className="h-56 w-full">
                  {endStage < 2 ? (
                    <img
                      src={endFull}
                      alt="Peak Contraction"
                      onError={() => setEndStage(2)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <BiomechanicalDiagram
                      posture={exercise.posture}
                      phase="end"
                      primaryMuscles={exercise.primaryMuscles}
                      secondaryMuscles={exercise.secondaryMuscles}
                      exerciseName={exercise.name}
                    />
                  )}
                </div>
                <div className="bg-slate-900/90 px-3 py-2 text-xs font-semibold text-emerald-300">
                  2 · Peak Contraction — {exercise.steps[2].phase}
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Primary Muscles
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Secondary Muscles
              </span>
              <span className="text-slate-500">Tap outside to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
