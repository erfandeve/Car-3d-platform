import type { PartArt as Art } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/**
 * تصاویر برداری نمایشی قطعات (جایگزین موقت عکس واقعی محصول).
 * سبک, ایزومتریک ساده با پالت ثابت: بدنه‌ی تیره، فلز روشن و رنگ برند.
 */
const D = "#2b2e35"; // dark body
const D2 = "#1c1e23";
const M = "#cfd4db"; // metal
const M2 = "#9aa1ab";
const A = "#ee5a17"; // accent
const Y = "#f6c344";
/** گرد کردن برای یکسان بودن خروجی سرور و کلاینت */
const r2 = (n: number) => Math.round(n * 100) / 100;

const arts: Record<Art, React.ReactNode> = {
  battery: (
    <>
      <path d="M40 78 L100 52 L160 78 L160 150 L100 176 L40 150Z" fill={D} />
      <path d="M40 78 L100 104 L160 78 L100 52Z" fill="#3a3e47" />
      <path d="M100 104 L160 78 L160 150 L100 176Z" fill={D2} />
      <path d="M52 100 L92 117 L92 136 L52 119Z" fill={A} />
      <rect x="66" y="58" width="14" height="12" rx="2" fill="#c62828" transform="skewY(-12)" />
      <ellipse cx="74" cy="72" rx="9" ry="5" fill="#e04040" />
      <rect x="65" y="64" width="18" height="8" fill="#b71c1c" />
      <ellipse cx="74" cy="64" rx="9" ry="5" fill="#ef5350" />
      <ellipse cx="128" cy="72" rx="9" ry="5" fill="#555" />
      <rect x="119" y="64" width="18" height="8" fill="#3a3a3a" />
      <ellipse cx="128" cy="64" rx="9" ry="5" fill="#777" />
      <path d="M112 120 l14 -6 v28 l-14 6z" fill={M2} opacity=".35" />
    </>
  ),
  filter: (
    <>
      <ellipse cx="100" cy="152" rx="46" ry="16" fill={D2} />
      <rect x="54" y="62" width="92" height="90" fill={A} />
      <path d="M54 62 h92 v90 h-92z" fill="url(#shade)" />
      <ellipse cx="100" cy="62" rx="46" ry="16" fill={M} />
      <ellipse cx="100" cy="62" rx="20" ry="7" fill={M2} />
      <ellipse cx="100" cy="62" rx="10" ry="3.5" fill={D} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={60 + i * 15} y="86" width="5" height="54" rx="2" fill="#000" opacity=".12" />
      ))}
      <rect x="54" y="98" width="92" height="22" fill="#fff" opacity=".85" />
      <rect x="66" y="105" width="46" height="4" rx="2" fill={D} />
      <rect x="66" y="111" width="28" height="3" rx="1.5" fill={M2} />
    </>
  ),
  "air-filter": (
    <>
      <path d="M30 96 L110 64 L172 92 L92 126Z" fill={M} />
      <path d="M30 96 L92 126 L92 144 L30 114Z" fill={M2} />
      <path d="M92 126 L172 92 L172 110 L92 144Z" fill="#7c838d" />
      {Array.from({ length: 11 }).map((_, i) => (
        <path key={`p${i}`} d={`M${42 + i * 10.5} ${101 - i * 2.6} L${104 + i * 5.5} ${75 + i * 2.5}`} stroke={Y} strokeWidth="5" opacity=".9" />
      ))}
      <path d="M30 96 L110 64 L172 92 L92 126Z" fill="none" stroke={A} strokeWidth="5" strokeLinejoin="round" />
    </>
  ),
  "spark-plug": (
    <>
      <g transform="rotate(-30 100 100)">
        <rect x="90" y="22" width="20" height="16" rx="3" fill={M} />
        <rect x="84" y="36" width="32" height="56" rx="10" fill="#f4f4f2" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="84" y={44 + i * 12} width="32" height="3" fill="#d8d8d4" />
        ))}
        <path d="M80 92 h40 l-4 26 h-32z" fill={M2} />
        <path d="M80 92 h40 l-2 10 h-36z" fill={M} />
        <rect x="88" y="118" width="24" height="30" fill={M} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x="86" y={120 + i * 6} width="28" height="2.5" fill={M2} />
        ))}
        <rect x="98" y="148" width="4" height="12" fill={A} />
        <path d="M96 166 h14 v-6" stroke={M2} strokeWidth="4" fill="none" />
      </g>
    </>
  ),
  belt: (
    <>
      <circle cx="72" cy="80" r="34" fill="none" stroke={D} strokeWidth="14" />
      <circle cx="134" cy="128" r="26" fill="none" stroke={D} strokeWidth="14" />
      <path d="M48 104 L118 150 M96 56 L156 108" stroke={D} strokeWidth="14" strokeLinecap="round" />
      <circle cx="72" cy="80" r="24" fill={M} />
      <circle cx="72" cy="80" r="8" fill={A} />
      <circle cx="134" cy="128" r="16" fill={M} />
      <circle cx="134" cy="128" r="5" fill={A} />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={r2(72 + Math.cos(a) * 40)} cy={r2(80 + Math.sin(a) * 40)} r="2" fill="#555" />;
      })}
    </>
  ),
  radiator: (
    <>
      <path d="M36 60 L140 40 L164 60 L164 150 L60 170 L36 150Z" fill={D2} />
      <path d="M44 64 L148 44 L156 60 L156 146 L52 164 L44 150Z" fill={M2} />
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={`l${i}`} d={`M${52 + i * 7.3} ${66 - i * 1.4} L${52 + i * 7.3} ${160 - i * 1.4}`} stroke={M} strokeWidth="3" />
      ))}
      <rect x="150" y="34" width="22" height="16" rx="4" fill={A} />
      <rect x="30" y="148" width="16" height="22" rx="4" fill={A} />
    </>
  ),
  coolant: (
    <>
      <path d="M64 58 q0 -10 10 -10 h30 q10 0 10 10 v10 h22 q10 0 14 10 l6 18 v70 q0 12 -12 12 h-70 q-12 0 -12 -12z" fill="#2f9bd1" />
      <path d="M64 58 q0 -10 10 -10 h30 q10 0 10 10 v10 h22 q10 0 14 10 l6 18 v70 q0 12 -12 12 h-70 q-12 0 -12 -12z" fill="url(#shade)" />
      <rect x="76" y="30" width="26" height="20" rx="4" fill={A} />
      <rect x="72" y="100" width="72" height="44" rx="6" fill="#fff" opacity=".92" />
      <rect x="82" y="112" width="40" height="5" rx="2.5" fill={D} />
      <rect x="82" y="122" width="26" height="4" rx="2" fill={M2} />
      <path d="M150 78 q8 6 8 20" stroke="#fff" strokeWidth="5" opacity=".35" fill="none" />
    </>
  ),
  oil: (
    <>
      <path d="M58 64 h54 l22 20 v84 q0 10 -10 10 h-66 q-10 0 -10 -10 v-94 q0 -10 10 -10z" fill={D} />
      <path d="M112 64 l22 20 h-22z" fill="#444852" />
      <rect x="64" y="40" width="30" height="24" rx="4" fill={Y} />
      <rect x="56" y="98" width="78" height="56" rx="4" fill={A} />
      <rect x="66" y="112" width="48" height="6" rx="3" fill="#fff" />
      <rect x="66" y="124" width="32" height="4" rx="2" fill="#fff" opacity=".7" />
      <path d="M118 70 q10 0 18 10" stroke="#fff" strokeWidth="4" opacity=".2" fill="none" />
    </>
  ),
  tire: (
    <>
      <ellipse cx="100" cy="100" rx="70" ry="74" fill={D2} />
      <ellipse cx="100" cy="100" rx="62" ry="66" fill={D} />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return (
          <rect key={i} x="-3" y="-8" width="6" height="16" rx="2" fill="#15161a"
            transform={`translate(${r2(100 + Math.cos(a) * 66)} ${r2(100 + Math.sin(a) * 70)}) rotate(${r2((a * 180) / Math.PI + 90)})`} />
        );
      })}
      <ellipse cx="100" cy="100" rx="40" ry="43" fill={M} />
      <ellipse cx="100" cy="100" rx="34" ry="37" fill={M2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="96" y="66" width="8" height="34" rx="3" fill={M} transform={`rotate(${i * 72} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="9" fill={A} />
    </>
  ),
  rim: (
    <>
      <circle cx="100" cy="100" r="70" fill={M2} />
      <circle cx="100" cy="100" r="62" fill={D} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d="M92 46 L108 46 L106 92 L94 92Z" fill={M} transform={`rotate(${i * 72} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="16" fill={M} />
      <circle cx="100" cy="100" r="7" fill={A} />
      <circle cx="100" cy="100" r="66" fill="none" stroke={M} strokeWidth="4" />
    </>
  ),
  "brake-pad": (
    <>
      <path d="M36 120 Q100 40 164 120 L150 136 Q100 72 50 136Z" fill={M2} />
      <path d="M44 116 Q100 52 156 116 L146 126 Q100 76 54 126Z" fill={D} />
      <path d="M50 150 Q100 70 150 150 L138 162 Q100 98 62 162Z" fill={M} />
      <path d="M58 146 Q100 84 142 146 L134 154 Q100 104 66 154Z" fill={D2} />
      <rect x="92" y="62" width="16" height="10" rx="3" fill={A} />
    </>
  ),
  "brake-disc": (
    <>
      <ellipse cx="96" cy="104" rx="68" ry="70" fill={M2} />
      <ellipse cx="96" cy="104" rx="62" ry="64" fill={M} />
      {Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        return <circle key={i} cx={r2(96 + Math.cos(a) * 46)} cy={r2(104 + Math.sin(a) * 48)} r="3" fill={M2} />;
      })}
      <ellipse cx="96" cy="104" rx="28" ry="29" fill={M2} />
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.6;
        return <circle key={i} cx={r2(96 + Math.cos(a) * 16)} cy={r2(104 + Math.sin(a) * 16)} r="4" fill={D} />;
      })}
      <circle cx="96" cy="104" r="8" fill={D} />
      <path d="M140 40 q36 20 38 64 l-26 4 q-2 -30 -26 -48z" fill={A} />
      <rect x="150" y="66" width="18" height="6" rx="3" fill="#fff" opacity=".8" transform="rotate(40 159 69)" />
    </>
  ),
  shock: (
    <>
      <g transform="rotate(-24 100 100)">
        <rect x="92" y="20" width="16" height="70" rx="4" fill={M} />
        <rect x="84" y="86" width="32" height="84" rx="6" fill={D} />
        <rect x="84" y="86" width="10" height="84" fill="#fff" opacity=".08" />
        {Array.from({ length: 7 }).map((_, i) => (
          <ellipse key={i} cx="100" cy={50 + i * 14} rx="30" ry="7" fill="none" stroke={A} strokeWidth="6" />
        ))}
        <ellipse cx="100" cy="38" rx="32" ry="8" fill={M2} />
        <circle cx="100" cy="176" r="10" fill={M2} />
        <circle cx="100" cy="176" r="4" fill={D} />
      </g>
    </>
  ),
  arm: (
    <>
      <path d="M30 140 L110 60 L170 80 L150 100 L110 88 L52 154Z" fill={D} />
      <path d="M30 140 L110 60 L118 66 L40 148Z" fill="#454a54" />
      <circle cx="42" cy="146" r="16" fill={M} />
      <circle cx="42" cy="146" r="7" fill={D2} />
      <circle cx="162" cy="88" r="14" fill={M} />
      <circle cx="162" cy="88" r="6" fill={D2} />
      <circle cx="112" cy="64" r="12" fill={A} />
      <circle cx="112" cy="64" r="5" fill={D2} />
    </>
  ),
  headlight: (
    <>
      <path d="M28 120 Q30 64 96 56 L170 64 Q178 104 150 140 L60 150 Q30 148 28 120Z" fill={D2} />
      <path d="M38 118 Q42 72 98 66 L160 72 Q164 104 142 130 L64 140 Q40 138 38 118Z" fill="#3a3e47" />
      <circle cx="78" cy="104" r="26" fill={M} />
      <circle cx="78" cy="104" r="17" fill="#fff" />
      <circle cx="78" cy="104" r="8" fill="#e8f4ff" />
      <circle cx="130" cy="100" r="18" fill={M} />
      <circle cx="130" cy="100" r="11" fill="#fff" />
      <path d="M48 132 Q100 128 140 120" stroke={A} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M50 84 Q70 70 100 70" stroke="#fff" strokeWidth="3" opacity=".35" fill="none" />
    </>
  ),
  bulb: (
    <>
      <circle cx="100" cy="76" r="44" fill="#fff6dc" />
      <circle cx="100" cy="76" r="44" fill="none" stroke={M} strokeWidth="4" />
      <path d="M86 86 q14 -30 28 0" stroke={Y} strokeWidth="5" fill="none" />
      <path d="M78 116 h44 v14 h-44z" fill={M} />
      <path d="M80 130 h40 v26 h-40z" fill={M2} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x="78" y={134 + i * 7} width="44" height="3" fill={M} />
      ))}
      <path d="M90 156 h20 l-4 14 h-12z" fill={D} />
      <circle cx="100" cy="76" r="62" fill={Y} opacity=".12" />
      <rect x="140" y="128" width="20" height="10" rx="5" fill={A} />
    </>
  ),
  muffler: (
    <>
      <path d="M14 110 h30" stroke={M2} strokeWidth="14" strokeLinecap="round" />
      <rect x="40" y="74" width="104" height="66" rx="33" fill={M} />
      <rect x="40" y="74" width="104" height="22" rx="11" fill="#fff" opacity=".3" />
      <path d="M140 118 h30" stroke={M2} strokeWidth="16" />
      <ellipse cx="172" cy="118" rx="7" ry="11" fill={D} />
      <ellipse cx="172" cy="118" rx="3" ry="6" fill={A} />
      <rect x="62" y="134" width="12" height="18" rx="3" fill={D} />
      <rect x="114" y="134" width="12" height="18" rx="3" fill={D} />
    </>
  ),
  wiper: (
    <>
      <path d="M30 150 Q100 40 176 50" stroke={D} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M36 160 Q104 50 182 60" stroke={D2} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M90 120 L60 170" stroke={M2} strokeWidth="8" strokeLinecap="round" />
      <circle cx="60" cy="170" r="10" fill={M} />
      <rect x="84" y="82" width="22" height="12" rx="4" fill={A} transform="rotate(-38 95 88)" />
    </>
  ),
  pump: (
    <>
      <circle cx="96" cy="104" r="56" fill={M2} />
      <circle cx="96" cy="104" r="46" fill={M} />
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={i} d="M96 104 L96 66 Q112 72 112 86Z" fill={D} transform={`rotate(${i * 45} 96 104)`} />
      ))}
      <circle cx="96" cy="104" r="12" fill={A} />
      <path d="M140 64 h30 v20 h-24" fill={M2} />
      <rect x="160" y="58" width="16" height="32" rx="4" fill={D} />
    </>
  ),
};

export function PartArt({ art, className, title }: { art: Art; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={cn("h-full w-full", className)} role="img" aria-label={title ?? "تصویر قطعه"}>
      <defs>
        <linearGradient id="shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".25" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".18" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="182" rx="62" ry="8" fill="#000" opacity=".08" />
      {arts[art]}
    </svg>
  );
}
