import React, { useState } from 'react';
import { Clock, Play, RotateCcw, Sparkles } from 'lucide-react';

interface MotionTimelinePanelProps {
  onApplyKeyframeCss: (cssCode: string, label: string) => void;
}

export const MotionTimelinePanel: React.FC<MotionTimelinePanelProps> = ({
  onApplyKeyframeCss,
}) => {
  const [animationName, setAnimationName] = useState('fadeInScale');
  const [durationMs, setDurationMs] = useState(400);
  const [delayMs, setDelayMs] = useState(0);
  const [easing, setEasing] = useState('cubic-bezier(0.16, 1, 0.3, 1)');
  const [keyframes, Keyframes] = useState<string>(
    '0% { opacity: 0; transform: translateY(12px) scale(0.98); }\n100% { opacity: 1; transform: translateY(0) scale(1); }'
  );

  const handleGenerateAndApply = () => {
    const css = `
@keyframes ${animationName} {
${keyframes}
}
.ve-animated-${animationName} {
  animation: ${animationName} ${durationMs}ms ${easing} ${delayMs}ms both;
}
`.trim();
    onApplyKeyframeCss(css, `Add @keyframes ${animationName}`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--studio-surface)]" data-testid="motion-timeline-panel">
      <div className="px-4 py-3 border-b border-[var(--studio-border)] flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <h2 className="studio-section-header">Motion &amp; Keyframe Studio</h2>
          <p className="text-[12px] text-[var(--studio-muted)] truncate mt-0.5">
            Sculpt CSS animations &amp; transition curves
          </p>
        </div>
        <Clock className="w-4 h-4 text-indigo-500 shrink-0" strokeWidth={1.5} />
      </div>

      <div className="flex-1 overflow-y-auto builder-scroll p-4 space-y-4">
        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-[var(--studio-text)]">Animation Name</label>
          <input
            type="text"
            value={animationName}
            onChange={(e) => setAnimationName(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
            className="w-full h-8 px-2.5 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-[12px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--studio-text)]">Duration ({durationMs}ms)</label>
            <input
              type="range"
              min="100"
              max="2000"
              step="50"
              value={durationMs}
              onChange={(e) => setDurationMs(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--studio-text)]">Delay ({delayMs}ms)</label>
            <input
              type="range"
              min="0"
              max="1000"
              step="50"
              value={delayMs}
              onChange={(e) => setDelayMs(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-[var(--studio-text)]">Easing Curve</label>
          <select
            value={easing}
            onChange={(e) => setEasing(e.target.value)}
            className="w-full h-8 px-2 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-[12px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
          >
            <option value="cubic-bezier(0.16, 1, 0.3, 1)">Smooth Out (Quint)</option>
            <option value="cubic-bezier(0.4, 0, 0.2, 1)">Standard Ease</option>
            <option value="ease-in-out">Ease In-Out</option>
            <option value="spring(1 100 10)">Spring Bouncy</option>
            <option value="linear">Linear</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-[var(--studio-text)]">Keyframe Rules (CSS)</label>
          <textarea
            rows={5}
            value={keyframes}
            onChange={(e) => Keyframes(e.target.value)}
            className="w-full p-2.5 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-[12px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
          />
        </div>

        <button
          type="button"
          onClick={handleGenerateAndApply}
          className="w-full h-9 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[12.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer studio-pressable"
        >
          <Sparkles className="w-4 h-4" />
          Inject &amp; Apply Animation
        </button>
      </div>
    </div>
  );
};
