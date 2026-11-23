import type { VisualMotif } from '../types/fitness';

interface TrainingVisualProps {
  motif: VisualMotif;
  label?: string;
  className?: string;
}

export function TrainingVisual({ motif, label, className = 'h-40 w-full' }: TrainingVisualProps) {
  return (
    <div
      className={`relative overflow-hidden bg-[#101216] border-b border-[#252932] select-none ${className}`}
      aria-label={label || `${motif} training diagram`}
      role="img"
    >
      <svg
        viewBox="0 0 640 360"
        className="w-full h-full object-cover"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`glow-${motif}`} cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#262B36" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#0A0B0D" stopOpacity="1" />
          </radialGradient>
          <pattern id={`grid-${motif}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" stroke="#1E222B" strokeWidth="0.8" />
          </pattern>
        </defs>

        <rect width="640" height="360" fill={`url(#glow-${motif})`} />
        <rect width="640" height="360" fill={`url(#grid-${motif})`} opacity="0.55" />

        {/* Architectural horizontal framing hairlines */}
        <line x1="36" y1="36" x2="604" y2="36" stroke="#2A2F3A" strokeWidth="1" />
        <line x1="36" y1="324" x2="604" y2="324" stroke="#2A2F3A" strokeWidth="1" />

        {motif === 'barbell' && (
          <g stroke="#E5E7EB" strokeLinecap="square">
            <line x1="110" y1="180" x2="530" y2="180" strokeWidth="4" stroke="#F4F5F7" />
            <rect x="148" y="114" width="22" height="132" fill="#181B21" stroke="#F4F5F7" strokeWidth="2.5" />
            <rect x="176" y="130" width="16" height="100" fill="#121418" stroke="#949BA6" strokeWidth="2" />
            <rect x="470" y="114" width="22" height="132" fill="#181B21" stroke="#F4F5F7" strokeWidth="2.5" />
            <rect x="448" y="130" width="16" height="100" fill="#121418" stroke="#949BA6" strokeWidth="2" />
            <line x1="250" y1="180" x2="390" y2="180" stroke="#949BA6" strokeWidth="6" strokeDasharray="3 3" />
          </g>
        )}

        {motif === 'upper' && (
          <g>
            {/* Pull-up bar & vertical pulling trajectory */}
            <line x1="120" y1="92" x2="520" y2="92" stroke="#F4F5F7" strokeWidth="4" />
            <line x1="160" y1="92" x2="160" y2="324" stroke="#2D3340" strokeWidth="2" />
            <line x1="480" y1="92" x2="480" y2="324" stroke="#2D3340" strokeWidth="2" />
            <path d="M235 92 L235 162 L320 202 L405 162 L405 92" stroke="#949BA6" strokeWidth="2.5" />
            <circle cx="320" cy="148" r="22" stroke="#F4F5F7" strokeWidth="2.5" fill="#121418" />
            <path d="M270 250 L370 250" stroke="#4B5362" strokeWidth="1.5" strokeDasharray="6 6" />
          </g>
        )}

        {motif === 'lower' && (
          <g>
            {/* Squat rack geometry & concentric force arcs */}
            <line x1="180" y1="76" x2="180" y2="300" stroke="#666E7A" strokeWidth="3" />
            <line x1="460" y1="76" x2="460" y2="300" stroke="#666E7A" strokeWidth="3" />
            <line x1="150" y1="300" x2="490" y2="300" stroke="#F4F5F7" strokeWidth="2.5" />
            <path d="M240 280 L320 140 L400 280" stroke="#F4F5F7" strokeWidth="3" fill="none" />
            <circle cx="320" cy="140" r="14" fill="#121418" stroke="#F4F5F7" strokeWidth="2.5" />
            <circle cx="320" cy="140" r="46" stroke="#949BA6" strokeWidth="1.2" strokeDasharray="4 6" />
          </g>
        )}

        {motif === 'core' && (
          <g>
            {/* Anti-rotation geometric axis & bracing planes */}
            <rect x="210" y="96" width="220" height="168" stroke="#4B5362" strokeWidth="1.5" fill="#121418" />
            <line x1="320" y1="68" x2="320" y2="292" stroke="#F4F5F7" strokeWidth="2" />
            <line x1="170" y1="180" x2="470" y2="180" stroke="#949BA6" strokeWidth="1.5" strokeDasharray="5 5" />
            <polygon points="320,120 380,180 320,240 260,180" stroke="#F4F5F7" strokeWidth="2.5" fill="#181B21" />
            <circle cx="320" cy="180" r="10" fill="#F4F5F7" />
          </g>
        )}

        {motif === 'mobility' && (
          <g>
            {/* Joint range-of-motion arcs */}
            <circle cx="320" cy="180" r="96" stroke="#2E3440" strokeWidth="2" />
            <circle cx="320" cy="180" r="64" stroke="#666E7A" strokeWidth="1.5" strokeDasharray="6 6" />
            <path d="M320 84 A96 96 0 0 1 416 180" stroke="#F4F5F7" strokeWidth="3.5" />
            <path d="M320 276 A96 96 0 0 1 224 180" stroke="#949BA6" strokeWidth="2.5" />
            <line x1="252" y1="248" x2="388" y2="112" stroke="#F4F5F7" strokeWidth="2" />
            <circle cx="320" cy="180" r="12" fill="#121418" stroke="#F4F5F7" strokeWidth="2.5" />
          </g>
        )}

        {motif === 'endurance' && (
          <g>
            {/* Aerobic Zone-2 cadence waveform */}
            <path
              d="M72 220 C130 220, 145 130, 200 130 C255 130, 270 220, 325 220 C380 220, 395 130, 450 130 C505 130, 520 220, 568 220"
              stroke="#F4F5F7"
              strokeWidth="3"
              fill="none"
            />
            <path
              d="M72 252 C140 252, 160 185, 225 185 C290 185, 310 252, 375 252 C440 252, 460 185, 568 185"
              stroke="#666E7A"
              strokeWidth="1.5"
              strokeDasharray="4 6"
              fill="none"
            />
            <line x1="72" y1="274" x2="568" y2="274" stroke="#2D3340" strokeWidth="1.5" />
          </g>
        )}

        {motif === 'recovery' && (
          <g>
            {/* Concentric calm breath rings */}
            <circle cx="320" cy="180" r="108" stroke="#252932" strokeWidth="1.5" />
            <circle cx="320" cy="180" r="78" stroke="#4B5362" strokeWidth="1.8" />
            <circle cx="320" cy="180" r="48" stroke="#949BA6" strokeWidth="2" />
            <circle cx="320" cy="180" r="18" stroke="#F4F5F7" strokeWidth="2.5" fill="#121418" />
          </g>
        )}

        {motif === 'fullbody' && (
          <g>
            {/* Balanced kinetic compound frame */}
            <rect x="136" y="88" width="368" height="184" stroke="#2E3440" strokeWidth="1.5" />
            <line x1="136" y1="180" x2="504" y2="180" stroke="#4B5362" strokeWidth="1.5" />
            <line x1="320" y1="88" x2="320" y2="272" stroke="#4B5362" strokeWidth="1.5" />
            <circle cx="228" cy="134" r="24" stroke="#F4F5F7" strokeWidth="2.5" fill="#121418" />
            <circle cx="412" cy="134" r="24" stroke="#949BA6" strokeWidth="2" fill="#121418" />
            <circle cx="228" cy="226" r="24" stroke="#949BA6" strokeWidth="2" fill="#121418" />
            <circle cx="412" cy="226" r="24" stroke="#F4F5F7" strokeWidth="2.5" fill="#121418" />
            <line x1="252" y1="134" x2="388" y2="226" stroke="#F4F5F7" strokeWidth="2" />
          </g>
        )}
      </svg>
    </div>
  );
}
