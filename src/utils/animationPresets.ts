export type TransitionEasingId = 'ease-out' | 'ease-in-out' | 'linear' | 'spring' | 'snappy';

export type HoverEffectPresetId = 'none' | 'hover-lift' | 'hover-scale' | 'hover-glow';

export type EntranceAnimationPresetId =
  | 'none'
  | 'fade-in'
  | 'slide-up'
  | 'scale-pop'
  | 'pulse-soft';

export interface NodeMotionConfig {
  transitionDurationMs: number;
  transitionDelayMs: number;
  easingId: TransitionEasingId;
  hoverEffect: HoverEffectPresetId;
  entranceAnimation: EntranceAnimationPresetId;
  entranceDurationMs: number;
}

export const DEFAULT_NODE_MOTION: NodeMotionConfig = {
  transitionDurationMs: 220,
  transitionDelayMs: 0,
  easingId: 'ease-out',
  hoverEffect: 'none',
  entranceAnimation: 'none',
  entranceDurationMs: 550,
};

export interface TransitionEasingOption {
  id: TransitionEasingId;
  label: string;
  cssValue: string;
  bezierPoints: [number, number, number, number];
}

export const TRANSITION_EASING_OPTIONS: TransitionEasingOption[] = [
  { id: 'ease-out', label: 'Ease Out', cssValue: 'cubic-bezier(0.22, 1, 0.36, 1)', bezierPoints: [0.22, 1, 0.36, 1] },
  { id: 'ease-in-out', label: 'Smooth', cssValue: 'cubic-bezier(0.45, 0, 0.55, 1)', bezierPoints: [0.45, 0, 0.55, 1] },
  { id: 'spring', label: 'Springy', cssValue: 'cubic-bezier(0.34, 1.56, 0.64, 1)', bezierPoints: [0.34, 1.56, 0.64, 1] },
  { id: 'snappy', label: 'Snappy', cssValue: 'cubic-bezier(0.2, 0.85, 0.3, 1)', bezierPoints: [0.2, 0.85, 0.3, 1] },
  { id: 'linear', label: 'Linear', cssValue: 'linear', bezierPoints: [0, 0, 1, 1] },
];

export const HOVER_EFFECT_OPTIONS: Array<{ id: HoverEffectPresetId; label: string; detail: string }> = [
  { id: 'none', label: 'None', detail: 'No hover transform' },
  { id: 'hover-lift', label: 'Lift Up', detail: 'translateY(-4px) + soft shadow' },
  { id: 'hover-scale', label: 'Scale Pop', detail: 'scale(1.03)' },
  { id: 'hover-glow', label: 'Accent Glow', detail: 'Indigo outer ring glow' },
];

export const ENTRANCE_ANIMATION_OPTIONS: Array<{
  id: EntranceAnimationPresetId;
  label: string;
  keyframeName: string;
}> = [
  { id: 'none', label: 'None', keyframeName: '' },
  { id: 'fade-in', label: 'Fade In', keyframeName: 'fcFadeIn' },
  { id: 'slide-up', label: 'Slide Up', keyframeName: 'fcSlideUp' },
  { id: 'scale-pop', label: 'Scale Pop', keyframeName: 'fcScalePop' },
  { id: 'pulse-soft', label: 'Soft Pulse', keyframeName: 'fcPulseSoft' },
];

export const ANIMATIONS_START_MARKER = '/* === FRAMECRAFT ANIMATIONS START === */';
export const ANIMATIONS_END_MARKER = '/* === FRAMECRAFT ANIMATIONS END === */';

export function buildCubicBezierSvgPath(
  [x1, y1, x2, y2]: [number, number, number, number],
  width = 84,
  height = 42,
  pad = 6
): string {
  const w = width - pad * 2;
  const h = height - pad * 2;
  const x0 = pad;
  const y0 = height - pad;
  const cx1 = (x0 + x1 * w).toFixed(1);
  const cy1 = (y0 - y1 * h).toFixed(1);
  const cx2 = (x0 + x2 * w).toFixed(1);
  const cy2 = (y0 - y2 * h).toFixed(1);
  const ex = (x0 + w).toFixed(1);
  const ey = (y0 - h).toFixed(1);
  return `M ${x0} ${y0} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${ex} ${ey}`;
}

export function extractAnimationSection(css: string): string {
  const start = css.indexOf(ANIMATIONS_START_MARKER);
  const end = css.indexOf(ANIMATIONS_END_MARKER);
  if (start === -1 || end === -1 || end <= start) return '';
  return css.slice(start + ANIMATIONS_START_MARKER.length, end).trim();
}

const KEYFRAMES_LIBRARY = `@keyframes fcFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes fcSlideUp {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fcScalePop {
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes fcPulseSoft {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.025); }
}`;

interface ParsedMotionBlock {
  nodeId: string;
  config: NodeMotionConfig;
}

function parseMotionBlocks(sectionCss: string): ParsedMotionBlock[] {
  const nodeMetaRe = /\/\*\s*@fc-motion\s+node="([^"]+)"\s+config=(\{[^\n*]+\})\s*\*\//g;
  const out: ParsedMotionBlock[] = [];
  let match: RegExpExecArray | null;
  while ((match = nodeMetaRe.exec(sectionCss)) !== null) {
    try {
      const raw = JSON.parse(match[2]) as Partial<NodeMotionConfig>;
      out.push({
        nodeId: match[1],
        config: {
          transitionDurationMs:
            typeof raw.transitionDurationMs === 'number' ? raw.transitionDurationMs : 220,
          transitionDelayMs:
            typeof raw.transitionDelayMs === 'number' ? raw.transitionDelayMs : 0,
          easingId:
            TRANSITION_EASING_OPTIONS.some((e) => e.id === raw.easingId)
              ? (raw.easingId as TransitionEasingId)
              : 'ease-out',
          hoverEffect:
            HOVER_EFFECT_OPTIONS.some((h) => h.id === raw.hoverEffect)
              ? (raw.hoverEffect as HoverEffectPresetId)
              : 'none',
          entranceAnimation:
            ENTRANCE_ANIMATION_OPTIONS.some((a) => a.id === raw.entranceAnimation)
              ? (raw.entranceAnimation as EntranceAnimationPresetId)
              : 'none',
          entranceDurationMs:
            typeof raw.entranceDurationMs === 'number' ? raw.entranceDurationMs : 550,
        },
      });
    } catch {
      // Ignore malformed motion metadata block
    }
  }
  return out;
}

function isMotionConfigEmpty(cfg: NodeMotionConfig): boolean {
  return cfg.hoverEffect === 'none' && cfg.entranceAnimation === 'none';
}

function renderMotionBlockCss(nodeId: string, cfg: NodeMotionConfig): string {
  const selector = `[data-ve-node="${nodeId}"]`;
  const easing =
    TRANSITION_EASING_OPTIONS.find((e) => e.id === cfg.easingId)?.cssValue ??
    'cubic-bezier(0.22, 1, 0.36, 1)';
  const entrance = ENTRANCE_ANIMATION_OPTIONS.find((a) => a.id === cfg.entranceAnimation);
  const rules: string[] = [];

  rules.push(`/* @fc-motion node="${nodeId}" config=${JSON.stringify(cfg)} */`);

  const baseDecls = [
    `transition: transform ${cfg.transitionDurationMs}ms ${easing} ${cfg.transitionDelayMs}ms, box-shadow ${cfg.transitionDurationMs}ms ${easing} ${cfg.transitionDelayMs}ms, opacity ${cfg.transitionDurationMs}ms ${easing} ${cfg.transitionDelayMs}ms;`,
  ];
  if (entrance && entrance.keyframeName) {
    const iter = cfg.entranceAnimation === 'pulse-soft' ? ' infinite' : ' both';
    baseDecls.push(
      `animation: ${entrance.keyframeName} ${cfg.entranceDurationMs}ms ${easing} ${cfg.transitionDelayMs}ms${iter};`
    );
  }
  rules.push(`${selector} {\n  ${baseDecls.join('\n  ')}\n}`);

  if (cfg.hoverEffect === 'hover-lift') {
    rules.push(
      `${selector}:hover {\n  transform: translateY(-4px);\n  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.14);\n}`
    );
  } else if (cfg.hoverEffect === 'hover-scale') {
    rules.push(`${selector}:hover {\n  transform: scale(1.03);\n}`);
  } else if (cfg.hoverEffect === 'hover-glow') {
    rules.push(
      `${selector}:hover {\n  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.28), 0 10px 24px rgba(99, 102, 241, 0.25);\n}`
    );
  }

  return rules.join('\n');
}

export function parseNodeMotionConfig(css: string, nodeId: string | null): NodeMotionConfig {
  if (!css || !nodeId) return { ...DEFAULT_NODE_MOTION };
  const section = extractAnimationSection(css);
  if (!section) return { ...DEFAULT_NODE_MOTION };
  const blocks = parseMotionBlocks(section);
  const match = blocks.find((b) => b.nodeId === nodeId);
  return match ? { ...match.config } : { ...DEFAULT_NODE_MOTION };
}

export function upsertNodeMotionInCss(
  css: string,
  nodeId: string,
  config: NodeMotionConfig
): string {
  const startIdx = css.indexOf(ANIMATIONS_START_MARKER);
  const endIdx = css.indexOf(ANIMATIONS_END_MARKER);
  const baseCss =
    startIdx !== -1 && endIdx !== -1 && endIdx > startIdx
      ? (css.slice(0, startIdx).trimEnd() + '\n' + css.slice(endIdx + ANIMATIONS_END_MARKER.length).trimStart()).trim()
      : css.trim();

  const existingBlocks = parseMotionBlocks(extractAnimationSection(css)).filter(
    (b) => b.nodeId !== nodeId
  );

  if (!isMotionConfigEmpty(config)) {
    existingBlocks.push({ nodeId, config });
  }

  if (existingBlocks.length === 0) {
    return baseCss ? `${baseCss}\n` : '';
  }

  const needsKeyframes = existingBlocks.some((b) => b.config.entranceAnimation !== 'none');
  const renderedBlocks = existingBlocks.map((b) => renderMotionBlockCss(b.nodeId, b.config));
  const sectionBody = [
    ...(needsKeyframes ? [KEYFRAMES_LIBRARY] : []),
    ...renderedBlocks,
  ].join('\n\n');

  const fullSection = `${ANIMATIONS_START_MARKER}\n${sectionBody}\n${ANIMATIONS_END_MARKER}`;
  return baseCss ? `${baseCss}\n\n${fullSection}\n` : `${fullSection}\n`;
}
