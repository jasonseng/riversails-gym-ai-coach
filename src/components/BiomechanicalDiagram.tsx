import React from 'react';
import type { BiomechPosture, MuscleGroup } from '../types/gym';

interface BiomechanicalDiagramProps {
  posture: BiomechPosture;
  phase: 'start' | 'end';
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  exerciseName: string;
}

/**
 * Crisp, high-contrast offline SVG biomechanical illustration depicting an athletic male
 * silhouette in a dark charcoal singlet & black shorts, with joint angle arcs, force vectors,
 * and highlighted primary (emerald) / secondary (amber) muscle regions.
 */
export const BiomechanicalDiagram: React.FC<BiomechanicalDiagramProps> = ({
  posture,
  phase,
  primaryMuscles,
  secondaryMuscles,
}) => {
  const isEnd = phase === 'end';
  const hasPrimary = (muscles: MuscleGroup[]) =>
    muscles.some((m) => primaryMuscles.includes(m));
  const hasSecondary = (muscles: MuscleGroup[]) =>
    muscles.some((m) => secondaryMuscles.includes(m));

  const muscleFill = (muscles: MuscleGroup[], base: string) => {
    if (hasPrimary(muscles)) return '#10b981'; // Emerald active glow
    if (hasSecondary(muscles)) return '#f59e0b'; // Amber secondary
    return base;
  };

  const chestColor = muscleFill(['chest', 'upper_chest'], '#334155');
  const deltColor = muscleFill(['front_delts', 'side_delts', 'rear_delts'], '#475569');
  const armColor = muscleFill(['triceps', 'biceps', 'forearms'], '#64748b');
  const backColor = muscleFill(['lats', 'upper_back', 'traps'], '#334155');
  const quadColor = muscleFill(['quads'], '#334155');
  const hamGluteColor = muscleFill(['hamstrings', 'glutes'], '#334155');
  const calfColor = muscleFill(['calves'], '#475569');
  const coreColor = muscleFill(['core'], '#334155');

  const isSeatedOrLyingPress =
    posture === 'incline-press' || posture === 'flat-press' || posture === 'seated-machine-press';
  const isCableOrStandingUpper =
    posture === 'cable-fly' ||
    posture === 'triceps-pushdown' ||
    posture === 'triceps-overhead' ||
    posture === 'lateral-raise' ||
    posture === 'face-pull' ||
    posture === 'biceps-curl' ||
    posture === 'core-cable';
  const isPullMachine =
    posture === 'lat-pulldown' || posture === 'seated-row' || posture === 'pull-up';
  const isLowerBody =
    posture === 'squat' ||
    posture === 'hinge-rdl' ||
    posture === 'split-squat' ||
    posture === 'leg-extension' ||
    posture === 'leg-curl' ||
    posture === 'calf-raise' ||
    posture === 'cardio-stride';

  return (
    <svg
      viewBox="0 0 240 190"
      className="h-full w-full select-none"
      role="img"
      aria-label={`Biomechanical ${phase} diagram`}
    >
      <defs>
        <linearGradient id={`bg-${phase}-${posture}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#162032" />
        </linearGradient>
        <marker
          id={`arrow-${phase}`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={isEnd ? '#34d399' : '#38bdf8'} />
        </marker>
      </defs>

      {/* Studio grid background */}
      <rect width="240" height="190" fill={`url(#bg-${phase}-${posture})`} />
      <g stroke="#1e293b" strokeWidth="0.7" opacity="0.75">
        <line x1="0" y1="162" x2="240" y2="162" stroke="#334155" strokeWidth="1.2" />
        <line x1="40" y1="10" x2="40" y2="162" strokeDasharray="3 4" />
        <line x1="120" y1="10" x2="120" y2="162" strokeDasharray="3 4" />
        <line x1="200" y1="10" x2="200" y2="162" strokeDasharray="3 4" />
      </g>

      {/* 1. INCLINE / FLAT / MACHINE PRESS */}
      {isSeatedOrLyingPress && (
        <g>
          {/* Bench / Machine Frame */}
          {posture === 'incline-press' ? (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="56" y1="122" x2="112" y2="92" />
              <line x1="112" y1="92" x2="150" y2="126" />
              <line x1="74" y1="114" x2="74" y2="162" strokeWidth="4" />
              <line x1="142" y1="124" x2="142" y2="162" strokeWidth="4" />
              {/* Smith Vertical Rail */}
              <line x1="104" y1="16" x2="104" y2="162" stroke="#64748b" strokeWidth="2.5" strokeDasharray="4 2" />
            </g>
          ) : posture === 'flat-press' ? (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="52" y1="124" x2="168" y2="124" />
              <line x1="68" y1="124" x2="68" y2="162" strokeWidth="4" />
              <line x1="152" y1="124" x2="152" y2="162" strokeWidth="4" />
            </g>
          ) : (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="88" y1="68" x2="94" y2="128" />
              <line x1="94" y1="128" x2="132" y2="128" />
              <line x1="96" y1="128" x2="96" y2="162" strokeWidth="4" />
              <rect x="38" y="34" width="24" height="128" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="2" />
            </g>
          )}

          {/* Athlete Silhouette */}
          {posture === 'seated-machine-press' ? (
            <g>
              <circle cx="104" cy="58" r="11" fill="#cbd5e1" />
              {/* Torso in dark charcoal singlet */}
              <path d="M96 72 L114 72 L118 118 L96 118 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
              {/* Chest Highlight */}
              <ellipse cx="112" cy="86" rx="7" ry="11" fill={chestColor} opacity="0.92" />
              {/* Shorts & Legs */}
              <path d="M98 118 L138 122 L134 134 L98 130 Z" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
              <line x1="136" y1="126" x2="146" y2="158" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
              {/* Arm Start vs Peak */}
              <circle cx="108" cy="80" r="6" fill={deltColor} />
              {isEnd ? (
                <>
                  <line x1="108" y1="80" x2="174" y2="82" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
                  <circle cx="176" cy="82" r="5" fill="#e2e8f0" />
                  <line x1="130" y1="66" x2="172" y2="66" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
                </>
              ) : (
                <>
                  <line x1="108" y1="80" x2="92" y2="96" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
                  <line x1="92" y1="96" x2="128" y2="88" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="130" cy="88" r="5" fill="#e2e8f0" />
                  <path d="M100 94 A14 14 0 0 1 114 90" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
                  <line x1="142" y1="88" x2="168" y2="88" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 2" markerEnd={`url(#arrow-${phase})`} />
                </>
              )}
            </g>
          ) : (
            <g>
              {/* Head */}
              <circle cx={posture === 'incline-press' ? 76 : 68} cy={posture === 'incline-press' ? 86 : 112} r="10.5" fill="#cbd5e1" />
              {/* Singlet Torso */}
              <path
                d={
                  posture === 'incline-press'
                    ? 'M82 96 L124 114 L116 126 L76 108 Z'
                    : 'M80 108 L134 110 L134 123 L80 122 Z'
                }
                fill="#1e293b"
                stroke="#94a3b8"
                strokeWidth="1.2"
              />
              <ellipse
                cx={posture === 'incline-press' ? 98 : 98}
                cy={posture === 'incline-press' ? 102 : 112}
                rx="11"
                ry="6"
                fill={chestColor}
                opacity="0.92"
              />
              {/* Black Shorts & Planted Legs */}
              <path d="M122 114 L156 120 L152 132 L118 126 Z" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
              <line x1="154" y1="124" x2="164" y2="158" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
              {/* Pressing Arm & Bar */}
              <circle cx={posture === 'incline-press' ? 94 : 92} cy={posture === 'incline-press' ? 98 : 112} r="5.5" fill={deltColor} />
              {isEnd ? (
                <>
                  <line x1="96" y1={posture === 'incline-press' ? 98 : 112} x2="104" y2="44" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
                  <circle cx="104" cy="42" r="9" fill="#0f172a" stroke="#34d399" strokeWidth="2.5" />
                  <line x1="126" y1="90" x2="126" y2="44" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
                </>
              ) : (
                <>
                  <line x1="94" y1={posture === 'incline-press' ? 98 : 112} x2="112" y2="116" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
                  <line x1="112" y1="116" x2="104" y2="86" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="104" cy="84" r="9" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                  <line x1="126" y1="54" x2="126" y2="88" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
                </>
              )}
            </g>
          )}
        </g>
      )}

      {/* 2. OVERHEAD PRESS */}
      {posture === 'overhead-press' && (
        <g>
          <line x1="94" y1="62" x2="100" y2="128" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          <line x1="100" y1="128" x2="138" y2="128" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          <line x1="104" y1="128" x2="104" y2="162" stroke="#475569" strokeWidth="4" />
          <circle cx="114" cy="58" r="10.5" fill="#cbd5e1" />
          <path d="M104 70 L126 70 L128 118 L104 118 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
          <circle cx="115" cy="76" r="7.5" fill={deltColor} />
          <path d="M106 118 L144 122 L140 134 L106 130 Z" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
          <line x1="142" y1="126" x2="152" y2="158" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
          {isEnd ? (
            <>
              <line x1="116" y1="76" x2="120" y2="24" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
              <rect x="108" y="18" width="24" height="8" rx="3" fill="#34d399" />
              <line x1="146" y1="72" x2="146" y2="24" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
            </>
          ) : (
            <>
              <line x1="116" y1="76" x2="134" y2="86" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
              <line x1="134" y1="86" x2="132" y2="56" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
              <rect x="120" y="50" width="24" height="8" rx="3" fill="#38bdf8" />
              <line x1="156" y1="80" x2="156" y2="48" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
            </>
          )}
        </g>
      )}

      {/* 3. CABLE / STANDING UPPER / ARMS / CORE */}
      {isCableOrStandingUpper && (
        <g>
          {/* Cable Column Frame */}
          <rect x="34" y="18" width="14" height="144" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <circle
            cx="48"
            cy={
              posture === 'triceps-pushdown' || posture === 'face-pull'
                ? 36
                : posture === 'biceps-curl' || posture === 'lateral-raise'
                ? 148
                : 82
            }
            r="4.5"
            fill="#94a3b8"
          />

          {/* Standing Athlete */}
          <circle cx="132" cy="44" r="10.5" fill="#cbd5e1" />
          <path d="M122 57 L144 57 L142 104 L122 104 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
          {/* Highlighted Muscle Zones */}
          <ellipse cx="132" cy="70" rx="8" ry="9" fill={chestColor} opacity="0.85" />
          <rect x="125" y="82" width="14" height="18" rx="4" fill={coreColor} opacity="0.8" />
          <circle cx="130" cy="63" r="6" fill={deltColor} />
          {/* Black Shorts & Split Stance Legs */}
          <path d="M122 104 L144 104 L148 124 L118 124 Z" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
          <line x1="125" y1="124" x2="114" y2="159" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
          <line x1="140" y1="124" x2="154" y2="159" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />

          {/* Arm & Cable Trajectory by Posture */}
          {posture === 'triceps-pushdown' && (
            <>
              <line x1="128" y1="64" x2="122" y2="92" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
              {isEnd ? (
                <>
                  <line x1="122" y1="92" x2="114" y2="122" stroke={armColor} strokeWidth="6.5" strokeLinecap="round" />
                  <line x1="48" y1="36" x2="114" y2="122" stroke="#34d399" strokeWidth="2" strokeDasharray="3 2" />
                  <line x1="94" y1="84" x2="94" y2="122" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
                </>
              ) : (
                <>
                  <line x1="122" y1="92" x2="96" y2="82" stroke="#cbd5e1" strokeWidth="6.5" strokeLinecap="round" />
                  <line x1="48" y1="36" x2="96" y2="82" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 2" />
                  <line x1="86" y1="92" x2="98" y2="118" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
                </>
              )}
            </>
          )}

          {posture === 'biceps-curl' && (
            <>
              <line x1="128" y1="64" x2="124" y2="94" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
              {isEnd ? (
                <>
                  <line x1="124" y1="94" x2="104" y2="72" stroke={armColor} strokeWidth="6.5" strokeLinecap="round" />
                  <line x1="48" y1="148" x2="104" y2="72" stroke="#34d399" strokeWidth="2" strokeDasharray="3 2" />
                  <line x1="92" y1="108" x2="92" y2="74" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
                </>
              ) : (
                <>
                  <line x1="124" y1="94" x2="108" y2="122" stroke="#cbd5e1" strokeWidth="6.5" strokeLinecap="round" />
                  <line x1="48" y1="148" x2="108" y2="122" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 2" />
                  <line x1="96" y1="118" x2="96" y2="86" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
                </>
              )}
            </>
          )}

          {(posture === 'cable-fly' || posture === 'lateral-raise' || posture === 'face-pull' || posture === 'triceps-overhead' || posture === 'core-cable') && (
            <>
              {isEnd ? (
                <>
                  <line x1="130" y1="64" x2={posture === 'lateral-raise' ? 182 : 176} y2={posture === 'triceps-overhead' ? 28 : 70} stroke={armColor} strokeWidth="7" strokeLinecap="round" />
                  <line x1="48" y1="82" x2={posture === 'lateral-raise' ? 182 : 176} y2={posture === 'triceps-overhead' ? 28 : 70} stroke="#34d399" strokeWidth="1.8" strokeDasharray="3 2" />
                  <line x1="150" y1="54" x2="180" y2="54" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
                </>
              ) : (
                <>
                  <line x1="130" y1="64" x2="98" y2={posture === 'lateral-raise' ? 104 : 74} stroke={armColor} strokeWidth="7" strokeLinecap="round" />
                  <line x1="48" y1="82" x2="98" y2={posture === 'lateral-raise' ? 104 : 74} stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 2" />
                  <line x1="108" y1="56" x2="148" y2="56" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
                </>
              )}
            </>
          )}
        </g>
      )}

      {/* 4. PULL — LAT PULLDOWN / SEATED ROW / PULL-UP */}
      {isPullMachine && (
        <g>
          <rect x="34" y="18" width="18" height="144" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <line x1="44" y1="22" x2="132" y2="22" stroke="#475569" strokeWidth="4" />
          {/* Bench */}
          {posture !== 'pull-up' && (
            <line x1="86" y1="124" x2="162" y2="124" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          )}

          {/* Athlete */}
          <circle cx="128" cy={posture === 'pull-up' ? (isEnd ? 40 : 66) : 58} r="10.5" fill="#cbd5e1" />
          <path
            d={
              posture === 'pull-up'
                ? isEnd
                  ? 'M118 52 L138 52 L136 96 L120 96 Z'
                  : 'M118 78 L138 78 L136 120 L120 120 Z'
                : 'M118 70 L140 70 L138 118 L118 118 Z'
            }
            fill="#1e293b"
            stroke="#94a3b8"
            strokeWidth="1.2"
          />
          <ellipse
            cx="132"
            cy={posture === 'pull-up' ? (isEnd ? 70 : 96) : 88}
            rx="8"
            ry="13"
            fill={backColor}
            opacity="0.92"
          />
          <path
            d={
              posture === 'pull-up'
                ? isEnd
                  ? 'M120 96 L136 96 L138 116 L118 116 Z'
                  : 'M120 120 L136 120 L138 140 L118 140 Z'
                : 'M100 116 L138 118 L136 130 L98 128 Z'
            }
            fill="#0f172a"
            stroke="#64748b"
            strokeWidth="1.2"
          />
          {posture !== 'pull-up' && (
            <line x1="100" y1="124" x2="72" y2="146" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
          )}

          {posture === 'seated-row' ? (
            isEnd ? (
              <>
                <line x1="126" y1="78" x2="148" y2="96" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
                <line x1="148" y1="96" x2="112" y2="98" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
                <line x1="52" y1="102" x2="112" y2="98" stroke="#34d399" strokeWidth="2" strokeDasharray="3 2" />
                <line x1="88" y1="84" x2="122" y2="84" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
              </>
            ) : (
              <>
                <line x1="122" y1="78" x2="78" y2="96" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
                <line x1="52" y1="102" x2="78" y2="96" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 2" />
                <line x1="76" y1="82" x2="108" y2="82" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
              </>
            )
          ) : isEnd ? (
            <>
              <line x1="128" y1={posture === 'pull-up' ? 56 : 74} x2="144" y2={posture === 'pull-up' ? 76 : 94} stroke={armColor} strokeWidth="7" strokeLinecap="round" />
              <line x1="144" y1={posture === 'pull-up' ? 76 : 94} x2="128" y2={posture === 'pull-up' ? 24 : 70} stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
              <line x1="164" y1="40" x2="164" y2="84" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
            </>
          ) : (
            <>
              <line x1="128" y1={posture === 'pull-up' ? 82 : 74} x2="128" y2="26" stroke={armColor} strokeWidth="7" strokeLinecap="round" />
              <line x1="164" y1="36" x2="164" y2="76" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
            </>
          )}
        </g>
      )}

      {/* 5. LOWER BODY — SQUAT / RDL / SPLIT SQUAT / LEG EXT / LEG CURL / CALF / CARDIO */}
      {isLowerBody && (
        <g>
          {posture === 'leg-extension' || posture === 'leg-curl' ? (
            <g>
              <line x1="78" y1="68" x2="86" y2="122" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
              <line x1="86" y1="122" x2="132" y2="122" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
              <line x1="90" y1="122" x2="90" y2="162" stroke="#475569" strokeWidth="4" />
              <circle cx="96" cy="56" r="10" fill="#cbd5e1" />
              <path d="M88 68 L108 68 L112 116 L90 116 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
              <path d="M92 114 L138 114 L136 128 L92 126 Z" fill={posture === 'leg-extension' ? quadColor : hamGluteColor} stroke="#64748b" strokeWidth="1.2" />
              {posture === 'leg-extension' ? (
                isEnd ? (
                  <>
                    <line x1="136" y1="120" x2="188" y2="118" stroke={quadColor} strokeWidth="8" strokeLinecap="round" />
                    <circle cx="186" cy="112" r="5" fill="#34d399" />
                    <path d="M160 144 Q182 138 186 124" fill="none" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
                  </>
                ) : (
                  <>
                    <line x1="136" y1="120" x2="134" y2="158" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
                    <circle cx="140" cy="152" r="5" fill="#38bdf8" />
                    <path d="M148 154 Q174 148 182 128" fill="none" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${phase})`} />
                  </>
                )
              ) : isEnd ? (
                <>
                  <line x1="136" y1="120" x2="122" y2="156" stroke={hamGluteColor} strokeWidth="8" strokeLinecap="round" />
                  <circle cx="118" cy="152" r="5" fill="#34d399" />
                  <path d="M174 134 Q158 152 134 156" fill="none" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
                </>
              ) : (
                <>
                  <line x1="136" y1="120" x2="186" y2="124" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
                  <circle cx="184" cy="130" r="5" fill="#38bdf8" />
                  <path d="M180 138 Q162 152 140 154" fill="none" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${phase})`} />
                </>
              )}
            </g>
          ) : posture === 'hinge-rdl' ? (
            <g>
              {isEnd ? (
                <>
                  {/* Standing Lockout */}
                  <circle cx="122" cy="40" r="10" fill="#cbd5e1" />
                  <path d="M112 52 L134 52 L132 100 L112 100 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
                  <path d="M112 100 L132 100 L134 124 L110 124 Z" fill={hamGluteColor} stroke="#64748b" strokeWidth="1.2" />
                  <line x1="120" y1="124" x2="120" y2="159" stroke="#cbd5e1" strokeWidth="7.5" strokeLinecap="round" />
                  <line x1="126" y1="62" x2="132" y2="108" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="134" cy="112" r="8" fill="#0f172a" stroke="#34d399" strokeWidth="2.5" />
                  <line x1="92" y1="104" x2="108" y2="104" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
                </>
              ) : (
                <>
                  {/* Deep Hip Hinge */}
                  <circle cx="152" cy="64" r="10" fill="#cbd5e1" />
                  <path d="M144 74 L98 94 L104 108 L150 86 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
                  <path d="M98 94 L120 112 L112 126 L92 108 Z" fill={hamGluteColor} stroke="#64748b" strokeWidth="1.2" />
                  <line x1="112" y1="120" x2="116" y2="159" stroke="#cbd5e1" strokeWidth="7.5" strokeLinecap="round" />
                  <line x1="138" y1="80" x2="136" y2="130" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="136" cy="134" r="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                  <line x1="110" y1="96" x2="78" y2="96" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
                </>
              )}
            </g>
          ) : (
            /* Squat / Split Squat / Calf Raise / Cardio Stride */
            <g>
              {posture === 'squat' || posture === 'split-squat' ? (
                <>
                  {/* Smith Rail hint */}
                  <line x1="114" y1="16" x2="114" y2="162" stroke="#475569" strokeWidth="2" strokeDasharray="4 2" />
                  {isEnd ? (
                    <>
                      <circle cx="118" cy="40" r="10" fill="#cbd5e1" />
                      <path d="M108 52 L128 52 L128 98 L108 98 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
                      <path d="M108 98 L128 98 L130 124 L108 124 Z" fill={quadColor} stroke="#64748b" strokeWidth="1.2" />
                      <line x1="118" y1="124" x2="122" y2="159" stroke="#cbd5e1" strokeWidth="7.5" strokeLinecap="round" />
                      <circle cx="114" cy="54" r="7" fill="#0f172a" stroke="#34d399" strokeWidth="2.2" />
                      <line x1="154" y1="102" x2="154" y2="52" stroke="#34d399" strokeWidth="2.4" markerEnd={`url(#arrow-${phase})`} />
                    </>
                  ) : (
                    <>
                      <circle cx="114" cy="70" r="10" fill="#cbd5e1" />
                      <path d="M106 82 L124 84 L112 122 L94 118 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
                      <path d="M96 118 L138 122 L134 134 L94 130 Z" fill={quadColor} stroke="#64748b" strokeWidth="1.2" />
                      <line x1="134" y1="128" x2="126" y2="159" stroke="#cbd5e1" strokeWidth="7.5" strokeLinecap="round" />
                      <circle cx="114" cy="84" r="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
                      <line x1="154" y1="62" x2="154" y2="108" stroke="#38bdf8" strokeWidth="2.2" markerEnd={`url(#arrow-${phase})`} />
                    </>
                  )}
                </>
              ) : (
                /* Calf Raise / Cardio */
                <>
                  <rect x="96" y="150" width="44" height="12" rx="2" fill="#334155" />
                  <circle cx="118" cy={isEnd ? 34 : 44} r="10" fill="#cbd5e1" />
                  <path
                    d={isEnd ? 'M108 46 L128 46 L128 92 L108 92 Z' : 'M108 56 L128 56 L128 102 L108 102 Z'}
                    fill="#1e293b"
                    stroke="#94a3b8"
                    strokeWidth="1.2"
                  />
                  <path
                    d={isEnd ? 'M108 92 L128 92 L128 116 L108 116 Z' : 'M108 102 L128 102 L128 126 L108 126 Z'}
                    fill="#0f172a"
                    stroke="#64748b"
                    strokeWidth="1.2"
                  />
                  <line x1="118" y1={isEnd ? 116 : 126} x2="118" y2={isEnd ? 148 : 154} stroke={calfColor} strokeWidth="8.5" strokeLinecap="round" />
                  <line
                    x1="154"
                    y1={isEnd ? 142 : 114}
                    x2="154"
                    y2={isEnd ? 108 : 144}
                    stroke={isEnd ? '#34d399' : '#38bdf8'}
                    strokeWidth="2.4"
                    markerEnd={`url(#arrow-${phase})`}
                  />
                </>
              )}
            </g>
          )}
        </g>
      )}

      {/* Subtle Biomechanics HUD Corner Legend */}
      <g fontFamily="system-ui, sans-serif" fontSize="8.5" fontWeight="700">
        <rect x="8" y="8" width="66" height="16" rx="4" fill="#0b0f14" opacity="0.82" />
        <circle cx="17" cy="16" r="3" fill={isEnd ? '#10b981' : '#38bdf8'} />
        <text x="24" y="19" fill="#e2e8f0">
          {isEnd ? 'PEAK' : 'START'}
        </text>
      </g>
    </svg>
  );
};
