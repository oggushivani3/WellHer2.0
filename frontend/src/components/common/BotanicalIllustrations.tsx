/**
 * Cute layered pastel 3D-feel SVG illustrations matching the official
 * WellHer Botanical Bloom palette (#347D69, #56345F, #FCE7F3, #E9D5FF,
 * #D1FAE5, #A7F3D0, #FFD6C2, #F9A8D4, #FFF9F5).
 * Pure inline SVG — crisp at any DPI, zero extra bundle or network cost.
 */

interface IconProps {
  className?: string;
}

export function BotanicalBranchAccent({ className = "w-28 h-28" }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <path d="M18 106 C34 78 58 48 98 20" stroke="#347D69" strokeWidth="2.8" strokeLinecap="round" opacity="0.65" />
      <ellipse cx="48" cy="70" rx="16" ry="8" transform="rotate(-48 48 70)" fill="#A7F3D0" stroke="#347D69" strokeWidth="1.2" opacity="0.85" />
      <ellipse cx="64" cy="76" rx="15" ry="7.5" transform="rotate(20 64 76)" fill="#D1FAE5" stroke="#347D69" strokeWidth="1.2" opacity="0.85" />
      <ellipse cx="70" cy="45" rx="15" ry="7.5" transform="rotate(-55 70 45)" fill="#E9D5FF" stroke="#9B72CF" strokeWidth="1.1" opacity="0.88" />
      <circle cx="96" cy="22" r="9" fill="#FCE7F3" stroke="#F9A8D4" strokeWidth="1.2" />
      <circle cx="96" cy="22" r="4" fill="#F9A8D4" />
      <circle cx="38" cy="86" r="6" fill="#FFD6C2" opacity="0.9" />
    </svg>
  );
}

export function ClaySproutEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="potGrad" cx="35%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#FFE9DF" />
          <stop offset="100%" stopColor="#F5B293" />
        </radialGradient>
        <radialGradient id="leafGradA" cx="30%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#D1FAE5" />
          <stop offset="100%" stopColor="#347D69" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="16" ry="3.5" fill="#56345F" opacity="0.12" />
      <path d="M21 38 H43 L40 53 C39.6 54.8 38 56 36 56 H28 C26 56 24.4 54.8 24 53 Z" fill="url(#potGrad)" />
      <rect x="19" y="34" width="26" height="6" rx="3" fill="#FFD6C2" stroke="#E58D67" strokeWidth="1" />
      <path d="M32 34 V20" stroke="#347D69" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M32 25 C22 25 16 18 17 11 C25 11 31 16 32 25 Z" fill="url(#leafGradA)" />
      <path d="M32 22 C42 22 48 15 47 8 C39 8 33 13 32 22 Z" fill="url(#leafGradA)" />
      <circle cx="24" cy="16" r="2" fill="#FFFFFF" opacity="0.65" />
      <circle cx="40" cy="13" r="2" fill="#FFFFFF" opacity="0.65" />
    </svg>
  );
}

export function ClayDropletEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="dropGrad" cx="35%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#4A89D6" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="14" ry="3.2" fill="#4A89D6" opacity="0.18" />
      <path d="M32 10 C22 24 15 33 15 41 C15 50.4 22.6 56 32 56 C41.4 56 49 50.4 49 41 C49 33 42 24 32 10 Z" fill="url(#dropGrad)" />
      <ellipse cx="25" cy="34" rx="3.2" ry="6" transform="rotate(18 25 34)" fill="#FFFFFF" opacity="0.72" />
      <circle cx="28" cy="43" r="2" fill="#56345F" opacity="0.7" />
      <circle cx="36" cy="43" r="2" fill="#56345F" opacity="0.7" />
      <path d="M29 47 Q32 50 35 47" stroke="#56345F" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function ClaySpiceBowlEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="bowlGrad" cx="30%" cy="25%" r="85%">
          <stop offset="0%" stopColor="#FFE6D9" />
          <stop offset="100%" stopColor="#E58D67" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="55" rx="17" ry="3.2" fill="#56345F" opacity="0.12" />
      <path d="M12 31 H52 C51 45 43 54 32 54 C21 54 13 45 12 31 Z" fill="url(#bowlGrad)" />
      <ellipse cx="32" cy="31" rx="20" ry="6.5" fill="#D1FAE5" stroke="#347D69" strokeWidth="1.3" />
      <circle cx="25" cy="29" r="5" fill="#A7F3D0" />
      <circle cx="38" cy="28" r="5.5" fill="#F9A8D4" />
      <circle cx="32" cy="25" r="4.5" fill="#FFD6C2" />
      <path d="M26 17 Q24 12 27 9" stroke="#347D69" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M35 16 Q33 11 36 8" stroke="#347D69" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function ClayLotusEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="petalMain" cx="50%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#FCE7F3" />
          <stop offset="100%" stopColor="#F472B6" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="54" rx="18" ry="3.2" fill="#56345F" opacity="0.12" />
      <path d="M32 50 C17 48 9 38 10 27 C20 29 28 36 32 45 V50 Z" fill="#F9A8D4" />
      <path d="M32 50 C47 48 55 38 54 27 C44 29 36 36 32 45 V50 Z" fill="#F9A8D4" />
      <path d="M32 48 C22 44 18 31 20 18 C27 22 31 31 32 43 V48 Z" fill="#E9D5FF" />
      <path d="M32 48 C42 44 46 31 44 18 C37 22 33 31 32 43 V48 Z" fill="#E9D5FF" />
      <path d="M32 10 C39 19 41 33 32 46 C23 33 25 19 32 10 Z" fill="url(#petalMain)" />
      <ellipse cx="30" cy="24" rx="2" ry="5" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
}

export function ClayBotEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="botGrad" cx="30%" cy="20%" r="85%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D8B4FE" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="16" ry="3" fill="#56345F" opacity="0.12" />
      <path d="M32 14 V8" stroke="#6D46A3" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="7" r="3.5" fill="#F9A8D4" />
      <rect x="14" y="16" width="36" height="32" rx="14" fill="url(#botGrad)" stroke="#9B72CF" strokeWidth="1.2" />
      <rect x="20" y="24" width="24" height="15" rx="7.5" fill="#56345F" />
      <circle cx="27" cy="31.5" r="2.6" fill="#A7F3D0" />
      <circle cx="37" cy="31.5" r="2.6" fill="#A7F3D0" />
      <path d="M29 35.5 Q32 37.5 35 35.5" stroke="#FCE7F3" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="22" cy="21" r="2" fill="#FFFFFF" opacity="0.8" />
    </svg>
  );
}

export function ClayCameraEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="camBody" cx="30%" cy="25%" r="85%">
          <stop offset="0%" stopColor="#FFF0F7" />
          <stop offset="100%" stopColor="#F9A8D4" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="55" rx="18" ry="3" fill="#56345F" opacity="0.12" />
      <rect x="21" y="14" width="16" height="7" rx="3" fill="#E9D5FF" />
      <rect x="10" y="19" width="44" height="31" rx="10" fill="url(#camBody)" />
      <circle cx="32" cy="34.5" r="10.5" fill="#56345F" />
      <circle cx="32" cy="34.5" r="7" fill="#A7F3D0" />
      <circle cx="29.5" cy="32" r="2.3" fill="#FFFFFF" opacity="0.85" />
      <circle cx="46" cy="26" r="2.5" fill="#FFD6C2" />
    </svg>
  );
}

export function ClaySearchEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <ellipse cx="32" cy="56" rx="14" ry="3" fill="#56345F" opacity="0.1" />
      <rect x="37" y="38" width="16" height="7" rx="3.5" transform="rotate(45 37 38)" fill="#347D69" />
      <circle cx="28" cy="28" r="16" fill="#E8F3FE" stroke="#4A89D6" strokeWidth="4" />
      <path d="M20 24 C22 19 26 17 30 18" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <circle cx="28" cy="28" r="4" fill="#A7F3D0" />
    </svg>
  );
}

export function ClayWalletEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <ellipse cx="32" cy="55" rx="18" ry="3" fill="#56345F" opacity="0.12" />
      <rect x="10" y="18" width="44" height="32" rx="10" fill="#D1FAE5" stroke="#347D69" strokeWidth="2" />
      <rect x="14" y="13" width="28" height="10" rx="4" fill="#A7F3D0" />
      <rect x="36" y="29" width="20" height="11" rx="5.5" fill="#347D69" />
      <circle cx="42" cy="34.5" r="2.3" fill="#FFD6C2" />
    </svg>
  );
}

export function ClayHeartEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="heartGrad" cx="35%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#FFE6DC" />
          <stop offset="100%" stopColor="#E58D67" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="14" ry="3" fill="#56345F" opacity="0.12" />
      <path d="M32 52 C14 40 10 28 10 22 C10 14 16 10 22 10 C27 10 30 13 32 17 C34 13 37 10 42 10 C48 10 54 14 54 22 C54 28 50 40 32 52 Z" fill="url(#heartGrad)" />
      <ellipse cx="22" cy="21" rx="3.2" ry="5" transform="rotate(28 22 21)" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
}

export function ClaySwapEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <circle cx="32" cy="32" r="22" fill="#D1FAE5" />
      <path d="M20 26 H42 L36 20" stroke="#347D69" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 38 H22 L28 44" stroke="#56345F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ClayChartEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <rect x="10" y="12" width="44" height="40" rx="12" fill="#E9D5FF" />
      <rect x="19" y="34" width="7" height="11" rx="3.5" fill="#9B72CF" />
      <rect x="29" y="26" width="7" height="19" rx="3.5" fill="#347D69" />
      <rect x="39" y="20" width="7" height="25" rx="3.5" fill="#F9A8D4" />
      <circle cx="22.5" cy="29" r="2.2" fill="#56345F" />
    </svg>
  );
}

export function ClayRecycleEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <circle cx="32" cy="32" r="22" fill="#D1FAE5" stroke="#A7F3D0" strokeWidth="2" />
      <path d="M32 16 C22 18 16 28 20 39 C29 37 36 29 32 16 Z" fill="#347D69" />
      <path d="M32 16 C43 22 47 33 42 43 C34 40 31 30 32 16 Z" fill="#63B69C" />
      <path d="M32 48 V34" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

export function ClayBookEmblem({ className = "w-14 h-14" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <ellipse cx="32" cy="54" rx="18" ry="3" fill="#56345F" opacity="0.12" />
      <rect x="12" y="16" width="20" height="32" rx="5" fill="#E8F3FE" stroke="#4A89D6" strokeWidth="2" />
      <rect x="32" y="16" width="20" height="32" rx="5" fill="#FCE7F3" stroke="#F9A8D4" strokeWidth="2" />
      <line x1="17" y1="26" x2="27" y2="26" stroke="#4A89D6" strokeWidth="2" strokeLinecap="round" />
      <line x1="17" y1="33" x2="27" y2="33" stroke="#4A89D6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="42" cy="30" r="4" fill="#347D69" opacity="0.85" />
    </svg>
  );
}
