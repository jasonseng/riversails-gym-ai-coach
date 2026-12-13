import React, { useEffect, useState } from 'react';
import { ArrowRight, Maximize2, X, Sparkles, Cpu } from 'lucide-react';
import type { Exercise } from '../types/gym';
import { BiomechanicalDiagram } from './BiomechanicalDiagram';

interface ExerciseVisualProps {
  exercise: Exercise;
  compact?: boolean;
}

/**
 * Dual-panel Start Position -> Peak Contraction instructional visual.
 * Loads `/exercises/<slug>-start.png` & `-end.png` whenever present and seamlessly
 * falls back per-panel to our high-contrast BiomechanicalDiagram SVG offline.
 */
export const ExerciseVisual: React.FC<ExerciseVisualProps> = ({ exercise, compact = false }) => {
  const base = import.meta.env.BASE_URL || './';
  const startSrc = `${base}exercises/${exercise.slug}-start.png`;
  const endSrc = `${base}exercises/${exercise.slug}-end.png`;

  const [startError, setStartError] = useState(!exercise.hasGeneratedImages);
  const [endError, setEndError] = useState(!exercise.hasGeneratedImages);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setStartError(!exercise.hasGeneratedImages);
    setEndError(!exercise.hasGeneratedImages);
  }, [exercise.slug, exercise.hasGeneratedImages]);

  const panelHeight = compact ? 'h-32 sm:h-36' : 'h-40 sm:h-48';

  const renderPanel = (phase: 'start' | 'end', src: string, isFallback: boolean, onFail: () => void) => (
    <div className="relative flex-1 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div className={`relative w-full ${panelHeight}`}>
        {!isFallback ? (
          <img
            src={src}
            alt={`${exercise.name} — ${phase === 'start' ? 'Start Position' : 'Peak Contraction'}`}
            onError={onFail}
            loading="lazy"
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
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent px-2.5 pb-1.5 pt-5">
          <div className="flex items-center justify-between gap-1">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider ${
                phase === 'start' ? 'text-sky-300' : 'text-emerald-300'
              }`}
            >
              {phase === 'start' ? '1. Start Position' : '2. Peak Contraction'}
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

  return (
    <>
      <div className="relative">
        <div className="flex items-center gap-2">
          {renderPanel('start', startSrc, startError, () => setStartError(true))}
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-emerald-400">
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
          {renderPanel('end', endSrc, endError, () => setEndError(true))}
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/80 text-slate-200 backdrop-blur transition hover:bg-slate-800"
          aria-label="Expand visual comparison"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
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
                <p className="text-xs text-slate-400">Start Position → Peak Contraction Alignment</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <div className="h-56 w-full">
                  {!startError ? (
                    <img src={startSrc} alt="Start Position" className="h-full w-full object-cover" />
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
                  {!endError ? (
                    <img src={endSrc} alt="Peak Contraction" className="h-full w-full object-cover" />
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
