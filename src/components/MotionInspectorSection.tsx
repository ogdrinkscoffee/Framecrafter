import React, { useMemo } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import {
  DEFAULT_NODE_MOTION,
  ENTRANCE_ANIMATION_OPTIONS,
  type EntranceAnimationPresetId,
  HOVER_EFFECT_OPTIONS,
  type HoverEffectPresetId,
  type NodeMotionConfig,
  TRANSITION_EASING_OPTIONS,
  type TransitionEasingId,
  buildCubicBezierSvgPath,
} from '../utils/animationPresets';

interface MotionInspectorSectionProps {
  hasSelection: boolean;
  config: NodeMotionConfig;
  onChange: (nextConfig: NodeMotionConfig) => void;
  onPlayAnimation: () => void;
}

export const MotionInspectorSection: React.FC<MotionInspectorSectionProps> = ({
  hasSelection,
  config,
  onChange,
  onPlayAnimation,
}) => {
  const activeEasing = useMemo(
    () =>
      TRANSITION_EASING_OPTIONS.find((e) => e.id === config.easingId) ??
      TRANSITION_EASING_OPTIONS[0],
    [config.easingId]
  );

  const curvePath = useMemo(
    () => buildCubicBezierSvgPath(activeEasing.bezierPoints, 76, 38, 6),
    [activeEasing]
  );

  if (!hasSelection) {
    return (
      <div className="p-2.5 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-elevated)] text-[11px] text-[var(--studio-muted-soft)]">
        Select an element on the canvas to configure hover transitions and keyframe motion.
      </div>
    );
  }

  return (
    <div className="space-y-3" data-testid="motion-inspector-section">
      {/* Header Actions */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onPlayAnimation}
          className="h-7 px-2.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3 h-3" />
          <span>Play Animation</span>
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...DEFAULT_NODE_MOTION })}
          title="Reset motion settings"
          className="h-7 px-2 rounded-md border border-[var(--studio-border)] bg-[var(--studio-elevated)] hover:bg-[var(--studio-hover)] text-[11px] text-[var(--studio-muted)] hover:text-[var(--studio-text)] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Easing Curve & Timing */}
      <div className="p-2.5 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-elevated)] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <svg
            width="76"
            height="38"
            viewBox="0 0 76 38"
            className="rounded border border-[var(--studio-border)] bg-[var(--studio-bg)] shrink-0"
            aria-label={`Easing curve for ${activeEasing.label}`}
          >
            <line
              x1="6"
              y1="32"
              x2="70"
              y2="6"
              stroke="var(--studio-border-strong)"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
            <path
              d={curvePath}
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="flex-1 min-w-0 space-y-1">
            <label
              htmlFor="fc-motion-easing"
              className="block text-[10.5px] font-medium text-[var(--studio-muted)]"
            >
              Timing Curve
            </label>
            <select
              id="fc-motion-easing"
              value={config.easingId}
              onChange={(e) =>
                onChange({ ...config, easingId: e.target.value as TransitionEasingId })
              }
              className="w-full h-7 px-2 rounded bg-[var(--studio-input)] border border-[var(--studio-border)] text-[11.5px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
            >
              {TRANSITION_EASING_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="fc-motion-duration"
              className="block text-[10.5px] text-[var(--studio-muted)] mb-1"
            >
              Transition (ms)
            </label>
            <input
              id="fc-motion-duration"
              type="number"
              min={0}
              max={5000}
              step={20}
              value={config.transitionDurationMs}
              onChange={(e) =>
                onChange({
                  ...config,
                  transitionDurationMs: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full h-7 px-2 rounded bg-[var(--studio-input)] border border-[var(--studio-border)] text-[11.5px] font-mono-tabular text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label
              htmlFor="fc-motion-delay"
              className="block text-[10.5px] text-[var(--studio-muted)] mb-1"
            >
              Delay (ms)
            </label>
            <input
              id="fc-motion-delay"
              type="number"
              min={0}
              max={5000}
              step={25}
              value={config.transitionDelayMs}
              onChange={(e) =>
                onChange({
                  ...config,
                  transitionDelayMs: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full h-7 px-2 rounded bg-[var(--studio-input)] border border-[var(--studio-border)] text-[11.5px] font-mono-tabular text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Hover Micro-Interaction Presets */}
      <div className="space-y-1.5">
        <span className="block text-[10.5px] font-medium text-[var(--studio-muted)]">
          Hover Micro-Interaction
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {HOVER_EFFECT_OPTIONS.map((opt) => {
            const active = config.hoverEffect === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...config, hoverEffect: opt.id as HoverEffectPresetId })}
                title={opt.detail}
                className={`px-2 py-1.5 rounded-md border text-left text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                  active
                    ? 'bg-indigo-600/15 border-indigo-500/60 text-[var(--studio-text-strong)]'
                    : 'bg-[var(--studio-elevated)] border-[var(--studio-border)] text-[var(--studio-text)] hover:bg-[var(--studio-hover)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Entrance Keyframe Timeline */}
      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2">
          <label
            htmlFor="fc-motion-entrance"
            className="block text-[10.5px] font-medium text-[var(--studio-muted)] mb-1"
          >
            Entrance Keyframe
          </label>
          <select
            id="fc-motion-entrance"
            value={config.entranceAnimation}
            onChange={(e) =>
              onChange({
                ...config,
                entranceAnimation: e.target.value as EntranceAnimationPresetId,
              })
            }
            className="w-full h-7 px-2 rounded bg-[var(--studio-input)] border border-[var(--studio-border)] text-[11.5px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
          >
            {ENTRANCE_ANIMATION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="fc-motion-entrance-ms"
            className="block text-[10.5px] font-medium text-[var(--studio-muted)] mb-1"
          >
            Key (ms)
          </label>
          <input
            id="fc-motion-entrance-ms"
            type="number"
            min={100}
            max={6000}
            step={50}
            value={config.entranceDurationMs}
            onChange={(e) =>
              onChange({
                ...config,
                entranceDurationMs: Math.max(100, Number(e.target.value) || 550),
              })
            }
            className="w-full h-7 px-2 rounded bg-[var(--studio-input)] border border-[var(--studio-border)] text-[11.5px] font-mono-tabular text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>
    </div>
  );
};
