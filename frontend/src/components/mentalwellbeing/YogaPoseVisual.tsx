import type { YogaAsanaDefinition } from "@/types/mentalWellbeing";

interface YogaPoseVisualProps {
  poseKey: YogaAsanaDefinition["key"];
  className?: string;
}

/**
 * Editorial-minimal vector illustrations for yoga poses in WellHer's
 * blush-pink, dusty-lavender, warm-white, and muted-sage palette.
 */
export function YogaPoseVisual({
  poseKey,
  className = "w-full h-full",
}: YogaPoseVisualProps) {
  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      role="img"
      aria-label={`Yoga pose illustration for ${poseKey}`}
      className={className}
    >
      {/* Warm white backdrop + soft blush halo */}
      <rect width="320" height="240" fill="#FFF9FA" />
      <circle cx="160" cy="118" r="88" fill="#FCECF2" />

      {/* Minimal muted sage botanical leaves */}
      <g opacity="0.78">
        <path
          d="M50 162C54 138 66 122 86 114C78 134 66 150 50 162Z"
          fill="#8BA28E"
        />
        <path
          d="M42 138C50 124 62 115 76 112C68 124 56 133 42 138Z"
          fill="#A3B6A6"
        />
        <path
          d="M270 162C266 138 254 122 234 114C242 134 254 150 270 162Z"
          fill="#8BA28E"
        />
        <path
          d="M278 138C270 124 258 115 244 112C252 124 264 133 278 138Z"
          fill="#A3B6A6"
        />
      </g>

      {/* Pale blush yoga mat */}
      <rect
        x="48"
        y="194"
        width="224"
        height="10"
        rx="5"
        fill="#F2CFE0"
        stroke="#E4B8CD"
        strokeWidth="1.5"
      />

      {poseKey === "balasana" && (
        <g>
          {/* Kneeling folded legs */}
          <path
            d="M116 194H188C194 194 198 188 192 183L156 168C140 162 118 166 110 180C106 187 110 194 116 194Z"
            fill="#9876B2"
          />
          {/* Rounded folded torso in lavender */}
          <path
            d="M116 180C114 152 134 134 168 140C188 144 206 158 214 176L194 184C178 176 146 172 116 180Z"
            fill="#B190C9"
          />
          {/* Extended arms resting forward on mat */}
          <path
            d="M188 162L242 186C247 188 246 194 240 194H212L178 174Z"
            fill="#ECC4B3"
          />
          {/* Head resting peacefully on mat */}
          <circle cx="204" cy="181" r="14" fill="#ECC4B3" />
          <path
            d="M192 178C194 168 205 164 214 170C210 178 200 182 192 178Z"
            fill="#4A2F4B"
          />
        </g>
      )}

      {poseKey === "cat-cow" && (
        <g>
          {/* Back shins & knees on mat */}
          <path
            d="M94 194H132C136 194 138 188 134 184L124 148L106 154L114 184H94Z"
            fill="#9876B2"
          />
          {/* Gentle arched spine (Cow variation) */}
          <path
            d="M110 144C122 128 146 138 168 140C188 142 204 132 212 124L220 136C208 152 186 158 164 156C144 154 126 148 112 158Z"
            fill="#B190C9"
          />
          {/* Front supporting arms */}
          <path
            d="M196 134L204 194H214L208 132Z"
            fill="#ECC4B3"
          />
          {/* Head softly lifted forward */}
          <circle cx="222" cy="116" r="14" fill="#ECC4B3" />
          <path
            d="M210 112C212 100 226 98 234 106C228 114 218 116 210 112Z"
            fill="#4A2F4B"
          />
          <circle cx="206" cy="108" r="7" fill="#4A2F4B" />
        </g>
      )}

      {poseKey === "tadasana" && (
        <g>
          {/* Standing legs */}
          <path
            d="M144 132H158L156 194H146L144 132ZM162 132H176L174 194H164L162 132Z"
            fill="#9876B2"
          />
          {/* Upright torso */}
          <path
            d="M142 84C142 78 148 74 160 74C172 74 178 78 178 84L174 132H146L142 84Z"
            fill="#B190C9"
          />
          {/* Relaxed arms at sides */}
          <path
            d="M142 84L130 136C129 140 134 142 136 138L146 98Z"
            fill="#ECC4B3"
          />
          <path
            d="M178 84L190 136C191 140 186 142 184 138L174 98Z"
            fill="#ECC4B3"
          />
          {/* Head & serene face */}
          <circle cx="160" cy="54" r="16" fill="#ECC4B3" />
          <path
            d="M144 52C144 40 156 35 168 38C174 40 176 47 176 52C170 46 150 46 144 52Z"
            fill="#4A2F4B"
          />
          <circle cx="160" cy="36" r="7" fill="#4A2F4B" />
        </g>
      )}

      {poseKey === "viparita-karani" && (
        <g>
          {/* Subtle soft wall support line on right */}
          <rect x="224" y="42" width="10" height="162" rx="5" fill="#F2DCE8" />
          {/* Supine torso on mat */}
          <path
            d="M114 182C114 174 124 170 142 170H194C204 170 210 176 210 186V194H118C114 194 114 188 114 182Z"
            fill="#B190C9"
          />
          {/* Legs extended upward against the wall */}
          <path
            d="M192 176L196 58C196 52 204 52 206 58L212 182Z"
            fill="#9876B2"
          />
          <path
            d="M206 176L210 62C210 56 218 56 219 62L220 184Z"
            fill="#8867A2"
          />
          {/* Relaxed arm alongside torso */}
          <path
            d="M126 184H168C172 184 172 192 166 192H126Z"
            fill="#ECC4B3"
          />
          {/* Head resting on mat */}
          <circle cx="98" cy="182" r="13" fill="#ECC4B3" />
          <path
            d="M85 182C85 172 96 168 106 172C100 178 92 182 85 182Z"
            fill="#4A2F4B"
          />
        </g>
      )}

      {poseKey === "setu-bandhasana" && (
        <g>
          {/* Bent knees & feet grounded on mat */}
          <path
            d="M148 148C164 134 184 136 194 150L212 194H198L182 158L154 166Z"
            fill="#9876B2"
          />
          {/* Gently lifted bridge torso */}
          <path
            d="M106 186C116 164 138 148 164 148L174 166C150 168 130 178 118 194H106Z"
            fill="#B190C9"
          />
          {/* Grounded arm resting along mat */}
          <path
            d="M114 186H172C176 186 176 194 170 194H114Z"
            fill="#ECC4B3"
          />
          {/* Head & shoulders resting on mat */}
          <circle cx="96" cy="182" r="13" fill="#ECC4B3" />
          <path
            d="M83 182C83 172 94 168 104 172C98 178 90 182 83 182Z"
            fill="#4A2F4B"
          />
        </g>
      )}

      {poseKey === "savasana" && (
        <g>
          {/* Extended legs resting calmly on mat */}
          <path
            d="M168 180H248C254 180 256 188 250 192H168Z"
            fill="#9876B2"
          />
          {/* Relaxed supine torso */}
          <path
            d="M104 176C116 170 144 170 172 178V192H104Z"
            fill="#B190C9"
          />
          {/* Arm resting softly beside torso */}
          <path
            d="M118 184H162C166 184 166 192 160 192H118Z"
            fill="#ECC4B3"
          />
          {/* Head resting calmly */}
          <circle cx="88" cy="181" r="13" fill="#ECC4B3" />
          <path
            d="M75 181C75 171 86 167 96 171C90 177 82 181 75 181Z"
            fill="#4A2F4B"
          />
        </g>
      )}
    </svg>
  );
}
