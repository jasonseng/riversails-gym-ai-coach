import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Dumbbell,
  Layers,
  Search,
  Sparkles,
  Wrench,
  Youtube,
} from 'lucide-react';
import { getActiveStations, STATION_MAP } from '../data/equipmentInventory';
import { getAvailableExercises, MUSCLE_LABELS } from '../data/exercises';
import { STATION_MANUAL_MAP, STATION_MANUALS } from '../data/stationManuals';
import type { Exercise, MuscleGroup, StationId } from '../types/gym';
import { ExerciseVisual } from './ExerciseVisual';
import { StationManualCard } from './StationManualCard';

interface EncyclopediaViewProps {
  externalGymMode: boolean;
  onSelectExercise: (ex: Exercise) => void;
}

const MUSCLE_FILTER_GROUPS: Array<{ id: MuscleGroup | 'all'; label: string }> = [
  { id: 'all', label: 'All Muscles' },
  { id: 'chest', label: 'Chest' },
  { id: 'upper_chest', label: 'Upper Chest' },
  { id: 'front_delts', label: 'Front Delts' },
  { id: 'side_delts', label: 'Side Delts' },
  { id: 'rear_delts', label: 'Rear Delts' },
  { id: 'triceps', label: 'Triceps' },
  { id: 'lats', label: 'Lats' },
  { id: 'upper_back', label: 'Upper Back' },
  { id: 'biceps', label: 'Biceps' },
  { id: 'quads', label: 'Quads' },
  { id: 'hamstrings', label: 'Hamstrings' },
  { id: 'glutes', label: 'Glutes' },
  { id: 'calves', label: 'Calves' },
  { id: 'core', label: 'Core' },
  { id: 'cardio', label: 'Cardio' },
];

export const EncyclopediaView: React.FC<EncyclopediaViewProps> = ({
  externalGymMode,
  onSelectExercise,
}) => {
  const [browseBy, setBrowseBy] = useState<'station' | 'muscle' | 'manual'>('station');
  const [selectedStation, setSelectedStation] = useState<StationId | 'all'>('all');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'all'>('all');
  const [search, setSearch] = useState('');

  const stations = useMemo(() => getActiveStations(externalGymMode), [externalGymMode]);
  const exercises = useMemo(() => getAvailableExercises(externalGymMode), [externalGymMode]);

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (browseBy === 'station' && selectedStation !== 'all' && ex.stationId !== selectedStation) {
        return false;
      }
      if (
        browseBy === 'muscle' &&
        selectedMuscle !== 'all' &&
        !ex.primaryMuscles.includes(selectedMuscle) &&
        !ex.secondaryMuscles.includes(selectedMuscle)
      ) {
        return false;
      }
      if (q) {
        const hay = `${ex.name} ${ex.movementPattern} ${STATION_MAP[ex.stationId]?.name} ${ex.setup.attachment ?? ''} ${ex.primaryMuscles.join(' ')} ${ex.video?.channel ?? ''} ${ex.video?.title ?? ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [exercises, browseBy, selectedStation, selectedMuscle, search]);

  const filteredManuals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STATION_MANUALS.filter((m) => {
      if (selectedStation !== 'all' && m.stationId !== selectedStation) return false;
      if (!q) return true;
      const hay = [
        m.title,
        m.brandReference,
        m.loadingTip,
        ...m.setupChecklist,
        ...m.safetyRules,
        ...(m.tables?.flatMap((t) => [
          t.title,
          ...t.rows.map((r) => `${r.col1} ${r.col2} ${r.col3 ?? ''}`),
        ]) ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [search, selectedStation]);

  const activeStationObj =
    browseBy === 'station' && selectedStation !== 'all' ? STATION_MAP[selectedStation] : null;
  const activeStationManual =
    activeStationObj ? STATION_MANUAL_MAP[activeStationObj.id] ?? null : null;

  return (
    <div className="space-y-4 pb-6">
      {/* Header & Browse Mode Toggle */}
      <div className="rounded-3xl border border-slate-800 bg-[#111822] p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-white">Equipment & Exercise Encyclopedia</h2>
            <p className="text-xs text-slate-400">
              {exercises.length} exercises across {stations.length}{' '}
              {externalGymMode ? 'Riversails + External' : 'verified Riversails'} stations
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
            {externalGymMode ? 'Full Gym' : 'Riversails'}
          </span>
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercise, cable attachment, bench angle..."
            className="min-h-[42px] w-full rounded-2xl border border-slate-800 bg-slate-950 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        </div>

        {/* Browse by Machine/Station, Muscle Group, or Full Station Manuals */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setBrowseBy('station')}
            className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-1.5 text-[11px] font-bold transition ${
              browseBy === 'station'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-900 text-slate-300'
            }`}
          >
            <Wrench className="h-3.5 w-3.5 shrink-0" />
            <span>Station</span>
          </button>
          <button
            type="button"
            onClick={() => setBrowseBy('muscle')}
            className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-1.5 text-[11px] font-bold transition ${
              browseBy === 'muscle'
                ? 'bg-cyan-400 text-slate-950'
                : 'bg-slate-900 text-slate-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span>Muscle</span>
          </button>
          <button
            type="button"
            onClick={() => setBrowseBy('manual')}
            className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-1.5 text-[11px] font-bold transition ${
              browseBy === 'manual'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-900 text-slate-300'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span>Manuals</span>
          </button>
        </div>

        {/* Horizontal Filter Pills */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {browseBy === 'station' || browseBy === 'manual' ? (
            <>
              <button
                type="button"
                onClick={() => setSelectedStation('all')}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                  selectedStation === 'all'
                    ? 'bg-white text-slate-950'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                All Stations
              </button>
              {(browseBy === 'manual'
                ? stations.filter((s) => s.scope === 'riversails')
                : stations
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedStation(s.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                    selectedStation === s.id
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  {s.shortName}
                </button>
              ))}
            </>
          ) : (
            MUSCLE_FILTER_GROUPS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMuscle(m.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                  selectedMuscle === m.id
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Selected Station Configuration Guide Card + Full Manual */}
      {activeStationObj && (
        <div className="space-y-3">
          <div className="rounded-3xl border border-cyan-500/30 bg-cyan-950/15 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  Station Configuration Guide
                </div>
                <h3 className="text-sm font-extrabold text-white">{activeStationObj.name}</h3>
              </div>
              <Dumbbell className="h-5 w-5 text-cyan-400" />
            </div>
            <p className="mt-1 text-xs text-slate-300">{activeStationObj.description}</p>
            <div className="mt-2 rounded-xl bg-slate-950/80 px-3 py-2 text-[11px] text-emerald-300">
              <strong>Increments:</strong> {activeStationObj.weightUnitNote}
            </div>
            <div className="mt-2.5 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Ways to Configure This Machine
              </div>
              {activeStationObj.configurations.map((cfg) => (
                <div key={cfg} className="text-xs text-slate-200">
                  • {cfg}
                </div>
              ))}
            </div>
          </div>

          {activeStationManual && <StationManualCard manual={activeStationManual} />}
        </div>
      )}

      {/* Full Station Manuals Tab */}
      {browseBy === 'manual' ? (
        <div className="space-y-3">
          <div className="rounded-2xl border border-amber-500/25 bg-amber-950/15 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-100">
            Online-researched setup &amp; safety manuals for all <strong>8 Riversails stations</strong> — covering exact pulley heights, bench angles, cam/pivot alignment, McGill/ACE core rules, Zone 2 cardio posture, and the Impulse IT7004 stretch sequence.
          </div>
          {filteredManuals.map((manual, i) => (
            <StationManualCard
              key={manual.stationId}
              manual={manual}
              defaultExpanded={i === 0 || selectedStation !== 'all'}
              onViewStationExercises={() => {
                setSelectedStation(manual.stationId);
                setBrowseBy('station');
              }}
            />
          ))}
          {filteredManuals.length === 0 && (
            <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 text-center text-xs text-slate-400">
              No station manuals matched your search. Clear the filter or select All Stations.
            </div>
          )}
        </div>
      ) : (
        /* Exercise Cards */
        <div className="space-y-3">
        {filteredExercises.map((ex) => {
          const st = STATION_MAP[ex.stationId];
          return (
            <div
              key={ex.id}
              onClick={() => onSelectExercise(ex)}
              className="cursor-pointer rounded-3xl border border-slate-800 bg-[#121923] p-3.5 transition hover:border-emerald-500/40 active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                      {st?.shortName}
                    </span>
                    {ex.scope === 'external' && (
                      <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                        External Gym
                      </span>
                    )}
                    {ex.hasGeneratedImages && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <Sparkles className="h-2.5 w-2.5" /> Photo Guide
                      </span>
                    )}
                    {ex.video && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        <Youtube className="h-2.5 w-2.5" /> Video
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1 text-sm font-extrabold text-white">{ex.name}</h4>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
                    {ex.setup.pulleyLevel ? ` · ${ex.setup.pulleyLevel.split('(')[0].trim()}` : ''}
                  </div>
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800/80 text-slate-300">
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>

              <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
                <ExerciseVisual exercise={ex} compact />
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {ex.defaultSets} sets × {ex.repRange[0]}–{ex.repRange[1]} reps · Tempo {ex.tempo}
                </span>
                <span className="font-bold text-emerald-400">Tap for 4-Step Guide →</span>
              </div>
            </div>
          );
        })}

        {filteredExercises.length === 0 && (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 text-center text-xs text-slate-400">
            No exercises matched your filter. Try clearing search or toggling External Gym Mode.
          </div>
        )}
      </div>
      )}
    </div>
  );
};
