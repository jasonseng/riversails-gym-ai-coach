import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ExternalLink,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  Youtube,
} from 'lucide-react';
import { STATION_MAP } from '../data/equipmentInventory';
import { MUSCLE_LABELS } from '../data/exercises';
import type { Exercise } from '../types/gym';
import { ExerciseVisual } from './ExerciseVisual';

interface ExerciseDetailDrawerProps {
  exercise: Exercise | null;
  onClose: () => void;
  onOpenFormCheck?: (exercise: Exercise) => void;
}

export const ExerciseDetailDrawer: React.FC<ExerciseDetailDrawerProps> = ({
  exercise,
  onClose,
  onOpenFormCheck,
}) => {
  const [playInlineVideo, setPlayInlineVideo] = useState(false);

  useEffect(() => {
    setPlayInlineVideo(false);
  }, [exercise?.id]);

  if (!exercise) return null;
  const station = STATION_MAP[exercise.stationId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-[#0d131b] pb-[env(safe-area-inset-bottom)] sm:rounded-3xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-800/80 px-4 pb-3 pt-4">
          <div className="pr-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {station?.shortName}
              </span>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                {exercise.difficulty}
              </span>
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                Tempo {exercise.tempo}
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-extrabold text-white">{exercise.name}</h3>
            <p className="text-xs text-slate-400">{exercise.movementPattern}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {/* Dual-Panel Start -> Peak Visual */}
          <ExerciseVisual exercise={exercise} />

          {onOpenFormCheck && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFormCheck(exercise);
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 text-xs font-extrabold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              <Camera className="h-4 w-4" /> Record or Upload Clip for AI Form Check
            </button>
          )}

          {/* Verified YouTube Form Video Reference */}
          {exercise.video && (
            <div className="overflow-hidden rounded-2xl border border-rose-500/30 bg-rose-950/15 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                      <Youtube className="h-3 w-3" /> {exercise.video.channel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <Sparkles className="h-2.5 w-2.5" /> Form Verified
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-xs font-extrabold leading-snug text-white">
                    {exercise.video.title}
                  </h4>
                </div>
                <a
                  href={exercise.video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 text-[11px] font-bold text-slate-200 hover:border-rose-400"
                >
                  YouTube <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="mt-2 rounded-xl border border-slate-800/80 bg-slate-950/75 px-3 py-2 text-[11px] leading-relaxed text-slate-200">
                <span className="font-bold text-amber-300">Key Form Takeaway:</span>{' '}
                {exercise.video.keyTakeaway}
              </div>

              <div className="mt-2.5 overflow-hidden rounded-xl border border-slate-800 bg-black">
                {playInlineVideo ? (
                  <div className="aspect-video w-full">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${exercise.video.youtubeId}?autoplay=1&rel=0`}
                      title={exercise.video.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayInlineVideo(true)}
                    className="group relative flex aspect-video w-full items-center justify-center overflow-hidden bg-slate-950"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${exercise.video.youtubeId}/hqdefault.jpg`}
                      alt={exercise.video.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-80 transition group-hover:scale-105 group-hover:opacity-95"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="relative z-10 flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-xs font-extrabold text-white shadow-lg transition group-hover:bg-rose-500">
                      <Play className="h-4 w-4 fill-white" /> Watch Tutorial Inline
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Primary & Secondary Muscles */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Muscles Worked
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {exercise.primaryMuscles.map((m) => (
                <span
                  key={m}
                  className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300"
                >
                  Primary: {MUSCLE_LABELS[m]}
                </span>
              ))}
              {exercise.secondaryMuscles.map((m) => (
                <span
                  key={m}
                  className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300"
                >
                  Secondary: {MUSCLE_LABELS[m]}
                </span>
              ))}
            </div>
          </div>

          {/* Exact Equipment & Bench Setup */}
          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-950/20 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Equipment & Bench Setup
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
              {exercise.setup.benchAngle && (
                <li>
                  <span className="font-semibold text-slate-400">Bench Angle:</span>{' '}
                  {exercise.setup.benchAngle}
                </li>
              )}
              {exercise.setup.seatHeight && (
                <li>
                  <span className="font-semibold text-slate-400">Seat / Pad:</span>{' '}
                  {exercise.setup.seatHeight}
                </li>
              )}
              {exercise.setup.pulleyLevel && (
                <li>
                  <span className="font-semibold text-slate-400">Pulley / Rack:</span>{' '}
                  {exercise.setup.pulleyLevel}
                </li>
              )}
              {exercise.setup.attachment && (
                <li>
                  <span className="font-semibold text-slate-400">Attachment:</span>{' '}
                  {exercise.setup.attachment}
                </li>
              )}
              {exercise.setup.notes && (
                <li className="text-cyan-200/90">
                  <span className="font-semibold text-cyan-300">Riversails Tip:</span>{' '}
                  {exercise.setup.notes}
                </li>
              )}
            </ul>
          </div>

          {/* Numbered 4-Step Execution */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Step-by-Step Execution
            </div>
            {exercise.steps.map((step, idx) => (
              <div
                key={step.phase}
                className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-extrabold text-slate-950">
                  {idx + 1}
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-300">{step.phase}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-200">{step.instruction}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Common Mistakes & Safety Cues */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-rose-500/25 bg-rose-950/20 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5" /> Common Mistakes
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                {exercise.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Safety Cues
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                {exercise.safetyCues.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
