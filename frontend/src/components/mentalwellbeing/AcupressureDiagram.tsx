import type { AcupressurePointDefinition } from "@/types/mentalWellbeing";

interface AcupressureDiagramProps {
  pointKey: AcupressurePointDefinition["key"];
  className?: string;
}

/**
 * Clean, minimal vector educational diagrams for traditional acupressure zones.
 * Styled in WellHer's blush-pink, pale-lavender, sage, and warm-cream palette.
 */
export function AcupressureDiagram({
  pointKey,
  className = "w-full h-full",
}: AcupressureDiagramProps) {
  return (
    <svg
      viewBox="0 0 280 210"
      fill="none"
      role="img"
      aria-label={`Educational location diagram for ${pointKey}`}
      className={className}
    >
      {/* Soft warm-cream canvas & blush halo */}
      <rect width="280" height="210" fill="#FFF8FA" />
      <circle cx="140" cy="108" r="78" fill="#FCEBF2" />

      {/* Minimal sage botanical leaf accent */}
      <g opacity="0.72">
        <path
          d="M36 164C42 146 56 135 72 132C64 148 52 159 36 164Z"
          fill="#94AA97"
        />
        <path
          d="M244 48C238 66 224 77 208 80C216 64 228 53 244 48Z"
          fill="#94AA97"
        />
      </g>

      {pointKey === "yintang" && (
        <g>
          {/* Face upper contour */}
          <path
            d="M84 195V106C84 62 108 38 140 38C172 38 196 62 196 106V195"
            fill="#F6D7C8"
            stroke="#CDA292"
            strokeWidth="2"
          />
          {/* Soft hair arc */}
          <path
            d="M84 96C94 64 114 48 140 48C166 48 186 64 196 96C198 54 174 30 140 30C106 30 82 54 84 96Z"
            fill="#4B3249"
          />
          {/* Eyebrows */}
          <path
            d="M101 112C110 105 122 105 130 110"
            stroke="#4B3249"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M150 110C158 105 170 105 179 112"
            stroke="#4B3249"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Closed serene eyes */}
          <path
            d="M104 127C111 133 122 133 128 127"
            stroke="#5C3D52"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M152 127C158 133 169 133 176 127"
            stroke="#5C3D52"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Nose bridge hint */}
          <path
            d="M140 120V154C140 160 135 162 132 162"
            stroke="#CFA493"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Locator dot: Yintang between eyebrows */}
          <circle cx="140" cy="108" r="18" fill="#C973A3" opacity="0.2" />
          <circle cx="140" cy="108" r="10" fill="#B5649C" opacity="0.45" />
          <circle cx="140" cy="108" r="5" fill="#8B437F" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}

      {pointKey === "fengchi" && (
        <g>
          {/* Neck & shoulders back view */}
          <path
            d="M72 200C76 170 96 154 114 148V118H166V148C184 154 204 170 208 200Z"
            fill="#F6D7C8"
            stroke="#CDA292"
            strokeWidth="2"
          />
          {/* Hair bun & head back */}
          <ellipse cx="140" cy="84" rx="46" ry="44" fill="#4B3249" />
          <circle cx="140" cy="56" r="24" fill="#3D263C" />
          <path
            d="M114 120C124 128 156 128 166 120"
            stroke="#3D263C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Subtle spine line */}
          <path
            d="M140 128V194"
            stroke="#DFB6A5"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          {/* Bilateral locator dots: GB20 base of skull hollows */}
          <g>
            <circle cx="122" cy="130" r="14" fill="#C973A3" opacity="0.2" />
            <circle cx="122" cy="130" r="8" fill="#B5649C" opacity="0.45" />
            <circle cx="122" cy="130" r="4" fill="#8B437F" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
          <g>
            <circle cx="158" cy="130" r="14" fill="#C973A3" opacity="0.2" />
            <circle cx="158" cy="130" r="8" fill="#B5649C" opacity="0.45" />
            <circle cx="158" cy="130" r="4" fill="#8B437F" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
        </g>
      )}

      {pointKey === "hegu" && (
        <g>
          {/* Relaxed hand silhouette */}
          <path
            d="M112 198V148L84 124C76 117 79 104 89 104C96 104 102 108 112 118V66C112 58 124 58 124 66V102H128V50C128 42 141 42 141 50V100H145V54C145 46 158 46 158 54V104H162V66C162 58 174 58 174 66V134C174 156 164 176 160 198Z"
            fill="#F6D7C8"
            stroke="#CDA292"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Subtle metacarpal lines */}
          <path d="M126 118V162M143 116V162" stroke="#E0B6A6" strokeWidth="1.5" strokeLinecap="round" />
          {/* Locator dot: LI4 webbing between thumb & index */}
          <circle cx="109" cy="126" r="17" fill="#C973A3" opacity="0.22" />
          <circle cx="109" cy="126" r="10" fill="#B5649C" opacity="0.48" />
          <circle cx="109" cy="126" r="4.5" fill="#8B437F" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}

      {pointKey === "neiguan" && (
        <g>
          {/* Forearm & inner palm */}
          <path
            d="M68 184L126 112L152 64C157 56 168 62 163 70L148 96L176 58C181 50 192 58 186 66L164 102L192 70C198 63 207 72 200 80L174 114L202 88C209 82 216 92 208 99L168 140L122 198Z"
            fill="#F6D7C8"
            stroke="#CDA292"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Wrist crease line */}
          <path
            d="M126 116C138 124 152 134 166 140"
            stroke="#D3A595"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Locator dot: PC6 inner wrist 3 finger-widths below crease */}
          <circle cx="122" cy="149" r="17" fill="#C973A3" opacity="0.22" />
          <circle cx="122" cy="149" r="10" fill="#B5649C" opacity="0.48" />
          <circle cx="122" cy="149" r="4.5" fill="#8B437F" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}

      {pointKey === "quchi" && (
        <g>
          {/* Gently bent forearm & upper arm */}
          <path
            d="M72 42L126 118C136 132 152 134 168 126L218 96L230 122L166 164C138 182 108 172 90 144L46 66Z"
            fill="#F6D7C8"
            stroke="#CDA292"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Elbow crease */}
          <path
            d="M116 122C132 136 150 138 166 128"
            stroke="#CE9E8F"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Locator dot: LI11 outer elbow crease */}
          <circle cx="136" cy="134" r="17" fill="#C973A3" opacity="0.22" />
          <circle cx="136" cy="134" r="10" fill="#B5649C" opacity="0.48" />
          <circle cx="136" cy="134" r="4.5" fill="#8B437F" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}

      {pointKey === "taichong" && (
        <g>
          {/* Top of relaxed foot */}
          <path
            d="M112 198C106 162 100 128 102 92C102 72 110 52 124 52C134 52 138 66 138 78C142 64 150 58 156 62C162 66 160 78 158 84C164 74 172 72 176 78C180 84 176 92 174 96C180 88 188 90 189 98C190 106 184 114 182 118C188 114 194 118 192 126C188 148 182 174 176 198Z"
            fill="#F6D7C8"
            stroke="#CDA292"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Tendon lines */}
          <path d="M126 92L134 146M148 94L150 148" stroke="#DFB6A5" strokeWidth="1.5" strokeLinecap="round" />
          {/* Locator dot: LV3 between big toe and 2nd toe */}
          <circle cx="138" cy="108" r="17" fill="#C973A3" opacity="0.22" />
          <circle cx="138" cy="108" r="10" fill="#B5649C" opacity="0.48" />
          <circle cx="138" cy="108" r="4.5" fill="#8B437F" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
