import React, { useState } from 'react';
import { getPokemonById } from '../data/pokemonRoster';
import { soundEngine } from '../utils/audio';

interface SpriteProps {
  pokemonId: string;
  size?: number;
  className?: string;
  interactive?: boolean;
  animated?: boolean;
}

export const PokemonSprite: React.FC<SpriteProps> = ({
  pokemonId,
  size = 48,
  className = '',
  interactive = false,
  animated = true,
}) => {
  const p = getPokemonById(pokemonId);
  const [cryKey, setCryKey] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleInteract = (e: React.MouseEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    setCryKey((k) => k + 1);
    soundEngine.playPokemonCry(p.dexNumber);
  };

  const outline = '#111827';

  return (
    <div
      onClick={handleInteract}
      onMouseEnter={() => interactive && setIsHovered(true)}
      onMouseLeave={() => interactive && setIsHovered(false)}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          setCryKey((k) => k + 1);
          soundEngine.playPokemonCry(p.dexNumber);
        }
      }}
      title={interactive ? `Click to hear ${p.name}` : p.name}
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        interactive ? 'cursor-pointer focus:outline-none' : ''
      } ${className}`}
    >
      {/* Interactive aura burst ring on click */}
      {cryKey > 0 && (
        <span
          key={`burst_${cryKey}`}
          className="pointer-events-none absolute inset-0 rounded-full border-2 poke-aura-burst"
          style={{ borderColor: p.color }}
        />
      )}

      {/* Subtle hover type glow */}
      {interactive && isHovered && (
        <span
          className="pointer-events-none absolute inset-1 rounded-full blur-md transition-opacity duration-200"
          style={{ backgroundColor: p.color, opacity: 0.28 }}
        />
      )}

      <svg
        key={cryKey > 0 ? `cry_${cryKey}` : 'idle'}
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 overflow-visible ${
          cryKey > 0 ? 'poke-cry-jump' : animated ? 'poke-idle' : ''
        } ${interactive && isHovered ? 'scale-105 transition-transform duration-150' : ''}`}
        aria-label={p.name}
      >
        {/* Soft ground shadow */}
        <ellipse cx="40" cy="71" rx="20" ry="5" fill="#000000" fillOpacity="0.35" />

        {/* #01 PIKACHU */}
        {pokemonId === 'pikachu' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Lightning Bolt Tail */}
            <path
              d="M51 55 L61 48 L57 42 L69 32 L64 25 L73 14 L60 22 L63 29 L52 38 L55 44 L48 51 Z"
              fill="#FACC15"
              stroke={outline}
              strokeWidth="2"
            />
            <path d="M49 53 L54 49 L51 47 Z" fill="#92400E" />
            {/* Left & Right Ears with black tips */}
            <path d="M27 27 L15 7 L34 20 Z" fill="#FDE047" stroke={outline} strokeWidth="2" />
            <path d="M19.5 14.5 L15 7 L23.5 13 Z" fill="#0F172A" />
            <path d="M53 27 L65 7 L46 20 Z" fill="#FDE047" stroke={outline} strokeWidth="2" />
            <path d="M60.5 14.5 L65 7 L56.5 13 Z" fill="#0F172A" />
            {/* Chubby Torso */}
            <path d="M26 44 C23 58, 25 68, 40 68 C55 68, 57 58, 54 44 Z" fill="#FACC15" stroke={outline} strokeWidth="2" />
            {/* Little Feet & Paws */}
            <ellipse cx="31" cy="68" rx="5.5" ry="3" fill="#FACC15" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="49" cy="68" rx="5.5" ry="3" fill="#FACC15" stroke={outline} strokeWidth="1.8" />
            <path d="M26 49 Q21 53 25 57" fill="#FDE047" stroke={outline} strokeWidth="1.8" />
            <path d="M54 49 Q59 53 55 57" fill="#FDE047" stroke={outline} strokeWidth="1.8" />
            {/* Rounded Anime Head */}
            <ellipse cx="40" cy="34" rx="17" ry="15" fill="#FDE047" stroke={outline} strokeWidth="2" />
            {/* Cel shade & highlight */}
            <path d="M28 24 Q37 20 47 23" stroke="#FEF9C3" strokeWidth="2.5" opacity="0.7" />
            {/* Electric Red Cheeks */}
            <circle cx="27" cy="39" r="4.2" fill="#EF4444" stroke="#B91C1C" strokeWidth="0.8" />
            <circle cx="53" cy="39" r="4.2" fill="#EF4444" stroke="#B91C1C" strokeWidth="0.8" />
            {/* Expressive Anime Eyes */}
            <circle cx="33" cy="32" r="3.4" fill="#0F172A" />
            <circle cx="47" cy="32" r="3.4" fill="#0F172A" />
            <circle cx="31.8" cy="30.6" r="1.3" fill="#FFFFFF" />
            <circle cx="45.8" cy="30.6" r="1.3" fill="#FFFFFF" />
            <circle cx="34" cy="33.5" r="0.7" fill="#FFFFFF" />
            <circle cx="48" cy="33.5" r="0.7" fill="#FFFFFF" />
            {/* Cute nose & cat mouth */}
            <polygon points="40,35.5 38.7,34 41.3,34" fill="#0F172A" />
            <path d="M35 38 Q37.5 41 40 38.5 Q42.5 41 45 38" stroke={outline} strokeWidth="1.6" fill="none" />
          </g>
        )}

        {/* #02 BULBASAUR */}
        {pokemonId === 'bulbasaur' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Layered Onion Bulb */}
            <path d="M23 35 C20 17, 36 9, 44 10 C51 11, 61 20, 58 37 Z" fill="#10B981" stroke={outline} strokeWidth="2" />
            <path d="M36 10 Q42 21 37 33 M44 10 Q48 22 50 35" stroke="#065F46" strokeWidth="1.8" />
            <path d="M35 12 Q40 8 46 11" stroke="#6EE7B7" strokeWidth="2" />
            {/* Body & Legs */}
            <ellipse cx="42" cy="49" rx="19" ry="14" fill="#34D399" stroke={outline} strokeWidth="2" />
            <rect x="24" y="55" width="7" height="12" rx="3" fill="#34D399" stroke={outline} strokeWidth="1.8" />
            <rect x="49" y="55" width="7" height="12" rx="3" fill="#34D399" stroke={outline} strokeWidth="1.8" />
            {/* Spots */}
            <path d="M47 45 L53 43 L54 49 Z" fill="#059669" />
            <circle cx="49" cy="54" r="2.5" fill="#059669" />
            {/* Ears & Head */}
            <path d="M20 35 L16 24 L27 30 Z" fill="#34D399" stroke={outline} strokeWidth="1.9" />
            <path d="M42 35 L46 24 L35 30 Z" fill="#34D399" stroke={outline} strokeWidth="1.9" />
            <ellipse cx="31" cy="43" rx="15" ry="12.5" fill="#6EE7B7" stroke={outline} strokeWidth="2" />
            {/* Anime Red Eyes */}
            <ellipse cx="25" cy="41" rx="3.4" ry="3.8" fill="#FFFFFF" stroke={outline} strokeWidth="1.3" />
            <ellipse cx="37" cy="41" rx="3.4" ry="3.8" fill="#FFFFFF" stroke={outline} strokeWidth="1.3" />
            <ellipse cx="25.4" cy="41.2" rx="2.1" ry="2.8" fill="#DC2626" />
            <ellipse cx="36.6" cy="41.2" rx="2.1" ry="2.8" fill="#DC2626" />
            <circle cx="24.5" cy="40" r="1" fill="#FFFFFF" />
            <circle cx="35.8" cy="40" r="1" fill="#FFFFFF" />
            {/* Grin */}
            <path d="M24 48 Q31 52 38 48" stroke={outline} strokeWidth="1.8" />
          </g>
        )}

        {/* #03 CHARMANDER */}
        {pokemonId === 'charmander' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Curved Tail + Glowing Flame */}
            <path d="M48 56 Q64 56 64 38" stroke="#FB923C" strokeWidth="6" />
            <path d="M48 56 Q64 56 64 38" stroke={outline} strokeWidth="2" fill="none" />
            <path d="M64 41 C58 34, 61 23, 66 19 C70 25, 73 34, 64 41 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.4" />
            <path d="M64 39 C61 34, 63 27, 66 25 C68 29, 69 34, 64 39 Z" fill="#FDE047" />
            {/* Body & Cream Belly */}
            <ellipse cx="39" cy="51" rx="14" ry="15" fill="#FB923C" stroke={outline} strokeWidth="2" />
            <ellipse cx="38" cy="53" rx="8.5" ry="11" fill="#FEF08A" />
            {/* Feet & Arms */}
            <ellipse cx="31" cy="66" rx="5.5" ry="3.2" fill="#FB923C" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="47" cy="66" rx="5.5" ry="3.2" fill="#FB923C" stroke={outline} strokeWidth="1.8" />
            <path d="M26 47 L18 52 L24 55" fill="#FB923C" stroke={outline} strokeWidth="1.8" />
            <path d="M52 47 L58 51 L52 55" fill="#FB923C" stroke={outline} strokeWidth="1.8" />
            {/* Head */}
            <ellipse cx="38" cy="30" rx="14.5" ry="13.5" fill="#FB923C" stroke={outline} strokeWidth="2" />
            <path d="M30 20 Q38 17 46 21" stroke="#FED7AA" strokeWidth="2.2" />
            {/* Teal-Blue Anime Eyes */}
            <ellipse cx="32" cy="29" rx="3" ry="3.8" fill="#0F172A" />
            <ellipse cx="44" cy="29" rx="3" ry="3.8" fill="#0F172A" />
            <ellipse cx="32" cy="30" rx="2" ry="2.2" fill="#0EA5E9" />
            <ellipse cx="44" cy="30" rx="2" ry="2.2" fill="#0EA5E9" />
            <circle cx="31" cy="27.8" r="1.2" fill="#FFFFFF" />
            <circle cx="43" cy="27.8" r="1.2" fill="#FFFFFF" />
            <path d="M33 36 Q38 39.5 43 36" stroke={outline} strokeWidth="1.8" />
          </g>
        )}

        {/* #04 SQUIRTLE */}
        {pokemonId === 'squirtle' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Curled Blue Squirrel Tail */}
            <path d="M51 56 C66 58, 70 40, 58 37 C52 36, 51 44, 56 45" fill="#38BDF8" stroke={outline} strokeWidth="2" />
            {/* Shell Back + Cream Front Plastron */}
            <ellipse cx="43" cy="50" rx="16" ry="16" fill="#92400E" stroke={outline} strokeWidth="2" />
            <ellipse cx="37" cy="51" rx="11.5" ry="13" fill="#FEF3C7" stroke={outline} strokeWidth="1.8" />
            <path d="M27 51 H47 M37 39 V63" stroke="#D97706" strokeWidth="1.2" opacity="0.65" />
            {/* Arms & Feet */}
            <path d="M26 46 L18 51 L24 55" fill="#38BDF8" stroke={outline} strokeWidth="1.8" />
            <path d="M49 46 L56 51 L50 55" fill="#38BDF8" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="30" cy="66" rx="5.5" ry="3.2" fill="#38BDF8" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="45" cy="66" rx="5.5" ry="3.2" fill="#38BDF8" stroke={outline} strokeWidth="1.8" />
            {/* Head */}
            <circle cx="36" cy="29" r="14" fill="#38BDF8" stroke={outline} strokeWidth="2" />
            <path d="M28 19 Q36 16 44 20" stroke="#BAE6FD" strokeWidth="2.2" />
            {/* Reddish-Brown Anime Eyes */}
            <ellipse cx="30" cy="28" rx="3" ry="3.8" fill="#7F1D1D" stroke={outline} strokeWidth="1.2" />
            <ellipse cx="42" cy="28" rx="3" ry="3.8" fill="#7F1D1D" stroke={outline} strokeWidth="1.2" />
            <circle cx="29" cy="26.8" r="1.3" fill="#FFFFFF" />
            <circle cx="41" cy="26.8" r="1.3" fill="#FFFFFF" />
            <path d="M30 35 Q36 39 42 35" stroke={outline} strokeWidth="1.8" />
          </g>
        )}

        {/* #05 EEVEE */}
        {pokemonId === 'eevee' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Bushy Cream-Tipped Tail */}
            <path d="M50 56 C67 52, 72 31, 61 25 C55 29, 51 39, 48 48 Z" fill="#D97706" stroke={outline} strokeWidth="2" />
            <path d="M61 25 C67 27, 68 35, 62 39 L57 35 Z" fill="#FEF3C7" />
            {/* Long Fox Ears */}
            <path d="M27 25 L13 6 L34 18 Z" fill="#D97706" stroke={outline} strokeWidth="2" />
            <path d="M20 12 L29 19 L25 22 Z" fill="#451A03" />
            <path d="M51 25 L65 6 L44 18 Z" fill="#D97706" stroke={outline} strokeWidth="2" />
            <path d="M58 12 L49 19 L53 22 Z" fill="#451A03" />
            {/* Body & Paws */}
            <ellipse cx="39" cy="54" rx="13" ry="12" fill="#D97706" stroke={outline} strokeWidth="2" />
            <ellipse cx="32" cy="65" rx="4.5" ry="3" fill="#D97706" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="46" cy="65" rx="4.5" ry="3" fill="#D97706" stroke={outline} strokeWidth="1.8" />
            {/* Fluffy Cream Collar */}
            <path d="M22 44 Q28 54 39 50 Q50 54 56 44 Q49 38 39 40 Q29 38 22 44 Z" fill="#FEF3C7" stroke={outline} strokeWidth="1.8" />
            {/* Head + Tuft */}
            <ellipse cx="39" cy="31" rx="14.5" ry="13" fill="#D97706" stroke={outline} strokeWidth="2" />
            <path d="M35 19 L39 13 L43 19" fill="#D97706" stroke={outline} strokeWidth="1.8" />
            {/* Large Sparkling Eyes */}
            <ellipse cx="33" cy="30" rx="3.2" ry="4" fill="#291509" />
            <ellipse cx="45" cy="30" rx="3.2" ry="4" fill="#291509" />
            <circle cx="32" cy="28.3" r="1.4" fill="#FFFFFF" />
            <circle cx="44" cy="28.3" r="1.4" fill="#FFFFFF" />
            <circle cx="34" cy="31.8" r="0.7" fill="#FFFFFF" />
            <circle cx="46" cy="31.8" r="0.7" fill="#FFFFFF" />
            <circle cx="39" cy="33.5" r="1.3" fill="#1E293B" />
            <path d="M36 36.5 Q39 39 42 36.5" stroke={outline} strokeWidth="1.5" />
          </g>
        )}

        {/* #06 LUCARIO */}
        {pokemonId === 'lucario' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Aura Tail & Rear Sensors */}
            <path d="M47 56 Q62 56 66 44" stroke="#2563EB" strokeWidth="5" />
            <path d="M28 29 L14 37 L24 36 Z" fill="#0F172A" stroke={outline} strokeWidth="1.6" />
            <path d="M52 29 L66 37 L56 36 Z" fill="#0F172A" stroke={outline} strokeWidth="1.6" />
            {/* Jackal Ears */}
            <path d="M30 22 L23 5 L37 17 Z" fill="#2563EB" stroke={outline} strokeWidth="2" />
            <path d="M50 22 L57 5 L43 17 Z" fill="#2563EB" stroke={outline} strokeWidth="2" />
            {/* Legs & Paws */}
            <path d="M30 57 L26 69 L34 69 L37 59 Z" fill="#0F172A" stroke={outline} strokeWidth="1.8" />
            <path d="M50 57 L54 69 L46 69 L43 59 Z" fill="#0F172A" stroke={outline} strokeWidth="1.8" />
            {/* Torso + Cream Fur */}
            <path d="M30 40 L28 59 L52 59 L50 40 Z" fill="#1D4ED8" stroke={outline} strokeWidth="2" />
            <path d="M33 41 L32 54 L48 54 L47 41 Z" fill="#FEF3C7" stroke={outline} strokeWidth="1.4" />
            {/* Chest Spike */}
            <polygon points="40,42 36,51 44,51" fill="#E2E8F0" stroke={outline} strokeWidth="1.5" />
            {/* Arms with Paw Spikes */}
            <path d="M30 42 L18 50 L22 55 L31 48" fill="#0F172A" stroke={outline} strokeWidth="1.8" />
            <path d="M50 42 L62 50 L58 55 L49 48" fill="#0F172A" stroke={outline} strokeWidth="1.8" />
            {/* Head + Black Aura Mask */}
            <ellipse cx="40" cy="28" rx="13" ry="12" fill="#2563EB" stroke={outline} strokeWidth="2" />
            <path d="M27 25 L40 31 L53 25 L50 33 L40 36 L30 33 Z" fill="#0F172A" />
            {/* Sharp Crimson Eyes */}
            <path d="M31 27 L37 29 L32 31 Z" fill="#EF4444" />
            <path d="M49 27 L43 29 L48 31 Z" fill="#EF4444" />
            <circle cx="33.5" cy="28.8" r="0.9" fill="#FFFFFF" />
            <circle cx="46.5" cy="28.8" r="0.9" fill="#FFFFFF" />
          </g>
        )}

        {/* #07 GENGAR */}
        {pokemonId === 'gengar' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Spiked Shadow Crest + Ears */}
            <path
              d="M21 29 L13 10 L30 20 L36 10 L40 19 L44 10 L50 20 L67 10 L59 29 Z"
              fill="#6D28D9"
              stroke="#1E1B4B"
              strokeWidth="2"
            />
            {/* Round Ghost Body + Stubby Arms/Legs */}
            <ellipse cx="26" cy="63" rx="6" ry="5" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2" />
            <ellipse cx="54" cy="63" rx="6" ry="5" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2" />
            <path d="M18 42 L11 50 L20 53" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2" />
            <path d="M62 42 L69 50 L60 53" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2" />
            <circle cx="40" cy="42" r="22" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2.2" />
            <path d="M27 26 Q40 20 52 27" stroke="#A78BFA" strokeWidth="2.5" opacity="0.6" />
            {/* Slanted Menacing Crimson Anime Eyes */}
            <path d="M24 33 L36 39 L26 43 Z" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="1.2" />
            <path d="M56 33 L44 39 L54 43 Z" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="1.2" />
            <circle cx="30" cy="38.5" r="1.4" fill="#FFFFFF" />
            <circle cx="50" cy="38.5" r="1.4" fill="#FFFFFF" />
            {/* Wide Segmented Tooth Grin */}
            <path d="M24 48 Q40 60 56 48 Q40 51 24 48 Z" fill="#F8FAFC" stroke="#1E1B4B" strokeWidth="1.8" />
            <path d="M31 49.5 V53.5 M40 50.5 V55 M49 49.5 V53.5" stroke="#1E1B4B" strokeWidth="1.4" />
          </g>
        )}

        {/* #08 GRENINJA */}
        {pokemonId === 'greninja' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Water Shuriken on Back */}
            <path d="M58 26 L63 14 L68 26 L77 31 L65 35 L60 45 L56 33 L47 29 Z" fill="#38BDF8" fillOpacity="0.85" stroke="#0284C7" strokeWidth="1.4" />
            {/* Ninja Head Fins & Yellow Horn Star */}
            <path d="M25 27 L10 15 L31 20 Z" fill="#1D4ED8" stroke={outline} strokeWidth="2" />
            <path d="M55 27 L70 15 L49 20 Z" fill="#1D4ED8" stroke={outline} strokeWidth="2" />
            <path d="M40 18 L40 6 L46 19 Z" fill="#FDE047" stroke={outline} strokeWidth="1.6" />
            {/* Frog Legs & Webbed Feet */}
            <path d="M31 58 L22 68 L33 68 L36 60 Z" fill="#1E40AF" stroke={outline} strokeWidth="1.8" />
            <path d="M49 58 L58 68 L47 68 L44 60 Z" fill="#1E40AF" stroke={outline} strokeWidth="1.8" />
            {/* Arms */}
            <path d="M31 45 L19 52 L24 56 L32 50" fill="#1D4ED8" stroke={outline} strokeWidth="1.8" />
            <path d="M49 45 L61 52 L56 56 L48 50" fill="#1D4ED8" stroke={outline} strokeWidth="1.8" />
            {/* Sleek Body */}
            <path d="M31 43 L29 60 L51 60 L49 43 Z" fill="#1E40AF" stroke={outline} strokeWidth="2" />
            <ellipse cx="40" cy="52" rx="6" ry="8" fill="#FEF08A" />
            {/* Head */}
            <ellipse cx="40" cy="30" rx="15" ry="13" fill="#1D4ED8" stroke={outline} strokeWidth="2" />
            {/* Iconic Flowing Pink Tongue Scarf */}
            <path d="M21 37 Q40 48 59 37 L67 48 L56 50 Q40 54 22 45 Z" fill="#F43F5E" stroke="#881337" strokeWidth="1.8" />
            {/* Sharp White Ninja Eyes */}
            <path d="M26 26 L36 29 L28 33 Z" fill="#F8FAFC" stroke={outline} strokeWidth="1.2" />
            <path d="M54 26 L44 29 L52 33 Z" fill="#F8FAFC" stroke={outline} strokeWidth="1.2" />
            <circle cx="31.5" cy="29.5" r="1.6" fill="#EF4444" />
            <circle cx="48.5" cy="29.5" r="1.6" fill="#EF4444" />
          </g>
        )}

        {/* #09 GARDEVOIR */}
        {pokemonId === 'gardevoir' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Flowing White Gown */}
            <path d="M33 38 L17 68 Q40 73 63 68 L47 38 Z" fill="#F8FAFC" stroke={outline} strokeWidth="2" />
            <path d="M31 44 L23 68 L36 69 L40 46 Z" fill="#10B981" fillOpacity="0.85" />
            {/* Slender Arms */}
            <path d="M33 41 L18 52" stroke="#10B981" strokeWidth="4" />
            <path d="M47 41 L62 52" stroke="#10B981" strokeWidth="4" />
            {/* Emerald Hair Helmet + Swoop */}
            <path d="M22 35 C21 15, 59 15, 58 35 L62 47 L52 43 L40 39 L28 43 L18 47 Z" fill="#10B981" stroke="#064E3B" strokeWidth="2" />
            {/* Face */}
            <circle cx="40" cy="31" r="11" fill="#F8FAFC" stroke="#064E3B" strokeWidth="1.8" />
            {/* Pink Chest Horn */}
            <polygon points="40,40 36,52 44,52" fill="#F43F5E" stroke="#881337" strokeWidth="1.5" />
            {/* Gentle Magenta Eyes */}
            <ellipse cx="35" cy="31" rx="2.4" ry="3" fill="#EC4899" />
            <ellipse cx="45" cy="31" rx="2.4" ry="3" fill="#EC4899" />
            <circle cx="34.3" cy="30" r="1" fill="#FFFFFF" />
            <circle cx="44.3" cy="30" r="1" fill="#FFFFFF" />
          </g>
        )}

        {/* #10 BLAZIKEN */}
        {pokemonId === 'blaziken' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Golden V-Crest */}
            <path d="M40 24 L21 5 L35 20 L40 9 L45 20 L59 5 Z" fill="#FACC15" stroke="#9A3412" strokeWidth="1.8" />
            {/* Feathered Legs & Talons */}
            <path d="M32 58 L26 68 L35 68 L37 60 Z" fill="#DC2626" stroke={outline} strokeWidth="1.8" />
            <path d="M48 58 L54 68 L45 68 L43 60 Z" fill="#DC2626" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="29" cy="68" rx="4" ry="2.2" fill="#FACC15" stroke={outline} strokeWidth="1.4" />
            <ellipse cx="51" cy="68" rx="4" ry="2.2" fill="#FACC15" stroke={outline} strokeWidth="1.4" />
            {/* Creamy Feathered Mane */}
            <path d="M21 35 L16 51 L29 47 L40 53 L51 47 L64 51 L59 35 Z" fill="#FEF3C7" stroke="#9A3412" strokeWidth="1.8" />
            {/* Muscular Crimson Torso & Flaming Wrists */}
            <path d="M31 46 L30 61 L50 61 L49 46 Z" fill="#DC2626" stroke={outline} strokeWidth="2" />
            <path d="M24 48 L14 55 L19 60" stroke="#F97316" strokeWidth="4.5" />
            <path d="M56 48 L66 55 L61 60" stroke="#F97316" strokeWidth="4.5" />
            {/* Head & Beak */}
            <ellipse cx="40" cy="31" rx="13" ry="12" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
            <polygon points="40,32 35.5,39 44.5,39" fill="#FACC15" stroke="#9A3412" strokeWidth="1.2" />
            {/* Fierce Cyan Eyes */}
            <path d="M29 27 L37 30 L30 32 Z" fill="#38BDF8" />
            <path d="M51 27 L43 30 L50 32 Z" fill="#38BDF8" />
            <circle cx="32.5" cy="29.5" r="0.9" fill="#FFFFFF" />
            <circle cx="47.5" cy="29.5" r="0.9" fill="#FFFFFF" />
          </g>
        )}

        {/* #11 CHARIZARD */}
        {pokemonId === 'charizard' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Large Dragon Wings with Teal Membrane */}
            <path d="M27 36 L5 13 L12 43 L28 45 Z" fill="#0F766E" stroke={outline} strokeWidth="2" />
            <path d="M53 36 L75 13 L68 43 L52 45 Z" fill="#0F766E" stroke={outline} strokeWidth="2" />
            <path d="M5 13 L25 32 M75 13 L55 32" stroke="#EA580C" strokeWidth="2.8" />
            {/* Tail Flame */}
            <path d="M54 58 Q68 57 69 44" stroke="#EA580C" strokeWidth="5" />
            <path d="M69 47 C64 40, 67 30, 72 28 C75 34, 76 42, 69 47 Z" fill="#EF4444" />
            <circle cx="70.5" cy="39" r="3" fill="#FDE047" />
            {/* Dragon Horns */}
            <path d="M31 20 L23 7 L36 17 Z" fill="#EA580C" stroke={outline} strokeWidth="1.8" />
            <path d="M49 20 L57 7 L44 17 Z" fill="#EA580C" stroke={outline} strokeWidth="1.8" />
            {/* Clawed Feet & Arms */}
            <ellipse cx="30" cy="66" rx="6" ry="3.4" fill="#EA580C" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="50" cy="66" rx="6" ry="3.4" fill="#EA580C" stroke={outline} strokeWidth="1.8" />
            <path d="M26 47 L17 53 L23 57" fill="#EA580C" stroke={outline} strokeWidth="1.8" />
            <path d="M54 47 L63 53 L57 57" fill="#EA580C" stroke={outline} strokeWidth="1.8" />
            {/* Body & Cream Belly */}
            <ellipse cx="40" cy="51" rx="15" ry="15" fill="#EA580C" stroke={outline} strokeWidth="2" />
            <ellipse cx="40" cy="54" rx="9" ry="11" fill="#FEF08A" />
            {/* Dragon Snout Head */}
            <ellipse cx="40" cy="30" rx="14" ry="13" fill="#EA580C" stroke={outline} strokeWidth="2" />
            <path d="M31 35 Q40 40 49 35" stroke={outline} strokeWidth="1.8" />
            {/* Fierce Blue-Teal Eyes */}
            <path d="M29 26 L37 29 L30 31 Z" fill="#38BDF8" />
            <path d="M51 26 L43 29 L50 31 Z" fill="#38BDF8" />
            <circle cx="32" cy="28.5" r="1" fill="#FFFFFF" />
            <circle cx="48" cy="28.5" r="1" fill="#FFFFFF" />
          </g>
        )}

        {/* #12 DRAGONITE */}
        {pokemonId === 'dragonite' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Teal Wings */}
            <path d="M25 38 L8 22 L13 46 Z" fill="#0D9488" stroke={outline} strokeWidth="2" />
            <path d="M55 38 L72 22 L67 46 Z" fill="#0D9488" stroke={outline} strokeWidth="2" />
            {/* Curled Antennae + Horn */}
            <path d="M34 18 Q28 7 22 10" stroke="#F59E0B" strokeWidth="3" />
            <path d="M46 18 Q52 7 58 10" stroke="#F59E0B" strokeWidth="3" />
            <polygon points="40,11 37.5,19 42.5,19" fill="#FEF3C7" stroke={outline} strokeWidth="1.2" />
            {/* Arms & Feet */}
            <ellipse cx="30" cy="66" rx="6" ry="3.4" fill="#F59E0B" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="50" cy="66" rx="6" ry="3.4" fill="#F59E0B" stroke={outline} strokeWidth="1.8" />
            <path d="M24 47 L17 53 L24 56" fill="#F59E0B" stroke={outline} strokeWidth="1.8" />
            <path d="M56 47 L63 53 L56 56" fill="#F59E0B" stroke={outline} strokeWidth="1.8" />
            {/* Plump Friendly Dragon Body */}
            <ellipse cx="40" cy="50" rx="17" ry="15.5" fill="#F59E0B" stroke={outline} strokeWidth="2" />
            <ellipse cx="40" cy="53" rx="11" ry="11" fill="#FEF3C7" />
            <path d="M30 48 H50 M29 55 H51" stroke="#D97706" strokeWidth="1.2" opacity="0.6" />
            {/* Head */}
            <ellipse cx="40" cy="29" rx="14" ry="12.5" fill="#F59E0B" stroke={outline} strokeWidth="2" />
            <ellipse cx="34" cy="28" rx="2.6" ry="3.4" fill="#0F172A" />
            <ellipse cx="46" cy="28" rx="2.6" ry="3.4" fill="#0F172A" />
            <circle cx="33" cy="26.8" r="1.2" fill="#FFFFFF" />
            <circle cx="45" cy="26.8" r="1.2" fill="#FFFFFF" />
            <path d="M34 34 Q40 38 46 34" stroke={outline} strokeWidth="1.7" />
          </g>
        )}

        {/* #13 TYRANITAR */}
        {pokemonId === 'tyranitar' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Armored Spikes */}
            <path d="M25 22 L19 7 L32 16 L40 6 L48 16 L61 7 L55 22 Z" fill="#65A30D" stroke={outline} strokeWidth="2" />
            {/* Heavy Clawed Feet & Arms */}
            <ellipse cx="28" cy="67" rx="7" ry="3.6" fill="#4D7C0F" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="52" cy="67" rx="7" ry="3.6" fill="#4D7C0F" stroke={outline} strokeWidth="1.8" />
            <path d="M22 45 L12 52 L19 57" fill="#4D7C0F" stroke={outline} strokeWidth="1.8" />
            <path d="M58 45 L68 52 L61 57" fill="#4D7C0F" stroke={outline} strokeWidth="1.8" />
            {/* Heavy Kaiju Body */}
            <path d="M22 41 L20 65 L60 65 L58 41 Z" fill="#4D7C0F" stroke={outline} strokeWidth="2.2" />
            {/* Dark Slate Chest Diamond */}
            <polygon points="40,42 29,54 40,64 51,54" fill="#1E293B" stroke={outline} strokeWidth="1.8" />
            {/* Head & Jaw */}
            <ellipse cx="40" cy="30" rx="16" ry="13" fill="#65A30D" stroke={outline} strokeWidth="2" />
            <path d="M27 33 L35 37 L45 37 L53 33" stroke={outline} strokeWidth="2" />
            {/* Crimson Eyes */}
            <path d="M27 26 L36 29 L29 31 Z" fill="#EF4444" />
            <path d="M53 26 L44 29 L51 31 Z" fill="#EF4444" />
            <circle cx="31" cy="28.5" r="0.9" fill="#FFFFFF" />
            <circle cx="49" cy="28.5" r="0.9" fill="#FFFFFF" />
          </g>
        )}

        {/* #14 METAGROSS */}
        {pokemonId === 'metagross' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Four Heavy Titanium Legs */}
            <path d="M21 34 L8 22 L14 38 Z" fill="#60A5FA" stroke={outline} strokeWidth="2" />
            <path d="M59 34 L72 22 L66 38 Z" fill="#60A5FA" stroke={outline} strokeWidth="2" />
            <path d="M21 48 L8 64 L19 56 Z" fill="#60A5FA" stroke={outline} strokeWidth="2" />
            <path d="M59 48 L72 64 L61 56 Z" fill="#60A5FA" stroke={outline} strokeWidth="2" />
            {/* Steel Disc Chassis */}
            <ellipse cx="40" cy="42" rx="22" ry="19" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.4" />
            <path d="M26 28 Q40 22 54 28" stroke="#93C5FD" strokeWidth="2.5" opacity="0.65" />
            {/* Iconic Silver Metallic X-Plate */}
            <path d="M24 27 L56 57 M56 27 L24 57" stroke="#E2E8F0" strokeWidth="6" />
            <path d="M24 27 L56 57 M56 27 L24 57" stroke="#94A3B8" strokeWidth="1.5" />
            {/* Glowing Red Optical Sensors */}
            <circle cx="29" cy="41" r="3.4" fill="#EF4444" stroke={outline} strokeWidth="1.2" />
            <circle cx="51" cy="41" r="3.4" fill="#EF4444" stroke={outline} strokeWidth="1.2" />
            <circle cx="28" cy="40" r="1" fill="#FFFFFF" />
            <circle cx="50" cy="40" r="1" fill="#FFFFFF" />
          </g>
        )}

        {/* #15 GARCHOMP */}
        {pokemonId === 'garchomp' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Dorsal Fin & Scythe Arms */}
            <path d="M24 44 L8 36 L18 52 Z" fill="#1E40AF" stroke={outline} strokeWidth="2" />
            <path d="M56 44 L72 36 L62 52 Z" fill="#1E40AF" stroke={outline} strokeWidth="2" />
            {/* Hammerhead Jet Turbines */}
            <path d="M26 24 L8 17 L16 32 Z" fill="#1D4ED8" stroke={outline} strokeWidth="2" />
            <path d="M54 24 L72 17 L64 32 Z" fill="#1D4ED8" stroke={outline} strokeWidth="2" />
            <path d="M40 19 L40 6 L47 20 Z" fill="#1D4ED8" stroke={outline} strokeWidth="1.8" />
            {/* Clawed Legs */}
            <ellipse cx="30" cy="67" rx="6" ry="3.2" fill="#1E40AF" stroke={outline} strokeWidth="1.8" />
            <ellipse cx="50" cy="67" rx="6" ry="3.2" fill="#1E40AF" stroke={outline} strokeWidth="1.8" />
            {/* Body + Crimson & Gold Crest */}
            <path d="M27 40 L25 64 L55 64 L53 40 Z" fill="#1D4ED8" stroke={outline} strokeWidth="2" />
            <path d="M31 43 L40 62 L49 43 Z" fill="#DC2626" />
            <polygon points="40,46 37,51 43,51" fill="#FACC15" />
            {/* Head */}
            <ellipse cx="40" cy="29" rx="14" ry="12" fill="#1D4ED8" stroke={outline} strokeWidth="2" />
            <path d="M29 33 Q40 38 51 33" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M30 25 L37 28 L31 30 Z" fill="#FACC15" />
            <path d="M50 25 L43 28 L49 30 Z" fill="#FACC15" />
          </g>
        )}

        {/* #16 ZAPDOS */}
        {pokemonId === 'zapdos' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Jagged Electric Wings */}
            <path d="M31 41 L5 18 L17 31 L6 40 L20 45 L11 52 L29 49 Z" fill="#FDE047" stroke={outline} strokeWidth="2" />
            <path d="M49 41 L75 18 L63 31 L74 40 L60 45 L69 52 L51 49 Z" fill="#FDE047" stroke={outline} strokeWidth="2" />
            <path d="M26 39 L12 26 M54 39 L68 26" stroke="#0F172A" strokeWidth="2" />
            {/* Talon Feet */}
            <path d="M33 56 L29 66 L36 66 M47 56 L51 66 L44 66" stroke="#EA580C" strokeWidth="3" />
            {/* Crown Spikes */}
            <path d="M28 24 L25 9 L35 19 L40 7 L45 19 L55 9 L52 24 Z" fill="#FACC15" stroke={outline} strokeWidth="1.8" />
            {/* Bird Body */}
            <ellipse cx="40" cy="43" rx="14" ry="15" fill="#FDE047" stroke={outline} strokeWidth="2" />
            <polygon points="40,39 34,50 46,50" fill="#EA580C" stroke={outline} strokeWidth="1.4" />
            <path d="M30 33 L37 36 L31 38 Z" fill="#0F172A" />
            <path d="M50 33 L43 36 L49 38 Z" fill="#0F172A" />
            <circle cx="33" cy="35.5" r="1" fill="#FFFFFF" />
            <circle cx="47" cy="35.5" r="1" fill="#FFFFFF" />
          </g>
        )}

        {/* #17 DARKRAI */}
        {pokemonId === 'darkrai' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Tattered Shadow Cloak */}
            <path d="M24 44 L14 68 L28 60 L35 70 L40 61 L46 70 L52 60 L66 68 L56 44 Z" fill="#1E293B" stroke={outline} strokeWidth="2" />
            {/* Clawed Shadow Arms */}
            <path d="M25 46 L14 50 L18 55" stroke="#0F172A" strokeWidth="3.5" />
            <path d="M55 46 L66 50 L62 55" stroke="#0F172A" strokeWidth="3.5" />
            {/* Crimson Jagged Collar */}
            <path d="M23 43 L30 35 L40 44 L50 35 L57 43 L49 52 L40 47 L31 52 Z" fill="#DC2626" stroke="#450A0A" strokeWidth="1.6" />
            {/* Dark Head + Billowing White Hair Plume */}
            <circle cx="40" cy="30" r="14" fill="#0F172A" stroke={outline} strokeWidth="2" />
            <path d="M24 27 C20 12, 42 5, 58 14 C55 21, 46 25, 36 27 L31 35 Z" fill="#F8FAFC" stroke={outline} strokeWidth="1.8" />
            {/* Piercing Cyan-Blue Eye */}
            <ellipse cx="45" cy="31" rx="3.4" ry="3.8" fill="#38BDF8" />
            <circle cx="45" cy="31" r="1.4" fill="#FFFFFF" />
          </g>
        )}

        {/* #18 MEWTWO */}
        {pokemonId === 'mewtwo' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Psychic Halo */}
            <circle cx="40" cy="38" r="28" stroke="#A855F7" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.7" />
            {/* Long Purple Tail */}
            <path d="M44 58 Q65 62 67 42 Q68 32 61 30" stroke="#9333EA" strokeWidth="5.5" fill="none" />
            {/* Three-Toed Feet & Slender Arms */}
            <ellipse cx="30" cy="67" rx="5.5" ry="2.8" fill="#F3E8FF" stroke="#6B21A8" strokeWidth="1.8" />
            <ellipse cx="50" cy="67" rx="5.5" ry="2.8" fill="#F3E8FF" stroke="#6B21A8" strokeWidth="1.8" />
            <path d="M32 42 L20 49 L23 53" stroke="#E9D5FF" strokeWidth="3.5" />
            <path d="M48 42 L60 49 L57 53" stroke="#E9D5FF" strokeWidth="3.5" />
            {/* Slender Body + Purple Chestplate */}
            <path d="M32 39 L30 65 L38 66 L42 66 L50 65 L48 39 Z" fill="#F3E8FF" stroke="#6B21A8" strokeWidth="2" />
            <ellipse cx="40" cy="54" rx="7" ry="10" fill="#9333EA" />
            <path d="M35 37 Q40 44 45 37" stroke="#A855F7" strokeWidth="2.8" />
            {/* Feline Horns */}
            <path d="M30 22 L24 9 L36 18 Z" fill="#E9D5FF" stroke="#6B21A8" strokeWidth="1.8" />
            <path d="M50 22 L56 9 L44 18 Z" fill="#E9D5FF" stroke="#6B21A8" strokeWidth="1.8" />
            {/* Head & Piercing Psychic Eyes */}
            <ellipse cx="40" cy="28" rx="12" ry="11" fill="#F3E8FF" stroke="#6B21A8" strokeWidth="2" />
            <path d="M30 26 L38 29 L31 31 Z" fill="#9333EA" />
            <path d="M50 26 L42 29 L49 31 Z" fill="#9333EA" />
            <circle cx="33" cy="28.5" r="0.9" fill="#FFFFFF" />
            <circle cx="47" cy="28.5" r="0.9" fill="#FFFFFF" />
          </g>
        )}

        {/* #19 RAYQUAZA */}
        {pokemonId === 'rayquaza' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Serpentine Emerald Coils + Clawed Arms */}
            <path d="M18 59 C20 45, 58 45, 62 60" stroke="#059669" strokeWidth="11" fill="none" />
            <path d="M18 59 C20 45, 58 45, 62 60" stroke="#064E3B" strokeWidth="2" fill="none" />
            <path d="M27 49 L19 56 M53 49 L61 56" stroke="#10B981" strokeWidth="3.5" />
            <circle cx="29" cy="51" r="2.5" stroke="#FACC15" strokeWidth="1.6" />
            <circle cx="51" cy="51" r="2.5" stroke="#FACC15" strokeWidth="1.6" />
            {/* Sky Dragon Head Crests */}
            <path d="M27 25 L10 12 L31 19 Z" fill="#10B981" stroke="#064E3B" strokeWidth="1.8" />
            <path d="M53 25 L70 12 L49 19 Z" fill="#10B981" stroke="#064E3B" strokeWidth="1.8" />
            <path d="M25 36 L12 45 L29 41 Z" fill="#10B981" stroke="#064E3B" strokeWidth="1.6" />
            <path d="M55 36 L68 45 L51 41 Z" fill="#10B981" stroke="#064E3B" strokeWidth="1.6" />
            {/* Dragon Head */}
            <ellipse cx="40" cy="31" rx="15" ry="13.5" fill="#10B981" stroke="#064E3B" strokeWidth="2.2" />
            <circle cx="40" cy="22" r="3.2" stroke="#FACC15" strokeWidth="2" />
            {/* Fierce Gold Eyes & Crimson Jaw */}
            <path d="M28 29 L37 32 L30 34 Z" fill="#FACC15" />
            <path d="M52 29 L43 32 L50 34 Z" fill="#FACC15" />
            <path d="M29 38 Q40 43 51 38" stroke="#F43F5E" strokeWidth="3" />
          </g>
        )}

        {/* #20 ARCEUS */}
        {pokemonId === 'arceus' && (
          <g strokeLinejoin="round" strokeLinecap="round">
            {/* Golden Creation Wheel with 4 Emerald Gems */}
            <circle cx="40" cy="40" r="27" stroke="#F59E0B" strokeWidth="3.5" strokeDasharray="10 4" />
            <circle cx="40" cy="13" r="3" fill="#34D399" stroke="#064E3B" strokeWidth="1" />
            <circle cx="67" cy="40" r="3" fill="#34D399" stroke="#064E3B" strokeWidth="1" />
            <circle cx="13" cy="40" r="3" fill="#34D399" stroke="#064E3B" strokeWidth="1" />
            <circle cx="40" cy="67" r="3" fill="#34D399" stroke="#064E3B" strokeWidth="1" />
            {/* Four Noble Golden-Hooved Legs */}
            <path d="M31 55 L25 67 L30 67 L35 58 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="1.8" />
            <path d="M49 55 L55 67 L50 67 L45 58 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="1.8" />
            <path d="M35 58 L33 68 L37 68 L39 59 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
            <path d="M45 58 L47 68 L43 68 L41 59 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
            {/* Radiant White Body */}
            <path d="M32 39 L30 58 L50 58 L48 39 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            <ellipse cx="40" cy="48" rx="7" ry="6" fill="#334155" />
            {/* Noble Head + Crest */}
            <path d="M40 14 L30 27 L40 24 L50 27 Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
            <ellipse cx="40" cy="31" rx="12" ry="11" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            {/* Crimson & Emerald Mythic Eyes */}
            <ellipse cx="34.5" cy="31" rx="2.6" ry="3" fill="#EF4444" />
            <ellipse cx="45.5" cy="31" rx="2.6" ry="3" fill="#EF4444" />
            <circle cx="34" cy="30" r="1" fill="#FFFFFF" />
            <circle cx="45" cy="30" r="1" fill="#FFFFFF" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const ItemIcon: React.FC<{
  id: string;
  size?: number;
  color?: string;
  isMega?: boolean;
}> = ({ id, size = 24, color = '#FACC15', isMega = false }) => {
  const sigKind = id.startsWith('sig_') ? id.slice(4) : null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="overflow-visible"
    >
      {/* Ambient Radial Backing */}
      <circle cx="32" cy="32" r="27" fill={color} fillOpacity={isMega ? '0.24' : '0.14'} />
      <circle
        cx="32"
        cy="32"
        r="27"
        stroke={isMega ? '#FACC15' : color}
        strokeOpacity={isMega ? '0.9' : '0.45'}
        strokeWidth={isMega ? '2.5' : '1.5'}
        strokeDasharray={isMega ? '6 3' : undefined}
      />

      {/* Shared Weapons */}
      {id === 'boomerang' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M12 45 C14 22, 30 12, 52 14 C38 22, 30 33, 25 52 Z" fill={color} stroke="#0F172A" strokeWidth="2.4" />
          <path d="M22 25 C28 19, 37 17, 45 17" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.8" />
          <circle cx="29" cy="29" r="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <path d="M14 22 Q20 14 31 12" stroke={color} strokeWidth="2" strokeDasharray="3 3" opacity="0.7" />
        </g>
      )}

      {id === 'rockets' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Exhaust Flame */}
          <path d="M26 45 L32 58 L38 45 Z" fill="#FACC15" />
          <path d="M29 45 L32 53 L35 45 Z" fill="#FFFFFF" />
          {/* Side Pods */}
          <path d="M21 31 L14 42 L23 41 Z" fill="#E11D48" stroke="#0F172A" strokeWidth="2" />
          <path d="M43 31 L50 42 L41 41 Z" fill="#E11D48" stroke="#0F172A" strokeWidth="2" />
          {/* Rocket Fuselage */}
          <path d="M32 9 C24 18, 22 30, 23 44 H41 C42 30, 40 18, 32 9 Z" fill={color} stroke="#0F172A" strokeWidth="2.4" />
          <path d="M29 14 L32 10 L35 14" stroke="#FFFFFF" strokeWidth="2.2" />
          <circle cx="32" cy="27" r="4.5" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2" />
        </g>
      )}

      {id === 'orbital_blades' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="32" cy="32" r="21" stroke={color} strokeWidth="2.2" strokeDasharray="5 4" opacity="0.75" />
          {[0, 90, 180, 270].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 32 32)`}>
              <path d="M32 7 Q42 18 35 28 L32 23 L26 25 Z" fill={color} stroke="#0F172A" strokeWidth="1.8" />
              <path d="M32 9 Q37 16 34 22" stroke="#FFFFFF" strokeWidth="1.5" />
            </g>
          ))}
          <circle cx="32" cy="32" r="6.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}

      {id === 'sky_thunder' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Glowing Sword Slash Arc */}
          <path d="M12 40 C16 18, 34 11, 52 17" stroke={color} strokeWidth="5.5" opacity="0.85" />
          <path d="M15 38 C19 20, 35 14, 49 18" stroke="#FFFFFF" strokeWidth="2.2" />
          {/* Sacred Sword Blade */}
          <g transform="rotate(38 32 32)">
            <path d="M32 8 L37 17 V39 H27 V17 Z" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2" />
            <path d="M32 10 V38" stroke={color} strokeWidth="2.4" />
            <rect x="23" y="39" width="18" height="4.5" rx="2" fill={color} stroke="#0F172A" strokeWidth="1.8" />
            <rect x="29.5" y="43.5" width="5" height="9" rx="1.5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.6" />
          </g>
        </g>
      )}

      {id === 'magma_flask' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Cork & Neck */}
          <rect x="27" y="9" width="10" height="6" rx="2" fill="#FDE047" stroke="#0F172A" strokeWidth="2" />
          <path d="M25 14 H39 V22 L50 40 C52 46, 47 54, 32 54 C17 54, 12 46, 14 40 L25 22 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2.4" />
          {/* Glowing Lava Liquid */}
          <path d="M17 38 C24 35, 39 42, 47 38 L48 41 C50 46, 45 51, 32 51 C19 51, 14 46, 16 41 Z" fill={color} />
          <circle cx="27" cy="44" r="2.5" fill="#FEF08A" />
          <circle cx="38" cy="42" r="1.8" fill="#FEF08A" />
          <path d="M22 28 L19 36" stroke="#FFFFFF" strokeWidth="2" opacity="0.6" />
        </g>
      )}

      {id === 'twin_laser' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M11 23 H46 L54 23" stroke={color} strokeWidth="6" />
          <path d="M11 23 H52" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M11 41 H46 L54 41" stroke={color} strokeWidth="6" />
          <path d="M11 41 H52" stroke="#FFFFFF" strokeWidth="2.4" />
          <rect x="10" y="17" width="12" height="12" rx="3" fill="#1E293B" stroke={color} strokeWidth="2" />
          <rect x="10" y="35" width="12" height="12" rx="3" fill="#1E293B" stroke={color} strokeWidth="2" />
          <circle cx="52" cy="23" r="4" fill="#FFFFFF" />
          <circle cx="52" cy="41" r="4" fill="#FFFFFF" />
        </g>
      )}

      {id === 'cluster_bomb' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Fuse spark */}
          <path d="M41 16 Q47 10 51 14" stroke="#FDE047" strokeWidth="2.5" />
          <polygon points="52,9 54,14 59,14 55,17 56,22 52,19 48,22 49,17 45,14 50,14" fill="#FACC15" />
          {/* Voltorb Bomb sphere */}
          <circle cx="31" cy="35" r="17" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.4" />
          <path d="M14 35 A17 17 0 0 1 48 35 Z" fill={color} stroke="#0F172A" strokeWidth="2.2" />
          <path d="M14 35 H48" stroke="#0F172A" strokeWidth="2.2" />
          {/* Angry anime bomb eyes */}
          <path d="M22 28 L28 31 L22 33 Z" fill="#0F172A" />
          <path d="M40 28 L34 31 L40 33 Z" fill="#0F172A" />
          <circle cx="25" cy="30" r="1.2" fill="#FFFFFF" />
          <circle cx="37" cy="30" r="1.2" fill="#FFFFFF" />
        </g>
      )}

      {id === 'mini_attacker' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Cute mini striker buddy */}
          <path d="M20 24 L15 11 L26 19 Z" fill={color} stroke="#0F172A" strokeWidth="2" />
          <path d="M44 24 L49 11 L38 19 Z" fill={color} stroke="#0F172A" strokeWidth="2" />
          <path d="M15 11 L19 15 L17 18 Z" fill="#0F172A" />
          <path d="M49 11 L45 15 L47 18 Z" fill="#0F172A" />
          <circle cx="32" cy="34" r="15" fill={color} stroke="#0F172A" strokeWidth="2.4" />
          <circle cx="24" cy="37" r="3" fill="#EF4444" />
          <circle cx="40" cy="37" r="3" fill="#EF4444" />
          <circle cx="27" cy="32" r="2.3" fill="#0F172A" />
          <circle cx="37" cy="32" r="2.3" fill="#0F172A" />
          <circle cx="26.3" cy="31.3" r="0.9" fill="#FFFFFF" />
          <circle cx="36.3" cy="31.3" r="0.9" fill="#FFFFFF" />
          {/* Orbiting attack spark */}
          <path d="M51 22 L56 26 L51 30 L49 26 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
        </g>
      )}

      {id === 'plasma_whip' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M13 46 C15 24, 31 13, 52 16 C40 24, 33 34, 27 49 C22 44, 18 44, 13 46 Z" fill={color} stroke="#0F172A" strokeWidth="2.2" />
          <path d="M18 41 C22 25, 34 18, 49 19" stroke="#FFFFFF" strokeWidth="2.6" />
          <path d="M13 31 Q26 11 50 13" stroke={color} strokeWidth="2" strokeDasharray="4 3" opacity="0.8" />
        </g>
      )}

      {id === 'frost_nova_orb' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Cute Snorunt-inspired Cryo Buddy Pokémon */}
          <path d="M32 11 L49 48 H15 Z" fill="#FDE047" stroke="#0F172A" strokeWidth="2.2" />
          <path d="M32 16 L43 45 H21 Z" fill={color} stroke="#0F172A" strokeWidth="1.6" />
          {/* Inner dark face & cute icy eyes */}
          <ellipse cx="32" cy="33" rx="9" ry="7.5" fill="#0F172A" />
          <circle cx="28.5" cy="32" r="2" fill="#E0F2FE" />
          <circle cx="35.5" cy="32" r="2" fill="#E0F2FE" />
          <circle cx="28" cy="31.5" r="0.8" fill="#FFFFFF" />
          <circle cx="35" cy="31.5" r="0.8" fill="#FFFFFF" />
          {/* Cryo projectile crystal */}
          <polygon points="52,18 57,24 52,30 47,24" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.8" />
        </g>
      )}

      {/* Shield & Passive Items */}
      {id === 'forcefield' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Mirror Coat Prism reflecting an incoming bolt */}
          <polygon points="32,8 48,22 44,50 32,56 20,50 16,22" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="2.6" />
          <polygon points="32,14 42,24 39,46 32,50 25,46 22,24" fill="#FFFFFF" fillOpacity="0.32" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M8 22 L25 31 L10 42" stroke="#FDE047" strokeWidth="2.8" fill="none" />
          <polygon points="8,41 15,39 11,46" fill="#FDE047" />
        </g>
      )}

      {id === 'aegis_bubble' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Iconic Substitute Plush Decoy Doll */}
          <path d="M21 18 L15 9 L26 15 Z" fill={color} stroke="#0F172A" strokeWidth="2" />
          <path d="M43 18 L49 9 L38 15 Z" fill={color} stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="32" cy="34" rx="16" ry="17" fill={color} stroke="#0F172A" strokeWidth="2.4" />
          <ellipse cx="32" cy="40" rx="9.5" ry="8" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="26" cy="27" r="2.2" fill="#0F172A" />
          <circle cx="38" cy="27" r="2.2" fill="#0F172A" />
          <path d="M27 32 Q32 36 37 32" stroke="#0F172A" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'repulsor_pulse' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Wobbuffet Counter Stance & Retaliation Wave */}
          <path d="M20 48 C18 28, 22 14, 32 14 C42 14, 46 28, 44 48 Z" fill={color} stroke="#0F172A" strokeWidth="2.3" />
          <path d="M25 26 L29 29 L25 31 M39 26 L35 29 L39 31" stroke="#0F172A" strokeWidth="2" fill="none" />
          <path d="M27 36 Q32 33 37 36" stroke="#0F172A" strokeWidth="2" fill="none" />
          {/* Counter Impact Arc */}
          <path d="M12 18 Q5 32 12 46" stroke="#FDE047" strokeWidth="2.8" fill="none" />
          <path d="M52 18 Q59 32 52 46" stroke="#FDE047" strokeWidth="2.8" fill="none" />
        </g>
      )}

      {id === 'titan_armor' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="32,7 55,18 51,48 32,57 13,48 9,18" fill="#334155" stroke={color} strokeWidth="3.4" />
          <polygon points="32,14 48,22 45,44 32,51 19,44 16,22" fill={color} fillOpacity="0.4" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M32 16 V49 M18 29 H46" stroke="#FFFFFF" strokeWidth="2.8" opacity="0.9" />
        </g>
      )}

      {id === 'magnet_overclock' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M19 16 V34 C19 42.5, 24.5 49, 32 49 C39.5 49, 45 42.5, 45 34 V16"
            stroke={color}
            strokeWidth="8"
          />
          <rect x="15" y="13" width="8" height="8" rx="1.5" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.8" />
          <rect x="41" y="13" width="8" height="8" rx="1.5" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.8" />
          <path d="M32 15 L27 25 H33 L30 35 L38 23 H32 Z" fill="#FACC15" stroke="#0F172A" strokeWidth="1.4" />
        </g>
      )}

      {id === 'mini_guardian' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Halo shield ring */}
          <ellipse cx="32" cy="14" rx="11" ry="3.5" stroke="#FDE047" strokeWidth="2.2" />
          {/* Mini Togepi-inspired guardian shell */}
          <path d="M22 25 L26 17 L30 23 L34 16 L38 23 L42 18 L43 27 Z" fill="#FEF3C7" stroke="#0F172A" strokeWidth="2" />
          <path d="M18 32 C18 46, 24 52, 32 52 C40 52, 46 46, 46 32 L40 35 L36 30 L32 36 L28 30 L24 35 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="27" cy="27" r="2" fill="#0F172A" />
          <circle cx="37" cy="27" r="2" fill="#0F172A" />
          <path d="M25 41 L29 45 L33 41" fill="#EF4444" stroke="#0F172A" strokeWidth="1.2" />
          <path d="M36 42 L39 45 L42 41" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.2" />
        </g>
      )}

      {id === 'thorn_spire' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 32 32)`}>
              <polygon points="32,7 36,19 28,19" fill={color} stroke="#0F172A" strokeWidth="1.6" />
            </g>
          ))}
          <circle cx="32" cy="32" r="13" fill="#1E293B" stroke={color} strokeWidth="2.5" />
          <circle cx="27" cy="32" r="2.2" fill="#FACC15" />
          <circle cx="37" cy="32" r="2.2" fill="#FACC15" />
        </g>
      )}

      {id === 'chrono_frost_aura' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Jagged Glacier Iceberg Pillars */}
          <polygon points="15,49 12,26 21,16 27,28 25,49" fill={color} stroke="#0F172A" strokeWidth="2" />
          <polygon points="40,49 38,24 46,15 53,27 49,49" fill={color} stroke="#0F172A" strokeWidth="2" />
          <polygon points="24,52 24,20 33,9 42,22 40,52" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2.2" />
          <path d="M33 9 L35 30 L32 50" stroke="#7DD3FC" strokeWidth="2" />
        </g>
      )}

      {id === 'vampiric_siphon' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Comfey Floral Rescue Blossom Wreath */}
          <circle cx="32" cy="32" r="16" stroke="#4ADE80" strokeWidth="4" fill="none" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 32 32)`}>
              <circle cx="32" cy="14" r="5.5" fill={deg % 144 === 0 ? color : '#FDE047'} stroke="#0F172A" strokeWidth="1.6" />
              <circle cx="32" cy="14" r="2" fill="#FFFFFF" />
            </g>
          ))}
          <rect x="29.5" y="25" width="5" height="14" rx="1.5" fill="#4ADE80" stroke="#0F172A" strokeWidth="1.4" />
          <rect x="25" y="29.5" width="14" height="5" rx="1.5" fill="#4ADE80" stroke="#0F172A" strokeWidth="1.4" />
        </g>
      )}

      {id === 'guardian_mine' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Klefki Key-Ring Trick Room Totem */}
          <rect x="13" y="34" width="38" height="18" rx="4" transform="skewX(-12)" fill={color} fillOpacity="0.24" stroke={color} strokeWidth="2" />
          <circle cx="32" cy="23" r="10.5" fill="none" stroke="#FDE047" strokeWidth="3.2" />
          <circle cx="32" cy="23" r="5" fill={color} stroke="#0F172A" strokeWidth="1.6" />
          <path d="M26 32 L22 46 M32 33 V49 M38 32 L42 46" stroke="#FDE047" strokeWidth="2.6" />
          <circle cx="22" cy="46" r="2.2" fill="#FFFFFF" />
          <circle cx="32" cy="49" r="2.2" fill="#FFFFFF" />
          <circle cx="42" cy="46" r="2.2" fill="#FFFFFF" />
        </g>
      )}

      {/* Permanent Armory Equipment Logos */}
      {id === 'power_core' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="32,9 51,20 51,44 32,55 13,44 13,20" fill="#1E293B" stroke={color} strokeWidth="2.8" />
          <polygon points="32,16 44,23 44,41 32,48 20,41 20,23" fill={color} fillOpacity="0.3" stroke="#FEF08A" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="7.5" fill={color} stroke="#0F172A" strokeWidth="2" />
          <path d="M32 18 V24 M32 40 V46 M18 32 H24 M40 32 H46" stroke="#FFFFFF" strokeWidth="2.2" />
          <circle cx="30" cy="30" r="2.2" fill="#FFFFFF" />
        </g>
      )}

      {id === 'nano_vest' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M22 12 L27 16 H37 L42 12 L51 20 L47 30 L45 51 H19 L17 30 L13 20 Z"
            fill="#1E293B"
            stroke={color}
            strokeWidth="2.6"
          />
          <path d="M23 23 L32 28 L41 23 L39 42 L32 47 L25 42 Z" fill={color} fillOpacity="0.35" stroke="#E0F2FE" strokeWidth="1.8" />
          <circle cx="32" cy="34" r="4.5" fill={color} stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M20 20 L25 23 M44 20 L39 23" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.8" />
        </g>
      )}

      {id === 'aegis_plating' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M32 9 L51 17 V31 C51 43, 43 51, 32 55 C21 51, 13 43, 13 31 V17 Z"
            fill="#1E293B"
            stroke={color}
            strokeWidth="2.8"
          />
          <path
            d="M32 15 L45 21 V31 C45 39, 39 45, 32 49 C25 45, 19 39, 19 31 V21 Z"
            fill={color}
            fillOpacity="0.32"
            stroke="#CCFBF1"
            strokeWidth="1.8"
          />
          <path d="M32 19 V44 M22 29 H42" stroke="#FFFFFF" strokeWidth="2.6" />
          <circle cx="32" cy="29" r="4" fill={color} stroke="#FFFFFF" strokeWidth="1.6" />
        </g>
      )}

      {id === 'turbo_boots' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M10 24 H21 M8 32 H18 M12 40 H21" stroke={color} strokeWidth="2.5" opacity="0.85" />
          <path
            d="M25 14 H39 L37 33 L51 39 C54 40.5, 54 47, 49 48 H21 V35 L25 14 Z"
            fill={color}
            stroke="#0F172A"
            strokeWidth="2.4"
          />
          <path d="M21 44 H51" stroke="#E2E8F0" strokeWidth="3" />
          <path d="M24 21 L14 14 L21 26 Z" fill="#FEF08A" stroke="#0F172A" strokeWidth="1.6" />
          <path d="M29 22 H37" stroke="#FFFFFF" strokeWidth="2.2" />
        </g>
      )}

      {id === 'point_extractor' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="32" cy="32" r="21" stroke={color} strokeWidth="2" strokeDasharray="5 4" opacity="0.7" />
          <polygon points="32,10 47,28 32,54 17,28" fill={color} stroke="#0F172A" strokeWidth="2.4" />
          <polygon points="32,10 40,28 32,54 24,28" fill="#FEF08A" fillOpacity="0.55" />
          <path d="M17 28 H47" stroke="#FFFFFF" strokeWidth="2" opacity="0.85" />
          <circle cx="48" cy="17" r="3" fill="#FACC15" />
          <circle cx="16" cy="45" r="2.2" fill="#34D399" />
        </g>
      )}

      {/* Signature Weapon Icons (tailored to each Pokémon!) */}
      {sigKind && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {(sigKind === 'pikachu' || sigKind === 'zapdos') && (
            <g>
              <path d="M38 9 L19 34 H31 L25 56 L47 29 H34 Z" fill={color} stroke="#0F172A" strokeWidth="2.4" />
              <path d="M35 16 L24 31 H32 L29 46" stroke="#FFFFFF" strokeWidth="2.2" />
              <circle cx="17" cy="20" r="2.5" fill="#FACC15" />
              <circle cx="49" cy="44" r="2.5" fill="#38BDF8" />
            </g>
          )}

          {sigKind === 'bulbasaur' && (
            <g>
              <path d="M16 48 C18 27, 31 15, 50 14 C47 33, 36 46, 16 48 Z" fill={color} stroke="#064E3B" strokeWidth="2.4" />
              <path d="M16 48 L45 19" stroke="#ECFDF5" strokeWidth="2.4" />
              <path d="M27 37 L26 27 M34 30 L34 21 M32 34 L42 35" stroke="#065F46" strokeWidth="2" />
            </g>
          )}

          {(sigKind === 'charmander' || sigKind === 'blaziken' || sigKind === 'charizard') && (
            <g>
              <path d="M32 9 C24 20, 14 27, 17 41 C19 50, 26 55, 32 55 C38 55, 45 50, 47 41 C50 27, 40 20, 32 9 Z" fill={color} stroke="#0F172A" strokeWidth="2.4" />
              <path d="M32 23 C27 31, 24 37, 26 44 C27 49, 30 51, 32 51 C34 51, 37 49, 38 44 C40 37, 37 31, 32 23 Z" fill="#FEF08A" />
            </g>
          )}

          {(sigKind === 'squirtle' || sigKind === 'greninja') && (
            <g>
              {sigKind === 'greninja' ? (
                <g>
                  <path d="M32 8 L39 25 L56 32 L39 39 L32 56 L25 39 L8 32 L25 25 Z" fill={color} stroke="#0F172A" strokeWidth="2.2" />
                  <circle cx="32" cy="32" r="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
                </g>
              ) : (
                <g>
                  <path d="M32 10 C20 26, 16 34, 16 41 C16 50, 23 55, 32 55 C41 55, 48 50, 48 41 C48 34, 44 26, 32 10 Z" fill={color} stroke="#0F172A" strokeWidth="2.4" />
                  <path d="M24 38 C24 44, 27 48, 32 49" stroke="#FFFFFF" strokeWidth="2.5" />
                </g>
              )}
            </g>
          )}

          {(sigKind === 'eevee' || sigKind === 'arceus') && (
            <g>
              <polygon points="32,9 38,24 54,25 41,35 46,51 32,42 18,51 23,35 10,25 26,24" fill={color} stroke="#0F172A" strokeWidth="2.2" />
              <circle cx="32" cy="31" r="6" fill="#FFFFFF" />
            </g>
          )}

          {(sigKind === 'lucario' || sigKind === 'gardevoir' || sigKind === 'mewtwo') && (
            <g>
              <circle cx="32" cy="32" r="18" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="2.5" />
              <circle cx="32" cy="32" r="11" fill={color} stroke="#FFFFFF" strokeWidth="2.2" />
              <circle cx="28" cy="28" r="3.5" fill="#FFFFFF" />
              <path d="M12 32 Q32 12 52 32 Q32 52 12 32 Z" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.7" />
            </g>
          )}

          {(sigKind === 'gengar' || sigKind === 'darkrai') && (
            <g>
              <path d="M40 12 C25 12, 14 23, 15 36 C16 48, 28 54, 41 51 C31 48, 27 39, 29 29 C31 21, 36 16, 40 12 Z" fill={color} stroke="#0F172A" strokeWidth="2.2" />
              <circle cx="43" cy="28" r="5" fill="#F43F5E" stroke="#0F172A" strokeWidth="1.8" />
              <circle cx="42" cy="27" r="1.5" fill="#FFFFFF" />
            </g>
          )}

          {(sigKind === 'dragonite' || sigKind === 'garchomp' || sigKind === 'rayquaza') && (
            <g>
              <path d="M14 48 L28 20 L35 28 L49 14 L42 38 L50 44 L26 40 Z" fill={color} stroke="#0F172A" strokeWidth="2.2" />
              <path d="M20 45 L46 18" stroke="#FFFFFF" strokeWidth="2.4" />
            </g>
          )}

          {(sigKind === 'tyranitar' || sigKind === 'metagross') && (
            <g>
              <polygon points="32,10 49,21 51,42 32,54 13,42 15,21" fill={color} stroke="#0F172A" strokeWidth="2.4" />
              <path d="M22 22 L42 42 M42 22 L22 42" stroke="#FFFFFF" strokeWidth="3.5" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
