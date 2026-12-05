// Procedural offscreen SVG->Canvas sprite cache so in-game Canvas Pokémon
// render the exact same full-body anime illustrations (head, torso, arms, feet,
// tails, wings, and cel-shaded anime eyes) as the character selection screen.

export interface CachedPokemonSprite {
  normal: HTMLCanvasElement;
  flash: HTMLCanvasElement;
}

const spriteCache = new Map<string, CachedPokemonSprite>();
const pendingLoads = new Set<string>();

function buildPokemonInnerSvg(pokemonId: string): string {
  const outline = '#111827';
  switch (pokemonId) {
    case 'pikachu':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M51 55 L61 48 L57 42 L69 32 L64 25 L73 14 L60 22 L63 29 L52 38 L55 44 L48 51 Z" fill="#FACC15" stroke="${outline}" stroke-width="2" />
        <path d="M49 53 L54 49 L51 47 Z" fill="#92400E" />
        <path d="M27 27 L15 7 L34 20 Z" fill="#FDE047" stroke="${outline}" stroke-width="2" />
        <path d="M19.5 14.5 L15 7 L23.5 13 Z" fill="#0F172A" />
        <path d="M53 27 L65 7 L46 20 Z" fill="#FDE047" stroke="${outline}" stroke-width="2" />
        <path d="M60.5 14.5 L65 7 L56.5 13 Z" fill="#0F172A" />
        <path d="M26 44 C23 58, 25 68, 40 68 C55 68, 57 58, 54 44 Z" fill="#FACC15" stroke="${outline}" stroke-width="2" />
        <ellipse cx="31" cy="68" rx="5.5" ry="3" fill="#FACC15" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="49" cy="68" rx="5.5" ry="3" fill="#FACC15" stroke="${outline}" stroke-width="1.8" />
        <path d="M26 49 Q21 53 25 57" fill="#FDE047" stroke="${outline}" stroke-width="1.8" />
        <path d="M54 49 Q59 53 55 57" fill="#FDE047" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="40" cy="34" rx="17" ry="15" fill="#FDE047" stroke="${outline}" stroke-width="2" />
        <path d="M28 24 Q37 20 47 23" stroke="#FEF9C3" stroke-width="2.5" opacity="0.7" />
        <circle cx="27" cy="39" r="4.2" fill="#EF4444" stroke="#B91C1C" stroke-width="0.8" />
        <circle cx="53" cy="39" r="4.2" fill="#EF4444" stroke="#B91C1C" stroke-width="0.8" />
        <circle cx="33" cy="32" r="3.4" fill="#0F172A" />
        <circle cx="47" cy="32" r="3.4" fill="#0F172A" />
        <circle cx="31.8" cy="30.6" r="1.3" fill="#FFFFFF" />
        <circle cx="45.8" cy="30.6" r="1.3" fill="#FFFFFF" />
        <polygon points="40,35.5 38.7,34 41.3,34" fill="#0F172A" />
        <path d="M35 38 Q37.5 41 40 38.5 Q42.5 41 45 38" stroke="${outline}" stroke-width="1.6" fill="none" />
      </g>`;

    case 'bulbasaur':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M23 35 C20 17, 36 9, 44 10 C51 11, 61 20, 58 37 Z" fill="#10B981" stroke="${outline}" stroke-width="2" />
        <path d="M36 10 Q42 21 37 33 M44 10 Q48 22 50 35" stroke="#065F46" stroke-width="1.8" />
        <ellipse cx="42" cy="49" rx="19" ry="14" fill="#34D399" stroke="${outline}" stroke-width="2" />
        <rect x="24" y="55" width="7" height="12" rx="3" fill="#34D399" stroke="${outline}" stroke-width="1.8" />
        <rect x="49" y="55" width="7" height="12" rx="3" fill="#34D399" stroke="${outline}" stroke-width="1.8" />
        <path d="M47 45 L53 43 L54 49 Z" fill="#059669" />
        <circle cx="49" cy="54" r="2.5" fill="#059669" />
        <path d="M20 35 L16 24 L27 30 Z" fill="#34D399" stroke="${outline}" stroke-width="1.9" />
        <path d="M42 35 L46 24 L35 30 Z" fill="#34D399" stroke="${outline}" stroke-width="1.9" />
        <ellipse cx="31" cy="43" rx="15" ry="12.5" fill="#6EE7B7" stroke="${outline}" stroke-width="2" />
        <ellipse cx="25" cy="41" rx="3.4" ry="3.8" fill="#FFFFFF" stroke="${outline}" stroke-width="1.3" />
        <ellipse cx="37" cy="41" rx="3.4" ry="3.8" fill="#FFFFFF" stroke="${outline}" stroke-width="1.3" />
        <ellipse cx="25.4" cy="41.2" rx="2.1" ry="2.8" fill="#DC2626" />
        <ellipse cx="36.6" cy="41.2" rx="2.1" ry="2.8" fill="#DC2626" />
        <circle cx="24.5" cy="40" r="1" fill="#FFFFFF" />
        <circle cx="35.8" cy="40" r="1" fill="#FFFFFF" />
        <path d="M24 48 Q31 52 38 48" stroke="${outline}" stroke-width="1.8" />
      </g>`;

    case 'charmander':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M48 56 Q64 56 64 38" stroke="#FB923C" stroke-width="6" fill="none" />
        <path d="M64 41 C58 34, 61 23, 66 19 C70 25, 73 34, 64 41 Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.4" />
        <path d="M64 39 C61 34, 63 27, 66 25 C68 29, 69 34, 64 39 Z" fill="#FDE047" />
        <ellipse cx="39" cy="51" rx="14" ry="15" fill="#FB923C" stroke="${outline}" stroke-width="2" />
        <ellipse cx="38" cy="53" rx="8.5" ry="11" fill="#FEF08A" />
        <ellipse cx="31" cy="66" rx="5.5" ry="3.2" fill="#FB923C" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="47" cy="66" rx="5.5" ry="3.2" fill="#FB923C" stroke="${outline}" stroke-width="1.8" />
        <path d="M26 47 L18 52 L24 55" fill="#FB923C" stroke="${outline}" stroke-width="1.8" />
        <path d="M52 47 L58 51 L52 55" fill="#FB923C" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="38" cy="30" rx="14.5" ry="13.5" fill="#FB923C" stroke="${outline}" stroke-width="2" />
        <ellipse cx="32" cy="29" rx="3" ry="3.8" fill="#0F172A" />
        <ellipse cx="44" cy="29" rx="3" ry="3.8" fill="#0F172A" />
        <ellipse cx="32" cy="30" rx="2" ry="2.2" fill="#0EA5E9" />
        <ellipse cx="44" cy="30" rx="2" ry="2.2" fill="#0EA5E9" />
        <circle cx="31" cy="27.8" r="1.2" fill="#FFFFFF" />
        <circle cx="43" cy="27.8" r="1.2" fill="#FFFFFF" />
        <path d="M33 36 Q38 39.5 43 36" stroke="${outline}" stroke-width="1.8" />
      </g>`;

    case 'squirtle':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M51 56 C66 58, 70 40, 58 37 C52 36, 51 44, 56 45" fill="#38BDF8" stroke="${outline}" stroke-width="2" />
        <ellipse cx="43" cy="50" rx="16" ry="16" fill="#92400E" stroke="${outline}" stroke-width="2" />
        <ellipse cx="37" cy="51" rx="11.5" ry="13" fill="#FEF3C7" stroke="${outline}" stroke-width="1.8" />
        <path d="M26 46 L18 51 L24 55" fill="#38BDF8" stroke="${outline}" stroke-width="1.8" />
        <path d="M49 46 L56 51 L50 55" fill="#38BDF8" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="30" cy="66" rx="5.5" ry="3.2" fill="#38BDF8" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="45" cy="66" rx="5.5" ry="3.2" fill="#38BDF8" stroke="${outline}" stroke-width="1.8" />
        <circle cx="36" cy="29" r="14" fill="#38BDF8" stroke="${outline}" stroke-width="2" />
        <ellipse cx="30" cy="28" rx="3" ry="3.8" fill="#7F1D1D" stroke="${outline}" stroke-width="1.2" />
        <ellipse cx="42" cy="28" rx="3" ry="3.8" fill="#7F1D1D" stroke="${outline}" stroke-width="1.2" />
        <circle cx="29" cy="26.8" r="1.3" fill="#FFFFFF" />
        <circle cx="41" cy="26.8" r="1.3" fill="#FFFFFF" />
        <path d="M30 35 Q36 39 42 35" stroke="${outline}" stroke-width="1.8" />
      </g>`;

    case 'eevee':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M50 56 C67 52, 72 31, 61 25 C55 29, 51 39, 48 48 Z" fill="#D97706" stroke="${outline}" stroke-width="2" />
        <path d="M61 25 C67 27, 68 35, 62 39 L57 35 Z" fill="#FEF3C7" />
        <path d="M27 25 L13 6 L34 18 Z" fill="#D97706" stroke="${outline}" stroke-width="2" />
        <path d="M20 12 L29 19 L25 22 Z" fill="#451A03" />
        <path d="M51 25 L65 6 L44 18 Z" fill="#D97706" stroke="${outline}" stroke-width="2" />
        <path d="M58 12 L49 19 L53 22 Z" fill="#451A03" />
        <ellipse cx="39" cy="54" rx="13" ry="12" fill="#D97706" stroke="${outline}" stroke-width="2" />
        <ellipse cx="32" cy="65" rx="4.5" ry="3" fill="#D97706" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="46" cy="65" rx="4.5" ry="3" fill="#D97706" stroke="${outline}" stroke-width="1.8" />
        <path d="M22 44 Q28 54 39 50 Q50 54 56 44 Q49 38 39 40 Q29 38 22 44 Z" fill="#FEF3C7" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="39" cy="31" rx="14.5" ry="13" fill="#D97706" stroke="${outline}" stroke-width="2" />
        <ellipse cx="33" cy="30" rx="3.2" ry="4" fill="#291509" />
        <ellipse cx="45" cy="30" rx="3.2" ry="4" fill="#291509" />
        <circle cx="32" cy="28.3" r="1.4" fill="#FFFFFF" />
        <circle cx="44" cy="28.3" r="1.4" fill="#FFFFFF" />
        <circle cx="39" cy="33.5" r="1.3" fill="#1E293B" />
        <path d="M36 36.5 Q39 39 42 36.5" stroke="${outline}" stroke-width="1.5" />
      </g>`;

    case 'lucario':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M47 56 Q62 56 66 44" stroke="#2563EB" stroke-width="5" fill="none" />
        <path d="M28 29 L14 37 L24 36 Z" fill="#0F172A" stroke="${outline}" stroke-width="1.6" />
        <path d="M52 29 L66 37 L56 36 Z" fill="#0F172A" stroke="${outline}" stroke-width="1.6" />
        <path d="M30 22 L23 5 L37 17 Z" fill="#2563EB" stroke="${outline}" stroke-width="2" />
        <path d="M50 22 L57 5 L43 17 Z" fill="#2563EB" stroke="${outline}" stroke-width="2" />
        <path d="M30 57 L26 69 L34 69 L37 59 Z" fill="#0F172A" stroke="${outline}" stroke-width="1.8" />
        <path d="M50 57 L54 69 L46 69 L43 59 Z" fill="#0F172A" stroke="${outline}" stroke-width="1.8" />
        <path d="M30 40 L28 59 L52 59 L50 40 Z" fill="#1D4ED8" stroke="${outline}" stroke-width="2" />
        <path d="M33 41 L32 54 L48 54 L47 41 Z" fill="#FEF3C7" stroke="${outline}" stroke-width="1.4" />
        <polygon points="40,42 36,51 44,51" fill="#E2E8F0" stroke="${outline}" stroke-width="1.5" />
        <path d="M30 42 L18 50 L22 55 L31 48" fill="#0F172A" stroke="${outline}" stroke-width="1.8" />
        <path d="M50 42 L62 50 L58 55 L49 48" fill="#0F172A" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="40" cy="28" rx="13" ry="12" fill="#2563EB" stroke="${outline}" stroke-width="2" />
        <path d="M27 25 L40 31 L53 25 L50 33 L40 36 L30 33 Z" fill="#0F172A" />
        <path d="M31 27 L37 29 L32 31 Z" fill="#EF4444" />
        <path d="M49 27 L43 29 L48 31 Z" fill="#EF4444" />
        <circle cx="33.5" cy="28.8" r="0.9" fill="#FFFFFF" />
        <circle cx="46.5" cy="28.8" r="0.9" fill="#FFFFFF" />
      </g>`;

    case 'gengar':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M21 29 L13 10 L30 20 L36 10 L40 19 L44 10 L50 20 L67 10 L59 29 Z" fill="#6D28D9" stroke="#1E1B4B" stroke-width="2" />
        <ellipse cx="26" cy="63" rx="6" ry="5" fill="#7C3AED" stroke="#1E1B4B" stroke-width="2" />
        <ellipse cx="54" cy="63" rx="6" ry="5" fill="#7C3AED" stroke="#1E1B4B" stroke-width="2" />
        <path d="M18 42 L11 50 L20 53" fill="#7C3AED" stroke="#1E1B4B" stroke-width="2" />
        <path d="M62 42 L69 50 L60 53" fill="#7C3AED" stroke="#1E1B4B" stroke-width="2" />
        <circle cx="40" cy="42" r="22" fill="#7C3AED" stroke="#1E1B4B" stroke-width="2.2" />
        <path d="M24 33 L36 39 L26 43 Z" fill="#F43F5E" stroke="#1E1B4B" stroke-width="1.2" />
        <path d="M56 33 L44 39 L54 43 Z" fill="#F43F5E" stroke="#1E1B4B" stroke-width="1.2" />
        <circle cx="30" cy="38.5" r="1.4" fill="#FFFFFF" />
        <circle cx="50" cy="38.5" r="1.4" fill="#FFFFFF" />
        <path d="M24 48 Q40 60 56 48 Q40 51 24 48 Z" fill="#F8FAFC" stroke="#1E1B4B" stroke-width="1.8" />
        <path d="M31 49.5 V53.5 M40 50.5 V55 M49 49.5 V53.5" stroke="#1E1B4B" stroke-width="1.4" />
      </g>`;

    case 'greninja':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M58 26 L63 14 L68 26 L77 31 L65 35 L60 45 L56 33 L47 29 Z" fill="#38BDF8" fill-opacity="0.85" stroke="#0284C7" stroke-width="1.4" />
        <path d="M25 27 L10 15 L31 20 Z" fill="#1D4ED8" stroke="${outline}" stroke-width="2" />
        <path d="M55 27 L70 15 L49 20 Z" fill="#1D4ED8" stroke="${outline}" stroke-width="2" />
        <path d="M40 18 L40 6 L46 19 Z" fill="#FDE047" stroke="${outline}" stroke-width="1.6" />
        <path d="M31 58 L22 68 L33 68 L36 60 Z" fill="#1E40AF" stroke="${outline}" stroke-width="1.8" />
        <path d="M49 58 L58 68 L47 68 L44 60 Z" fill="#1E40AF" stroke="${outline}" stroke-width="1.8" />
        <path d="M31 45 L19 52 L24 56 L32 50" fill="#1D4ED8" stroke="${outline}" stroke-width="1.8" />
        <path d="M49 45 L61 52 L56 56 L48 50" fill="#1D4ED8" stroke="${outline}" stroke-width="1.8" />
        <path d="M31 43 L29 60 L51 60 L49 43 Z" fill="#1E40AF" stroke="${outline}" stroke-width="2" />
        <ellipse cx="40" cy="52" rx="6" ry="8" fill="#FEF08A" />
        <ellipse cx="40" cy="30" rx="15" ry="13" fill="#1D4ED8" stroke="${outline}" stroke-width="2" />
        <path d="M21 37 Q40 48 59 37 L67 48 L56 50 Q40 54 22 45 Z" fill="#F43F5E" stroke="#881337" stroke-width="1.8" />
        <path d="M26 26 L36 29 L28 33 Z" fill="#F8FAFC" stroke="${outline}" stroke-width="1.2" />
        <path d="M54 26 L44 29 L52 33 Z" fill="#F8FAFC" stroke="${outline}" stroke-width="1.2" />
        <circle cx="31.5" cy="29.5" r="1.6" fill="#EF4444" />
        <circle cx="48.5" cy="29.5" r="1.6" fill="#EF4444" />
      </g>`;

    case 'gardevoir':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M33 38 L17 68 Q40 73 63 68 L47 38 Z" fill="#F8FAFC" stroke="${outline}" stroke-width="2" />
        <path d="M31 44 L23 68 L36 69 L40 46 Z" fill="#10B981" fill-opacity="0.85" />
        <path d="M33 41 L18 52" stroke="#10B981" stroke-width="4" />
        <path d="M47 41 L62 52" stroke="#10B981" stroke-width="4" />
        <path d="M22 35 C21 15, 59 15, 58 35 L62 47 L52 43 L40 39 L28 43 L18 47 Z" fill="#10B981" stroke="#064E3B" stroke-width="2" />
        <circle cx="40" cy="31" r="11" fill="#F8FAFC" stroke="#064E3B" stroke-width="1.8" />
        <polygon points="40,40 36,52 44,52" fill="#F43F5E" stroke="#881337" stroke-width="1.5" />
        <ellipse cx="35" cy="31" rx="2.4" ry="3" fill="#EC4899" />
        <ellipse cx="45" cy="31" rx="2.4" ry="3" fill="#EC4899" />
        <circle cx="34.3" cy="30" r="1" fill="#FFFFFF" />
        <circle cx="44.3" cy="30" r="1" fill="#FFFFFF" />
      </g>`;

    case 'blaziken':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 24 L21 5 L35 20 L40 9 L45 20 L59 5 Z" fill="#FACC15" stroke="#9A3412" stroke-width="1.8" />
        <path d="M32 58 L26 68 L35 68 L37 60 Z" fill="#DC2626" stroke="${outline}" stroke-width="1.8" />
        <path d="M48 58 L54 68 L45 68 L43 60 Z" fill="#DC2626" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="29" cy="68" rx="4" ry="2.2" fill="#FACC15" stroke="${outline}" stroke-width="1.4" />
        <ellipse cx="51" cy="68" rx="4" ry="2.2" fill="#FACC15" stroke="${outline}" stroke-width="1.4" />
        <path d="M21 35 L16 51 L29 47 L40 53 L51 47 L64 51 L59 35 Z" fill="#FEF3C7" stroke="#9A3412" stroke-width="1.8" />
        <path d="M31 46 L30 61 L50 61 L49 46 Z" fill="#DC2626" stroke="${outline}" stroke-width="2" />
        <path d="M24 48 L14 55 L19 60" stroke="#F97316" stroke-width="4.5" />
        <path d="M56 48 L66 55 L61 60" stroke="#F97316" stroke-width="4.5" />
        <ellipse cx="40" cy="31" rx="13" ry="12" fill="#DC2626" stroke="#7F1D1D" stroke-width="2" />
        <polygon points="40,32 35.5,39 44.5,39" fill="#FACC15" stroke="#9A3412" stroke-width="1.2" />
        <path d="M29 27 L37 30 L30 32 Z" fill="#38BDF8" />
        <path d="M51 27 L43 30 L50 32 Z" fill="#38BDF8" />
        <circle cx="32.5" cy="29.5" r="0.9" fill="#FFFFFF" />
        <circle cx="47.5" cy="29.5" r="0.9" fill="#FFFFFF" />
      </g>`;

    case 'charizard':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M27 36 L5 13 L12 43 L28 45 Z" fill="#0F766E" stroke="${outline}" stroke-width="2" />
        <path d="M53 36 L75 13 L68 43 L52 45 Z" fill="#0F766E" stroke="${outline}" stroke-width="2" />
        <path d="M5 13 L25 32 M75 13 L55 32" stroke="#EA580C" stroke-width="2.8" />
        <path d="M54 58 Q68 57 69 44" stroke="#EA580C" stroke-width="5" fill="none" />
        <path d="M69 47 C64 40, 67 30, 72 28 C75 34, 76 42, 69 47 Z" fill="#EF4444" />
        <circle cx="70.5" cy="39" r="3" fill="#FDE047" />
        <path d="M31 20 L23 7 L36 17 Z" fill="#EA580C" stroke="${outline}" stroke-width="1.8" />
        <path d="M49 20 L57 7 L44 17 Z" fill="#EA580C" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="30" cy="66" rx="6" ry="3.4" fill="#EA580C" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="50" cy="66" rx="6" ry="3.4" fill="#EA580C" stroke="${outline}" stroke-width="1.8" />
        <path d="M26 47 L17 53 L23 57" fill="#EA580C" stroke="${outline}" stroke-width="1.8" />
        <path d="M54 47 L63 53 L57 57" fill="#EA580C" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="40" cy="51" rx="15" ry="15" fill="#EA580C" stroke="${outline}" stroke-width="2" />
        <ellipse cx="40" cy="54" rx="9" ry="11" fill="#FEF08A" />
        <ellipse cx="40" cy="30" rx="14" ry="13" fill="#EA580C" stroke="${outline}" stroke-width="2" />
        <path d="M31 35 Q40 40 49 35" stroke="${outline}" stroke-width="1.8" />
        <path d="M29 26 L37 29 L30 31 Z" fill="#38BDF8" />
        <path d="M51 26 L43 29 L50 31 Z" fill="#38BDF8" />
        <circle cx="32" cy="28.5" r="1" fill="#FFFFFF" />
        <circle cx="48" cy="28.5" r="1" fill="#FFFFFF" />
      </g>`;

    case 'dragonite':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M25 38 L8 22 L13 46 Z" fill="#0D9488" stroke="${outline}" stroke-width="2" />
        <path d="M55 38 L72 22 L67 46 Z" fill="#0D9488" stroke="${outline}" stroke-width="2" />
        <path d="M34 18 Q28 7 22 10" stroke="#F59E0B" stroke-width="3" fill="none" />
        <path d="M46 18 Q52 7 58 10" stroke="#F59E0B" stroke-width="3" fill="none" />
        <polygon points="40,11 37.5,19 42.5,19" fill="#FEF3C7" stroke="${outline}" stroke-width="1.2" />
        <ellipse cx="30" cy="66" rx="6" ry="3.4" fill="#F59E0B" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="50" cy="66" rx="6" ry="3.4" fill="#F59E0B" stroke="${outline}" stroke-width="1.8" />
        <path d="M24 47 L17 53 L24 56" fill="#F59E0B" stroke="${outline}" stroke-width="1.8" />
        <path d="M56 47 L63 53 L56 56" fill="#F59E0B" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="40" cy="50" rx="17" ry="15.5" fill="#F59E0B" stroke="${outline}" stroke-width="2" />
        <ellipse cx="40" cy="53" rx="11" ry="11" fill="#FEF3C7" />
        <ellipse cx="40" cy="29" rx="14" ry="12.5" fill="#F59E0B" stroke="${outline}" stroke-width="2" />
        <ellipse cx="34" cy="28" rx="2.6" ry="3.4" fill="#0F172A" />
        <ellipse cx="46" cy="28" rx="2.6" ry="3.4" fill="#0F172A" />
        <circle cx="33" cy="26.8" r="1.2" fill="#FFFFFF" />
        <circle cx="45" cy="26.8" r="1.2" fill="#FFFFFF" />
        <path d="M34 34 Q40 38 46 34" stroke="${outline}" stroke-width="1.7" />
      </g>`;

    case 'tyranitar':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M25 22 L19 7 L32 16 L40 6 L48 16 L61 7 L55 22 Z" fill="#65A30D" stroke="${outline}" stroke-width="2" />
        <ellipse cx="28" cy="67" rx="7" ry="3.6" fill="#4D7C0F" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="52" cy="67" rx="7" ry="3.6" fill="#4D7C0F" stroke="${outline}" stroke-width="1.8" />
        <path d="M22 45 L12 52 L19 57" fill="#4D7C0F" stroke="${outline}" stroke-width="1.8" />
        <path d="M58 45 L68 52 L61 57" fill="#4D7C0F" stroke="${outline}" stroke-width="1.8" />
        <path d="M22 41 L20 65 L60 65 L58 41 Z" fill="#4D7C0F" stroke="${outline}" stroke-width="2.2" />
        <polygon points="40,42 29,54 40,64 51,54" fill="#1E293B" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="40" cy="30" rx="16" ry="13" fill="#65A30D" stroke="${outline}" stroke-width="2" />
        <path d="M27 33 L35 37 L45 37 L53 33" stroke="${outline}" stroke-width="2" />
        <path d="M27 26 L36 29 L29 31 Z" fill="#EF4444" />
        <path d="M53 26 L44 29 L51 31 Z" fill="#EF4444" />
        <circle cx="31" cy="28.5" r="0.9" fill="#FFFFFF" />
        <circle cx="49" cy="28.5" r="0.9" fill="#FFFFFF" />
      </g>`;

    case 'metagross':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M21 34 L8 22 L14 38 Z" fill="#60A5FA" stroke="${outline}" stroke-width="2" />
        <path d="M59 34 L72 22 L66 38 Z" fill="#60A5FA" stroke="${outline}" stroke-width="2" />
        <path d="M21 48 L8 64 L19 56 Z" fill="#60A5FA" stroke="${outline}" stroke-width="2" />
        <path d="M59 48 L72 64 L61 56 Z" fill="#60A5FA" stroke="${outline}" stroke-width="2" />
        <ellipse cx="40" cy="42" rx="22" ry="19" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2.4" />
        <path d="M24 27 L56 57 M56 27 L24 57" stroke="#E2E8F0" stroke-width="6" />
        <circle cx="29" cy="41" r="3.4" fill="#EF4444" stroke="${outline}" stroke-width="1.2" />
        <circle cx="51" cy="41" r="3.4" fill="#EF4444" stroke="${outline}" stroke-width="1.2" />
        <circle cx="28" cy="40" r="1" fill="#FFFFFF" />
        <circle cx="50" cy="40" r="1" fill="#FFFFFF" />
      </g>`;

    case 'garchomp':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M24 44 L8 36 L18 52 Z" fill="#1E40AF" stroke="${outline}" stroke-width="2" />
        <path d="M56 44 L72 36 L62 52 Z" fill="#1E40AF" stroke="${outline}" stroke-width="2" />
        <path d="M26 24 L8 17 L16 32 Z" fill="#1D4ED8" stroke="${outline}" stroke-width="2" />
        <path d="M54 24 L72 17 L64 32 Z" fill="#1D4ED8" stroke="${outline}" stroke-width="2" />
        <path d="M40 19 L40 6 L47 20 Z" fill="#1D4ED8" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="30" cy="67" rx="6" ry="3.2" fill="#1E40AF" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="50" cy="67" rx="6" ry="3.2" fill="#1E40AF" stroke="${outline}" stroke-width="1.8" />
        <path d="M27 40 L25 64 L55 64 L53 40 Z" fill="#1D4ED8" stroke="${outline}" stroke-width="2" />
        <path d="M31 43 L40 62 L49 43 Z" fill="#DC2626" />
        <polygon points="40,46 37,51 43,51" fill="#FACC15" />
        <ellipse cx="40" cy="29" rx="14" ry="12" fill="#1D4ED8" stroke="${outline}" stroke-width="2" />
        <path d="M29 33 Q40 38 51 33" stroke="#F8FAFC" stroke-width="2" />
        <path d="M30 25 L37 28 L31 30 Z" fill="#FACC15" />
        <path d="M50 25 L43 28 L49 30 Z" fill="#FACC15" />
      </g>`;

    case 'zapdos':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M31 41 L5 18 L17 31 L6 40 L20 45 L11 52 L29 49 Z" fill="#FDE047" stroke="${outline}" stroke-width="2" />
        <path d="M49 41 L75 18 L63 31 L74 40 L60 45 L69 52 L51 49 Z" fill="#FDE047" stroke="${outline}" stroke-width="2" />
        <path d="M33 56 L29 66 L36 66 M47 56 L51 66 L44 66" stroke="#EA580C" stroke-width="3" />
        <path d="M28 24 L25 9 L35 19 L40 7 L45 19 L55 9 L52 24 Z" fill="#FACC15" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="40" cy="43" rx="14" ry="15" fill="#FDE047" stroke="${outline}" stroke-width="2" />
        <polygon points="40,39 34,50 46,50" fill="#EA580C" stroke="${outline}" stroke-width="1.4" />
        <path d="M30 33 L37 36 L31 38 Z" fill="#0F172A" />
        <path d="M50 33 L43 36 L49 38 Z" fill="#0F172A" />
        <circle cx="33" cy="35.5" r="1" fill="#FFFFFF" />
        <circle cx="47" cy="35.5" r="1" fill="#FFFFFF" />
      </g>`;

    case 'darkrai':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M24 44 L14 68 L28 60 L35 70 L40 61 L46 70 L52 60 L66 68 L56 44 Z" fill="#1E293B" stroke="${outline}" stroke-width="2" />
        <path d="M25 46 L14 50 L18 55" stroke="#0F172A" stroke-width="3.5" />
        <path d="M55 46 L66 50 L62 55" stroke="#0F172A" stroke-width="3.5" />
        <path d="M23 43 L30 35 L40 44 L50 35 L57 43 L49 52 L40 47 L31 52 Z" fill="#DC2626" stroke="#450A0A" stroke-width="1.6" />
        <circle cx="40" cy="30" r="14" fill="#0F172A" stroke="${outline}" stroke-width="2" />
        <path d="M24 27 C20 12, 42 5, 58 14 C55 21, 46 25, 36 27 L31 35 Z" fill="#F8FAFC" stroke="${outline}" stroke-width="1.8" />
        <ellipse cx="45" cy="31" rx="3.4" ry="3.8" fill="#38BDF8" />
        <circle cx="45" cy="31" r="1.4" fill="#FFFFFF" />
      </g>`;

    case 'mewtwo':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <circle cx="40" cy="38" r="28" stroke="#A855F7" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.7" />
        <path d="M44 58 Q65 62 67 42 Q68 32 61 30" stroke="#9333EA" stroke-width="5.5" fill="none" />
        <ellipse cx="30" cy="67" rx="5.5" ry="2.8" fill="#F3E8FF" stroke="#6B21A8" stroke-width="1.8" />
        <ellipse cx="50" cy="67" rx="5.5" ry="2.8" fill="#F3E8FF" stroke="#6B21A8" stroke-width="1.8" />
        <path d="M32 42 L20 49 L23 53" stroke="#E9D5FF" stroke-width="3.5" />
        <path d="M48 42 L60 49 L57 53" stroke="#E9D5FF" stroke-width="3.5" />
        <path d="M32 39 L30 65 L38 66 L42 66 L50 65 L48 39 Z" fill="#F3E8FF" stroke="#6B21A8" stroke-width="2" />
        <ellipse cx="40" cy="54" rx="7" ry="10" fill="#9333EA" />
        <path d="M30 22 L24 9 L36 18 Z" fill="#E9D5FF" stroke="#6B21A8" stroke-width="1.8" />
        <path d="M50 22 L56 9 L44 18 Z" fill="#E9D5FF" stroke="#6B21A8" stroke-width="1.8" />
        <ellipse cx="40" cy="28" rx="12" ry="11" fill="#F3E8FF" stroke="#6B21A8" stroke-width="2" />
        <path d="M30 26 L38 29 L31 31 Z" fill="#9333EA" />
        <path d="M50 26 L42 29 L49 31 Z" fill="#9333EA" />
        <circle cx="33" cy="28.5" r="0.9" fill="#FFFFFF" />
        <circle cx="47" cy="28.5" r="0.9" fill="#FFFFFF" />
      </g>`;

    case 'rayquaza':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M18 59 C20 45, 58 45, 62 60" stroke="#059669" stroke-width="11" fill="none" />
        <path d="M18 59 C20 45, 58 45, 62 60" stroke="#064E3B" stroke-width="2" fill="none" />
        <path d="M27 49 L19 56 M53 49 L61 56" stroke="#10B981" stroke-width="3.5" />
        <circle cx="29" cy="51" r="2.5" stroke="#FACC15" stroke-width="1.6" />
        <circle cx="51" cy="51" r="2.5" stroke="#FACC15" stroke-width="1.6" />
        <path d="M27 25 L10 12 L31 19 Z" fill="#10B981" stroke="#064E3B" stroke-width="1.8" />
        <path d="M53 25 L70 12 L49 19 Z" fill="#10B981" stroke="#064E3B" stroke-width="1.8" />
        <path d="M25 36 L12 45 L29 41 Z" fill="#10B981" stroke="#064E3B" stroke-width="1.6" />
        <path d="M55 36 L68 45 L51 41 Z" fill="#10B981" stroke="#064E3B" stroke-width="1.6" />
        <ellipse cx="40" cy="31" rx="15" ry="13.5" fill="#10B981" stroke="#064E3B" stroke-width="2.2" />
        <circle cx="40" cy="22" r="3.2" stroke="#FACC15" stroke-width="2" />
        <path d="M28 29 L37 32 L30 34 Z" fill="#FACC15" />
        <path d="M52 29 L43 32 L50 34 Z" fill="#FACC15" />
        <path d="M29 38 Q40 43 51 38" stroke="#F43F5E" stroke-width="3" />
      </g>`;

    // === 10 EVIL STAGE BOSSES ===
    case 'boss_scolipede':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M16 58 Q40 44 64 58" stroke="#581C87" stroke-width="14" fill="none" />
        <ellipse cx="40" cy="44" rx="22" ry="16" fill="#9333EA" stroke="#1E1B4B" stroke-width="2.4" />
        <path d="M22 40 L58 40 M24 49 L56 49" stroke="#1E1B4B" stroke-width="4" />
        <circle cx="29" cy="44" r="3" fill="#E11D48" />
        <circle cx="51" cy="44" r="3" fill="#E11D48" />
        <path d="M26 24 L14 8 L33 19 Z" fill="#1E1B4B" stroke="#E11D48" stroke-width="1.8" />
        <path d="M54 24 L66 8 L47 19 Z" fill="#1E1B4B" stroke="#E11D48" stroke-width="1.8" />
        <path d="M20 56 L14 66 M30 58 L28 68 M50 58 L52 68 M60 56 L66 66" stroke="#1E1B4B" stroke-width="4" />
        <ellipse cx="40" cy="27" rx="14" ry="12" fill="#BE123C" stroke="#1E1B4B" stroke-width="2.2" />
        <path d="M29 24 L36 27 L31 29 Z" fill="#FDE047" />
        <path d="M51 24 L44 27 L49 29 Z" fill="#FDE047" />
      </g>`;

    case 'boss_sharpedo':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 6 L31 24 L49 24 Z" fill="#1E3A8A" stroke="#090D16" stroke-width="2.2" />
        <path d="M14 42 L4 29 L24 34 Z" fill="#1E3A8A" stroke="#090D16" stroke-width="2" />
        <path d="M66 42 L76 29 L56 34 Z" fill="#1E3A8A" stroke="#090D16" stroke-width="2" />
        <ellipse cx="40" cy="42" rx="22" ry="20" fill="#1D4ED8" stroke="#090D16" stroke-width="2.4" />
        <path d="M22 48 Q40 64 58 48 L54 58 Q40 66 26 58 Z" fill="#F8FAFC" />
        <path d="M27 50 L31 56 L35 50 L40 56 L45 50 L49 56 L53 50" stroke="#090D16" stroke-width="1.6" fill="#FFFFFF" />
        <path d="M35 28 L40 22 L45 28 L40 34 Z" fill="#FACC15" />
        <path d="M25 36 L34 39 L28 42 Z" fill="#EF4444" />
        <path d="M55 36 L46 39 L52 42 Z" fill="#EF4444" />
      </g>`;

    case 'boss_dusknoir':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 8 L35 19 L45 19 Z" fill="#FACC15" stroke="#0F172A" stroke-width="1.8" />
        <path d="M16 42 Q8 54 18 64 L25 54 Z" fill="#334155" stroke="#0F172A" stroke-width="2" />
        <path d="M64 42 Q72 54 62 64 L55 54 Z" fill="#334155" stroke="#0F172A" stroke-width="2" />
        <path d="M21 30 Q40 16 59 30 L62 60 L50 54 L40 65 L30 54 L18 60 Z" fill="#3B0764" stroke="#0F172A" stroke-width="2.4" />
        <path d="M22 43 Q40 37 58 43 L56 54 Q40 60 24 54 Z" fill="#1E1B4B" stroke="#FACC15" stroke-width="2" />
        <path d="M28 48 L33 53 L40 48 L47 53 L52 48" stroke="#FACC15" stroke-width="2.2" fill="none" />
        <circle cx="40" cy="29" r="6.5" fill="#1E293B" stroke="#0F172A" stroke-width="1.5" />
        <circle cx="40" cy="29" r="3.5" fill="#EF4444" />
        <circle cx="38.5" cy="27.5" r="1.2" fill="#FFFFFF" />
      </g>`;

    case 'boss_houndoom':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M25 26 C11 16, 11 4, 24 10" stroke="#CBD5E1" stroke-width="5.5" fill="none" />
        <path d="M55 26 C69 16, 69 4, 56 10" stroke="#CBD5E1" stroke-width="5.5" fill="none" />
        <path d="M24 53 L20 69 L27 69 L30 56 Z" fill="#1F2937" stroke="#090D16" stroke-width="1.8" />
        <path d="M56 53 L60 69 L53 69 L50 56 Z" fill="#1F2937" stroke="#090D16" stroke-width="1.8" />
        <ellipse cx="40" cy="48" rx="16" ry="13" fill="#111827" stroke="#090D16" stroke-width="2.2" />
        <path d="M30 47 L40 56 L50 47 L46 43 L34 43 Z" fill="#E2E8F0" stroke="#090D16" stroke-width="1.5" />
        <ellipse cx="40" cy="30" rx="14" ry="13" fill="#1F2937" stroke="#090D16" stroke-width="2.2" />
        <ellipse cx="40" cy="36" rx="8.5" ry="6.5" fill="#EA580C" stroke="#090D16" stroke-width="1.6" />
        <path d="M29 27 L36 30 L31 32 Z" fill="#EF4444" />
        <path d="M51 27 L44 30 L49 32 Z" fill="#EF4444" />
        <path d="M35 39 L37 43 L40 39 L43 43 L45 39" fill="#FFFFFF" stroke="#090D16" stroke-width="1" />
      </g>`;

    case 'boss_electivire':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M16 48 C6 42, 6 25, 14 19" stroke="#1E293B" stroke-width="4" fill="none" />
        <path d="M64 48 C74 42, 74 25, 66 19" stroke="#1E293B" stroke-width="4" fill="none" />
        <circle cx="14" cy="19" r="3.5" fill="#EF4444" />
        <circle cx="66" cy="19" r="3.5" fill="#EF4444" />
        <path d="M25 56 L21 69 L30 69 L34 57 Z" fill="#CA8A04" stroke="#0F172A" stroke-width="2" />
        <path d="M55 56 L59 69 L50 69 L46 57 Z" fill="#CA8A04" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="45" rx="20" ry="17" fill="#EAB308" stroke="#0F172A" stroke-width="2.4" />
        <path d="M25 40 L35 47 L25 53 M55 40 L45 47 L55 53 M40 34 L40 58" stroke="#0F172A" stroke-width="3.5" />
        <circle cx="32" cy="18" r="3" fill="#0F172A" />
        <circle cx="48" cy="18" r="3" fill="#0F172A" />
        <ellipse cx="40" cy="27" rx="13" ry="10.5" fill="#FACC15" stroke="#0F172A" stroke-width="2.2" />
        <path d="M29 25 L36 28 L30 30 Z" fill="#DC2626" />
        <path d="M51 25 L44 28 L50 30 Z" fill="#DC2626" />
      </g>`;

    case 'boss_hydreigon':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M24 38 L6 18 L12 42 L6 52 L24 47 Z" fill="#0F172A" stroke="#E11D48" stroke-width="1.8" />
        <path d="M56 38 L74 18 L68 42 L74 52 L56 47 Z" fill="#0F172A" stroke="#E11D48" stroke-width="1.8" />
        <circle cx="15" cy="39" r="7.5" fill="#312E81" stroke="#090D16" stroke-width="2" />
        <circle cx="65" cy="39" r="7.5" fill="#312E81" stroke="#090D16" stroke-width="2" />
        <ellipse cx="40" cy="49" rx="15" ry="14" fill="#1E1B4B" stroke="#090D16" stroke-width="2.2" />
        <path d="M29 44 L51 44 M29 52 L51 52" stroke="#E11D48" stroke-width="3.2" />
        <path d="M24 22 L19 10 L32 18 Z" fill="#E11D48" stroke="#090D16" stroke-width="1.5" />
        <path d="M56 22 L61 10 L48 18 Z" fill="#E11D48" stroke="#090D16" stroke-width="1.5" />
        <ellipse cx="40" cy="25" rx="14" ry="12" fill="#312E81" stroke="#090D16" stroke-width="2.2" />
        <circle cx="34" cy="24" r="2.8" fill="#F43F5E" />
        <circle cx="46" cy="24" r="2.8" fill="#F43F5E" />
      </g>`;

    case 'boss_bisharp':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 6 L34 21 L46 21 Z" fill="#E2E8F0" stroke="#0F172A" stroke-width="2" />
        <path d="M25 56 L22 71 L31 71 L35 57 Z" fill="#1E293B" stroke="#0F172A" stroke-width="2" />
        <path d="M55 56 L58 71 L49 71 L45 57 Z" fill="#1E293B" stroke="#0F172A" stroke-width="2" />
        <path d="M22 44 L9 54 L16 61 L27 49 Z" fill="#E2E8F0" stroke="#0F172A" stroke-width="2" />
        <path d="M58 44 L71 54 L64 61 L53 49 Z" fill="#E2E8F0" stroke="#0F172A" stroke-width="2" />
        <path d="M27 36 L53 36 L50 58 L30 58 Z" fill="#991B1B" stroke="#0F172A" stroke-width="2.2" />
        <path d="M26 42 L54 42 M28 50 L52 50" stroke="#FACC15" stroke-width="2.6" />
        <ellipse cx="40" cy="27" rx="13" ry="11" fill="#B91C1C" stroke="#0F172A" stroke-width="2.2" />
        <path d="M29 28 L39 24 L51 28 L49 34 L31 34 Z" fill="#1E293B" />
        <path d="M32 28 L37 30 L33 32 Z" fill="#FACC15" />
        <path d="M48 28 L43 30 L47 32 Z" fill="#FACC15" />
      </g>`;

    case 'boss_giratina':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M26 36 C8 22, 6 44, 15 56" stroke="#1E293B" stroke-width="7" fill="none" />
        <path d="M54 36 C72 22, 74 44, 65 56" stroke="#1E293B" stroke-width="7" fill="none" />
        <path d="M8 28 L4 21 M7 42 L2 42 M72 28 L76 21 M73 42 L78 42" stroke="#F43F5E" stroke-width="3.5" />
        <ellipse cx="40" cy="48" rx="15" ry="16" fill="#334155" stroke="#090D16" stroke-width="2.2" />
        <path d="M28 42 L52 42 M27 50 L53 50" stroke="#FACC15" stroke-width="3.5" />
        <path d="M40 42 L40 61" stroke="#F43F5E" stroke-width="4" />
        <path d="M24 22 L16 10 L31 19 Z" fill="#FACC15" stroke="#090D16" stroke-width="1.8" />
        <path d="M56 22 L64 10 L49 19 Z" fill="#FACC15" stroke="#090D16" stroke-width="1.8" />
        <ellipse cx="40" cy="25" rx="13" ry="11" fill="#475569" stroke="#090D16" stroke-width="2.2" />
        <path d="M30 22 L40 16 L50 22 L40 27 Z" fill="#FACC15" stroke="#090D16" stroke-width="1.4" />
        <circle cx="34" cy="27" r="2.8" fill="#F43F5E" />
        <circle cx="46" cy="27" r="2.8" fill="#F43F5E" />
      </g>`;

    case 'boss_dark_mewtwo':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M26 56 C10 56, 7 40, 17 31" stroke="#581C87" stroke-width="6.5" fill="none" />
        <path d="M28 53 L23 68 L31 68 L35 55 Z" fill="#475569" stroke="#0F172A" stroke-width="2" />
        <path d="M52 53 L57 68 L49 68 L45 55 Z" fill="#475569" stroke="#0F172A" stroke-width="2" />
        <path d="M26 36 L54 36 L50 56 L30 56 Z" fill="#334155" stroke="#0F172A" stroke-width="2.2" />
        <path d="M22 35 L14 48 L25 46 Z" fill="#64748B" stroke="#0F172A" stroke-width="1.8" />
        <path d="M58 35 L66 48 L55 46 Z" fill="#64748B" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="46" rx="6" ry="7" fill="#E879F9" stroke="#0F172A" stroke-width="1.5" />
        <path d="M28 21 L24 8 L35 16 Z" fill="#475569" stroke="#0F172A" stroke-width="1.8" />
        <path d="M52 21 L56 8 L45 16 Z" fill="#475569" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="25" rx="13" ry="11.5" fill="#64748B" stroke="#0F172A" stroke-width="2.2" />
        <path d="M28 23 L52 23 L49 31 L31 31 Z" fill="#1E1B4B" />
        <path d="M31 25 L37 27 L32 29 Z" fill="#E879F9" />
        <path d="M49 25 L43 27 L48 29 Z" fill="#E879F9" />
      </g>`;

    case 'boss_shadow_arceus':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <circle cx="40" cy="40" r="28" stroke="#F43F5E" stroke-width="3.8" stroke-dasharray="9 4" />
        <circle cx="40" cy="12" r="3.4" fill="#A855F7" stroke="#090D16" stroke-width="1.2" />
        <circle cx="68" cy="40" r="3.4" fill="#A855F7" stroke="#090D16" stroke-width="1.2" />
        <circle cx="12" cy="40" r="3.4" fill="#A855F7" stroke="#090D16" stroke-width="1.2" />
        <circle cx="40" cy="68" r="3.4" fill="#A855F7" stroke="#090D16" stroke-width="1.2" />
        <path d="M30 55 L24 68 L30 68 L35 58 Z" fill="#1E293B" stroke="#F43F5E" stroke-width="1.6" />
        <path d="M50 55 L56 68 L50 68 L45 58 Z" fill="#1E293B" stroke="#F43F5E" stroke-width="1.6" />
        <path d="M31 38 L29 58 L51 58 L49 38 Z" fill="#0F172A" stroke="#475569" stroke-width="2" />
        <ellipse cx="40" cy="48" rx="7.5" ry="6.5" fill="#991B1B" />
        <path d="M40 13 L29 26 L40 23 L51 26 Z" fill="#1E293B" stroke="#F43F5E" stroke-width="1.8" />
        <ellipse cx="40" cy="31" rx="12.5" ry="11" fill="#1E293B" stroke="#090D16" stroke-width="2.2" />
        <path d="M31 29 L38 32 L32 34 Z" fill="#F43F5E" />
        <path d="M49 29 L42 32 L48 34 Z" fill="#F43F5E" />
      </g>`;

    // === 40 STAGE MINION POKÉMON ===
    case 'weedle':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 10 L35 23 L45 23 Z" fill="#E2E8F0" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="40" cy="59" r="9" fill="#D97706" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="40" cy="46" r="11" fill="#F59E0B" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="40" cy="31" r="12.5" fill="#FBBF24" stroke="#0F172A" stroke-width="2" />
        <circle cx="40" cy="34" r="4" fill="#F43F5E" stroke="#0F172A" stroke-width="1.3" />
        <circle cx="34" cy="27" r="2.1" fill="#0F172A" />
        <circle cx="46" cy="27" r="2.1" fill="#0F172A" />
      </g>`;

    case 'beedrill':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M29 33 L10 17 L18 37 Z" fill="#E2E8F0" stroke="#475569" stroke-width="1.8" opacity="0.85" />
        <path d="M51 33 L70 17 L62 37 Z" fill="#E2E8F0" stroke="#475569" stroke-width="1.8" opacity="0.85" />
        <path d="M27 42 L13 54 L25 51 Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.8" />
        <path d="M53 42 L67 54 L55 51 Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="52" rx="11" ry="14" fill="#FACC15" stroke="#0F172A" stroke-width="2" />
        <path d="M30 49 L50 49 M31 56 L49 56" stroke="#0F172A" stroke-width="3.2" />
        <ellipse cx="40" cy="30" rx="11" ry="10.5" fill="#FACC15" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="35" cy="29" rx="3.4" ry="4" fill="#DC2626" />
        <ellipse cx="45" cy="29" rx="3.4" ry="4" fill="#DC2626" />
      </g>`;

    case 'venonat':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M32 21 L25 9 M48 21 L55 9" stroke="#CBD5E1" stroke-width="2.5" />
        <circle cx="40" cy="42" r="20" fill="#7E22CE" stroke="#1E1B4B" stroke-width="2.2" />
        <circle cx="32" cy="40" r="5" fill="#EF4444" stroke="#0F172A" stroke-width="1.5" />
        <circle cx="48" cy="40" r="5" fill="#EF4444" stroke="#0F172A" stroke-width="1.5" />
        <circle cx="31" cy="39" r="1.5" fill="#FFFFFF" />
        <circle cx="47" cy="39" r="1.5" fill="#FFFFFF" />
        <ellipse cx="32" cy="62" rx="5" ry="4" fill="#A855F7" stroke="#0F172A" stroke-width="1.5" />
        <ellipse cx="48" cy="62" rx="5" ry="4" fill="#A855F7" stroke="#0F172A" stroke-width="1.5" />
      </g>`;

    case 'ariados':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M26 39 L10 26 M24 46 L8 46 M26 53 L12 65 M54 39 L70 26 M56 46 L72 46 M54 53 L68 65" stroke="#FACC15" stroke-width="4" />
        <ellipse cx="40" cy="46" rx="17" ry="16" fill="#DC2626" stroke="#0F172A" stroke-width="2.2" />
        <circle cx="32" cy="46" r="3" fill="#0F172A" />
        <circle cx="48" cy="46" r="3" fill="#0F172A" />
        <circle cx="40" cy="30" r="10" fill="#DC2626" stroke="#0F172A" stroke-width="2" />
        <circle cx="35.5" cy="29" r="2.2" fill="#FEF08A" />
        <circle cx="44.5" cy="29" r="2.2" fill="#FEF08A" />
      </g>`;

    case 'carvanha':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 12 L34 25 L46 25 Z" fill="#2563EB" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="40" cy="43" r="18" fill="#EF4444" stroke="#0F172A" stroke-width="2.2" />
        <path d="M22 39 Q40 24 58 39 L55 30 Q40 18 25 30 Z" fill="#1D4ED8" />
        <path d="M30 47 L34 52 L38 47 L42 52 L46 47 L50 52" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.2" />
        <circle cx="33" cy="37" r="2.4" fill="#FEF08A" />
        <circle cx="47" cy="37" r="2.4" fill="#FEF08A" />
      </g>`;

    case 'crawdaunt':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M24 38 L10 24 L18 18 L28 31 Z" fill="#DC2626" stroke="#0F172A" stroke-width="2" />
        <path d="M56 38 L70 24 L62 18 L52 31 Z" fill="#DC2626" stroke="#0F172A" stroke-width="2" />
        <path d="M40 12 L31 28 L49 28 Z" fill="#FACC15" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="46" rx="16" ry="17" fill="#DC2626" stroke="#0F172A" stroke-width="2.2" />
        <path d="M26 48 Q40 57 54 48 L52 59 Q40 64 28 59 Z" fill="#FEF3C7" />
        <circle cx="34" cy="34" r="2.5" fill="#0F172A" />
        <circle cx="46" cy="34" r="2.5" fill="#0F172A" />
      </g>`;

    case 'tentacool':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M30 50 Q26 62 20 68 M40 51 L40 70 M50 50 Q54 62 60 68" stroke="#60A5FA" stroke-width="4" fill="none" />
        <path d="M23 44 Q23 16 40 16 Q57 16 57 44 Z" fill="#38BDF8" stroke="#0F172A" stroke-width="2.2" />
        <circle cx="29" cy="28" r="5" fill="#EF4444" stroke="#0F172A" stroke-width="1.5" />
        <circle cx="51" cy="28" r="5" fill="#EF4444" stroke="#0F172A" stroke-width="1.5" />
        <circle cx="40" cy="23" r="4" fill="#EF4444" stroke="#0F172A" stroke-width="1.4" />
        <circle cx="35" cy="40" r="2.2" fill="#0F172A" />
        <circle cx="45" cy="40" r="2.2" fill="#0F172A" />
      </g>`;

    case 'cloyster':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 7 L34 21 L46 21 Z M15 24 L25 32 L20 38 Z M65 24 L55 32 L60 38 Z" fill="#CBD5E1" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="44" rx="22" ry="20" fill="#7E22CE" stroke="#0F172A" stroke-width="2.4" />
        <circle cx="40" cy="44" r="12.5" fill="#0F172A" />
        <circle cx="35" cy="42" r="2.3" fill="#FFFFFF" />
        <circle cx="45" cy="42" r="2.3" fill="#FFFFFF" />
        <path d="M36 49 Q40 52 44 49" stroke="#F8FAFC" stroke-width="1.8" />
      </g>`;

    case 'gastly':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <circle cx="40" cy="42" r="24" fill="#6B21A8" opacity="0.45" />
        <circle cx="22" cy="26" r="7" fill="#7E22CE" opacity="0.6" />
        <circle cx="58" cy="28" r="6" fill="#7E22CE" opacity="0.6" />
        <circle cx="40" cy="42" r="15" fill="#1E1B4B" stroke="#090D16" stroke-width="2" />
        <path d="M29 38 L37 42 L31 44 Z" fill="#FFFFFF" />
        <path d="M51 38 L43 42 L49 44 Z" fill="#FFFFFF" />
        <path d="M33 49 Q40 54 47 49" stroke="#F43F5E" stroke-width="2.2" />
      </g>`;

    case 'haunter':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M25 26 L13 15 L23 36 Z M55 26 L67 15 L57 36 Z" fill="#6D28D9" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="18" cy="54" r="5" fill="#7C3AED" stroke="#0F172A" stroke-width="1.6" />
        <circle cx="62" cy="54" r="5" fill="#7C3AED" stroke="#0F172A" stroke-width="1.6" />
        <path d="M22 36 Q40 16 58 36 L53 56 L40 65 L27 56 Z" fill="#7C3AED" stroke="#0F172A" stroke-width="2.2" />
        <path d="M28 36 L37 40 L30 43 Z" fill="#FEF08A" />
        <path d="M52 36 L43 40 L50 43 Z" fill="#FEF08A" />
        <path d="M30 49 L35 53 L40 49 L45 53 L50 49" stroke="#F43F5E" stroke-width="2.5" fill="none" />
      </g>`;

    case 'misdreavus':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M22 46 Q40 28 58 46 L62 64 L48 56 L40 65 L32 56 L18 64 Z" fill="#1E3A8A" stroke="#0F172A" stroke-width="2" />
        <circle cx="33" cy="49" r="3" fill="#F43F5E" />
        <circle cx="40" cy="51" r="3" fill="#F43F5E" />
        <circle cx="47" cy="49" r="3" fill="#F43F5E" />
        <circle cx="40" cy="29" r="13" fill="#312E81" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="35" cy="29" rx="2.5" ry="3" fill="#EF4444" />
        <ellipse cx="45" cy="29" rx="2.5" ry="3" fill="#EF4444" />
      </g>`;

    case 'spiritomb':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M28 54 L52 54 L49 67 L31 67 Z" fill="#78716C" stroke="#0F172A" stroke-width="2" />
        <circle cx="40" cy="36" r="20" fill="#7E22CE" stroke="#0F172A" stroke-width="2.2" />
        <circle cx="29" cy="26" r="3.5" fill="#22C55E" />
        <circle cx="52" cy="28" r="3.5" fill="#22C55E" />
        <circle cx="27" cy="42" r="3" fill="#22C55E" />
        <path d="M32 34 L38 36 L34 39 Z" fill="#4ADE80" />
        <path d="M48 34 L42 36 L46 39 Z" fill="#4ADE80" />
        <path d="M32 45 Q40 42 48 45" stroke="#4ADE80" stroke-width="2.5" />
      </g>`;

    case 'houndour':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M29 53 L26 67 L32 67 L34 55 Z M51 53 L54 67 L48 67 L46 55 Z" fill="#1F2937" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="47" rx="14" ry="11" fill="#1F2937" stroke="#0F172A" stroke-width="2" />
        <path d="M28 24 L23 12 L34 21 Z M52 24 L57 12 L46 21 Z" fill="#1F2937" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="40" cy="29" r="12" fill="#1F2937" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="34" rx="7.5" ry="5.5" fill="#EA580C" />
        <circle cx="35" cy="27" r="2.2" fill="#EF4444" />
        <circle cx="45" cy="27" r="2.2" fill="#EF4444" />
      </g>`;

    case 'magby':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="40" cy="49" rx="14" ry="13" fill="#EF4444" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="51" rx="8" ry="8" fill="#FDE047" />
        <circle cx="35" cy="17" r="4" fill="#EA580C" stroke="#0F172A" stroke-width="1.6" />
        <circle cx="45" cy="17" r="4" fill="#EA580C" stroke="#0F172A" stroke-width="1.6" />
        <ellipse cx="40" cy="30" rx="12" ry="11" fill="#EF4444" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="34" rx="6" ry="3.5" fill="#FDE047" stroke="#0F172A" stroke-width="1.3" />
        <circle cx="35" cy="27" r="2" fill="#0F172A" />
        <circle cx="45" cy="27" r="2" fill="#0F172A" />
      </g>`;

    case 'magmar':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M30 19 L34 10 L40 16 L46 10 L50 19 Z" fill="#FACC15" stroke="#0F172A" stroke-width="1.6" />
        <ellipse cx="40" cy="48" rx="17" ry="15" fill="#EA580C" stroke="#0F172A" stroke-width="2.2" />
        <ellipse cx="40" cy="49" rx="10" ry="10" fill="#FDE047" />
        <ellipse cx="40" cy="29" rx="13" ry="11" fill="#EA580C" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="33" rx="6.5" ry="3.5" fill="#FDE047" stroke="#0F172A" stroke-width="1.4" />
        <circle cx="34.5" cy="26" r="2.2" fill="#0F172A" />
        <circle cx="45.5" cy="26" r="2.2" fill="#0F172A" />
      </g>`;

    case 'torkoal':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M22 48 L15 56 L19 63 L28 55 Z" fill="#EA580C" stroke="#0F172A" stroke-width="1.8" />
        <path d="M58 48 L65 56 L61 63 L52 55 Z" fill="#EA580C" stroke="#0F172A" stroke-width="1.8" />
        <path d="M18 46 Q40 18 62 46 Z" fill="#57534E" stroke="#0F172A" stroke-width="2.4" />
        <circle cx="40" cy="31" r="6" fill="#F97316" stroke="#0F172A" stroke-width="1.6" />
        <circle cx="22" cy="34" r="9" fill="#EA580C" stroke="#0F172A" stroke-width="2" />
        <circle cx="19" cy="32" r="2" fill="#0F172A" />
      </g>`;

    case 'voltorb':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <circle cx="40" cy="41" r="22" fill="#F8FAFC" stroke="#0F172A" stroke-width="2.2" />
        <path d="M18 41 A22 22 0 0 1 62 41 Z" fill="#EF4444" stroke="#0F172A" stroke-width="2" />
        <path d="M29 31 L36 35 L31 37 Z" fill="#0F172A" />
        <path d="M51 31 L44 35 L49 37 Z" fill="#0F172A" />
      </g>`;

    case 'electrode':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <circle cx="40" cy="41" r="23" fill="#EF4444" stroke="#0F172A" stroke-width="2.2" />
        <path d="M17 41 A23 23 0 0 1 63 41 Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="2" />
        <path d="M28 29 L36 33 L31 35 Z" fill="#0F172A" />
        <path d="M52 29 L44 33 L49 35 Z" fill="#0F172A" />
        <path d="M29 45 Q40 53 51 45" stroke="#0F172A" stroke-width="2.4" fill="#FFFFFF" />
      </g>`;

    case 'magneton':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <circle cx="40" cy="27" r="10.5" fill="#94A3B8" stroke="#0F172A" stroke-width="2" />
        <circle cx="27" cy="49" r="10.5" fill="#94A3B8" stroke="#0F172A" stroke-width="2" />
        <circle cx="53" cy="49" r="10.5" fill="#94A3B8" stroke="#0F172A" stroke-width="2" />
        <circle cx="40" cy="27" r="3.5" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.3" />
        <circle cx="27" cy="49" r="3.5" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.3" />
        <circle cx="53" cy="49" r="3.5" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.3" />
      </g>`;

    case 'magnezone':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M14 42 C8 34, 8 50, 14 44" stroke="#EF4444" stroke-width="5" fill="none" />
        <path d="M66 42 C72 34, 72 50, 66 44" stroke="#3B82F6" stroke-width="5" fill="none" />
        <ellipse cx="40" cy="43" rx="23" ry="15" fill="#64748B" stroke="#0F172A" stroke-width="2.4" />
        <circle cx="40" cy="24" r="5" fill="#FACC15" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="40" cy="43" r="6" fill="#EF4444" stroke="#0F172A" stroke-width="1.6" />
        <circle cx="26" cy="45" r="3.5" fill="#EF4444" />
        <circle cx="54" cy="45" r="3.5" fill="#EF4444" />
      </g>`;

    case 'deino':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="40" cy="49" rx="14" ry="13" fill="#2563EB" stroke="#0F172A" stroke-width="2" />
        <circle cx="40" cy="29" r="13" fill="#2563EB" stroke="#0F172A" stroke-width="2" />
        <path d="M26 26 Q40 14 54 26 L53 33 L46 28 L40 33 L34 28 L27 33 Z" fill="#0F172A" />
        <path d="M35 37 L38 40 L42 40 L45 37" stroke="#0F172A" stroke-width="1.6" />
      </g>`;

    case 'zweilous':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M22 42 L10 34 L16 50 Z M58 42 L70 34 L64 50 Z" fill="#DC2626" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="49" rx="16" ry="14" fill="#1D4ED8" stroke="#0F172A" stroke-width="2.2" />
        <circle cx="29" cy="28" r="10.5" fill="#1D4ED8" stroke="#0F172A" stroke-width="2" />
        <circle cx="51" cy="28" r="10.5" fill="#1D4ED8" stroke="#0F172A" stroke-width="2" />
        <path d="M19 25 Q29 15 39 25 L36 31 L22 31 Z" fill="#0F172A" />
        <path d="M41 25 Q51 15 61 25 L58 31 L44 31 Z" fill="#0F172A" />
      </g>`;

    case 'noibat':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M27 42 L10 30 L14 52 Z M53 42 L70 30 L66 52 Z" fill="#1E1B4B" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="26" cy="22" rx="7" ry="11" transform="rotate(-20 26 22)" fill="#7E22CE" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="54" cy="22" rx="7" ry="11" transform="rotate(20 54 22)" fill="#7E22CE" stroke="#0F172A" stroke-width="2" />
        <circle cx="40" cy="40" r="14" fill="#6D28D9" stroke="#0F172A" stroke-width="2" />
        <circle cx="35" cy="39" r="2.2" fill="#FACC15" />
        <circle cx="45" cy="39" r="2.2" fill="#FACC15" />
      </g>`;

    case 'druddigon':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M24 38 L8 22 L15 48 Z M56 38 L72 22 L65 48 Z" fill="#1D4ED8" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="48" rx="17" ry="15" fill="#2563EB" stroke="#0F172A" stroke-width="2.2" />
        <circle cx="40" cy="27" r="13" fill="#DC2626" stroke="#0F172A" stroke-width="2" />
        <circle cx="35" cy="26" r="2.2" fill="#FEF08A" />
        <circle cx="45" cy="26" r="2.2" fill="#FEF08A" />
      </g>`;

    case 'pawniard':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 8 L35 20 L45 20 Z" fill="#E2E8F0" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="48" rx="12" ry="13" fill="#DC2626" stroke="#0F172A" stroke-width="2" />
        <path d="M26 44 L15 53 L21 57 L30 48 Z M54 44 L65 53 L59 57 L50 48 Z" fill="#E2E8F0" stroke="#0F172A" stroke-width="1.6" />
        <circle cx="40" cy="28" r="11" fill="#DC2626" stroke="#0F172A" stroke-width="2" />
        <path d="M30 28 L50 28 L48 33 L32 33 Z" fill="#1E293B" />
        <circle cx="35" cy="30" r="2" fill="#FACC15" />
        <circle cx="45" cy="30" r="2" fill="#FACC15" />
      </g>`;

    case 'aron':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="40" cy="45" rx="18" ry="14" fill="#334155" stroke="#0F172A" stroke-width="2.2" />
        <path d="M23 41 Q40 19 57 41 Z" fill="#CBD5E1" stroke="#0F172A" stroke-width="2" />
        <circle cx="33" cy="37" r="3" fill="#38BDF8" stroke="#0F172A" stroke-width="1.2" />
        <circle cx="47" cy="37" r="3" fill="#38BDF8" stroke="#0F172A" stroke-width="1.2" />
      </g>`;

    case 'klang':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <circle cx="33" cy="36" r="14" fill="#94A3B8" stroke="#0F172A" stroke-width="2.2" />
        <circle cx="48" cy="47" r="14" fill="#64748B" stroke="#0F172A" stroke-width="2.2" />
        <circle cx="33" cy="36" r="4" fill="#38BDF8" stroke="#0F172A" stroke-width="1.3" />
        <circle cx="48" cy="47" r="4" fill="#EF4444" stroke="#0F172A" stroke-width="1.3" />
      </g>`;

    case 'skarmory':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M28 40 L7 19 L14 48 Z M52 40 L73 19 L66 48 Z" fill="#DC2626" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="45" rx="14" ry="16" fill="#CBD5E1" stroke="#0F172A" stroke-width="2.2" />
        <path d="M40 12 L34 26 L46 26 Z" fill="#94A3B8" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="40" cy="28" r="9.5" fill="#CBD5E1" stroke="#0F172A" stroke-width="2" />
        <circle cx="36" cy="27" r="2" fill="#FACC15" />
        <circle cx="44" cy="27" r="2" fill="#FACC15" />
      </g>`;

    case 'shuppet':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 8 L33 25 L47 25 Z" fill="#475569" stroke="#0F172A" stroke-width="1.8" />
        <path d="M22 42 Q40 18 58 42 L60 62 L50 56 L40 64 L30 56 L20 62 Z" fill="#334155" stroke="#0F172A" stroke-width="2" />
        <circle cx="34" cy="40" r="3" fill="#38BDF8" />
        <circle cx="46" cy="40" r="3" fill="#38BDF8" />
      </g>`;

    case 'sableye':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M27 25 L13 13 L23 33 Z M53 25 L67 13 L57 33 Z" fill="#7C3AED" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="49" rx="13" ry="13" fill="#6D28D9" stroke="#0F172A" stroke-width="2" />
        <path d="M40 43 L45 49 L40 55 L35 49 Z" fill="#EF4444" stroke="#0F172A" stroke-width="1.2" />
        <ellipse cx="40" cy="29" rx="13" ry="11" fill="#7C3AED" stroke="#0F172A" stroke-width="2" />
        <path d="M33 25 L37 29 L33 33 L29 29 Z M47 25 L51 29 L47 33 L43 29 Z" fill="#38BDF8" stroke="#0F172A" stroke-width="1.2" />
      </g>`;

    case 'banette':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 8 L35 20 L45 20 Z" fill="#FACC15" stroke="#0F172A" stroke-width="1.6" />
        <ellipse cx="40" cy="48" rx="15" ry="14" fill="#334155" stroke="#0F172A" stroke-width="2" />
        <circle cx="40" cy="29" r="13" fill="#475569" stroke="#0F172A" stroke-width="2" />
        <path d="M31 35 L49 35 M34 32 L34 38 M40 32 L40 38 M46 32 L46 38" stroke="#FACC15" stroke-width="2" />
        <circle cx="34" cy="26" r="2.5" fill="#F43F5E" />
        <circle cx="46" cy="26" r="2.5" fill="#F43F5E" />
      </g>`;

    case 'drapion':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M22 39 L8 25 L14 48 Z M58 39 L72 25 L66 48 Z" fill="#9333EA" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="48" rx="17" ry="15" fill="#7E22CE" stroke="#0F172A" stroke-width="2.2" />
        <ellipse cx="40" cy="29" rx="13" ry="11" fill="#9333EA" stroke="#0F172A" stroke-width="2" />
        <circle cx="34.5" cy="28" r="2.5" fill="#F43F5E" />
        <circle cx="45.5" cy="28" r="2.5" fill="#F43F5E" />
      </g>`;

    case 'inkay':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M32 52 L28 66 M40 53 L40 68 M48 52 L52 66" stroke="#38BDF8" stroke-width="3.5" />
        <path d="M23 42 Q23 16 40 16 Q57 16 57 42 Z" fill="#1E3A8A" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="41" rx="14" ry="11" fill="#60A5FA" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="35" cy="40" r="2.2" fill="#0F172A" />
        <circle cx="45" cy="40" r="2.2" fill="#0F172A" />
      </g>`;

    case 'malamar':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M25 46 L12 62 L24 62 Z M55 46 L68 62 L56 62 Z" fill="#312E81" stroke="#0F172A" stroke-width="1.8" />
        <path d="M26 24 L40 12 L54 24 L50 56 L30 56 Z" fill="#4C1D95" stroke="#0F172A" stroke-width="2.2" />
        <circle cx="34" cy="34" r="2.5" fill="#FACC15" />
        <circle cx="46" cy="34" r="2.5" fill="#FACC15" />
        <ellipse cx="40" cy="44" rx="5" ry="6" fill="#E879F9" />
      </g>`;

    case 'elgyem':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="40" cy="51" rx="11" ry="12" fill="#60A5FA" stroke="#0F172A" stroke-width="2" />
        <ellipse cx="40" cy="29" rx="15" ry="13" fill="#38BDF8" stroke="#0F172A" stroke-width="2" />
        <rect x="33" y="25" width="4" height="7" rx="2" fill="#4ADE80" stroke="#0F172A" stroke-width="1.2" />
        <rect x="43" y="25" width="4" height="7" rx="2" fill="#4ADE80" stroke="#0F172A" stroke-width="1.2" />
      </g>`;

    case 'bronzong':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M22 48 Q22 18 40 18 Q58 18 58 48 L63 59 L17 59 Z" fill="#0F766E" stroke="#0F172A" stroke-width="2.4" />
        <rect x="31" y="32" width="6" height="6" fill="#EF4444" stroke="#0F172A" stroke-width="1.3" />
        <rect x="43" y="32" width="6" height="6" fill="#EF4444" stroke="#0F172A" stroke-width="1.3" />
      </g>`;

    case 'murkrow':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M22 42 L8 31 L14 49 Z M58 42 L72 31 L66 49 Z" fill="#1E293B" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="47" rx="13" ry="13" fill="#1E293B" stroke="#0F172A" stroke-width="2" />
        <path d="M22 30 L58 30 L48 16 L32 16 Z" fill="#0F172A" stroke="#0F172A" stroke-width="1.8" />
        <circle cx="35" cy="36" r="2.2" fill="#EF4444" />
        <circle cx="45" cy="36" r="2.2" fill="#EF4444" />
        <path d="M37 40 L43 40 L40 46 Z" fill="#FACC15" stroke="#0F172A" stroke-width="1.2" />
      </g>`;

    case 'weavile':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M40 9 L31 23 L49 23 Z" fill="#E11D48" stroke="#0F172A" stroke-width="1.8" />
        <path d="M26 26 L14 14 L22 31 Z M54 26 L66 14 L58 31 Z" fill="#E11D48" stroke="#0F172A" stroke-width="1.6" />
        <ellipse cx="40" cy="48" rx="13" ry="14" fill="#1E293B" stroke="#0F172A" stroke-width="2" />
        <circle cx="40" cy="30" r="11" fill="#1E293B" stroke="#0F172A" stroke-width="2" />
        <circle cx="35" cy="29" r="2.2" fill="#F43F5E" />
        <circle cx="45" cy="29" r="2.2" fill="#F43F5E" />
      </g>`;

    case 'darkrai_shade':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M20 42 Q40 20 60 42 L64 65 L50 56 L40 67 L30 56 L16 65 Z" fill="#0F172A" stroke="#090D16" stroke-width="2.2" />
        <path d="M24 38 L56 38 L52 46 L28 46 Z" fill="#DC2626" />
        <path d="M28 19 Q45 10 56 26 L44 26 Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.6" />
        <circle cx="35" cy="29" r="3" fill="#38BDF8" />
      </g>`;

    case 'tyranitar_dark':
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M35 16 L40 6 L45 16 Z" fill="#1E293B" stroke="#0F172A" stroke-width="1.8" />
        <ellipse cx="40" cy="49" rx="18" ry="16" fill="#334155" stroke="#090D16" stroke-width="2.2" />
        <path d="M32 42 L48 42 L46 57 L34 57 Z" fill="#991B1B" stroke="#090D16" stroke-width="1.5" />
        <ellipse cx="40" cy="27" rx="13" ry="11" fill="#334155" stroke="#090D16" stroke-width="2.2" />
        <circle cx="34.5" cy="26" r="2.3" fill="#F43F5E" />
        <circle cx="45.5" cy="26" r="2.3" fill="#F43F5E" />
      </g>`;

    case 'arceus':
    default:
      return `<g stroke-linejoin="round" stroke-linecap="round">
        <circle cx="40" cy="40" r="27" stroke="#F59E0B" stroke-width="3.5" stroke-dasharray="10 4" />
        <circle cx="40" cy="13" r="3" fill="#34D399" stroke="#064E3B" stroke-width="1" />
        <circle cx="67" cy="40" r="3" fill="#34D399" stroke="#064E3B" stroke-width="1" />
        <circle cx="13" cy="40" r="3" fill="#34D399" stroke="#064E3B" stroke-width="1" />
        <circle cx="40" cy="67" r="3" fill="#34D399" stroke="#064E3B" stroke-width="1" />
        <path d="M31 55 L25 67 L30 67 L35 58 Z" fill="#F8FAFC" stroke="#475569" stroke-width="1.8" />
        <path d="M49 55 L55 67 L50 67 L45 58 Z" fill="#F8FAFC" stroke="#475569" stroke-width="1.8" />
        <path d="M35 58 L33 68 L37 68 L39 59 Z" fill="#E2E8F0" stroke="#475569" stroke-width="1.5" />
        <path d="M45 58 L47 68 L43 68 L41 59 Z" fill="#E2E8F0" stroke="#475569" stroke-width="1.5" />
        <path d="M32 39 L30 58 L50 58 L48 39 Z" fill="#F8FAFC" stroke="#475569" stroke-width="2" />
        <ellipse cx="40" cy="48" rx="7" ry="6" fill="#334155" />
        <path d="M40 14 L30 27 L40 24 L50 27 Z" fill="#F8FAFC" stroke="#64748B" stroke-width="1.8" />
        <ellipse cx="40" cy="31" rx="12" ry="11" fill="#F8FAFC" stroke="#475569" stroke-width="2" />
        <ellipse cx="34.5" cy="31" rx="2.6" ry="3" fill="#EF4444" />
        <ellipse cx="45.5" cy="31" rx="2.6" ry="3" fill="#EF4444" />
        <circle cx="34" cy="30" r="1" fill="#FFFFFF" />
        <circle cx="45" cy="30" r="1" fill="#FFFFFF" />
      </g>`;
  }
}

export function getPokemonSvgDataUrl(pokemonId: string): string {
  const svgString = `<svg width="128" height="128" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">${buildPokemonInnerSvg(pokemonId)}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}

export function getPokemonCanvasSprite(pokemonId: string): CachedPokemonSprite | null {
  const existing = spriteCache.get(pokemonId);
  if (existing) return existing;

  if (!pendingLoads.has(pokemonId) && typeof document !== 'undefined') {
    pendingLoads.add(pokemonId);
    const img = new Image();
    img.onload = () => {
      const normal = document.createElement('canvas');
      normal.width = 128;
      normal.height = 128;
      const nCtx = normal.getContext('2d');
      if (nCtx) {
        nCtx.drawImage(img, 0, 0, 128, 128);
      }

      const flash = document.createElement('canvas');
      flash.width = 128;
      flash.height = 128;
      const fCtx = flash.getContext('2d');
      if (fCtx) {
        fCtx.drawImage(normal, 0, 0);
        fCtx.globalCompositeOperation = 'source-in';
        fCtx.fillStyle = '#FFFFFF';
        fCtx.fillRect(0, 0, 128, 128);
      }

      spriteCache.set(pokemonId, { normal, flash });
      pendingLoads.delete(pokemonId);
    };
    img.onerror = () => {
      pendingLoads.delete(pokemonId);
    };
    img.src = getPokemonSvgDataUrl(pokemonId);
  }

  return null;
}
