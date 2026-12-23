/**
 * Rysunki do fiszek — proste płaskie obrazki w siatce 100×100. Ubrania mają
 * własne rysunki, bo emoji nie odróżniają płaszcza od kurtki ani bluzy od swetra.
 * Treść jest stała i nasza, więc wolno ją wstawić przez {@html}.
 */

const O = 'stroke="#23384d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

const ART_BASE = {
  boots: `
    <path ${O} fill="#a0612f" d="M18 14H38V64Q52 66 55 78V86H18Z"/>
    <path ${O} fill="#b9773f" d="M46 14H66V64Q80 66 83 78V86H46Z"/>
    <path ${O} fill="none" d="M18 24H38M46 24H66"/>
    <path ${O} fill="#5d3a1a" d="M18 86H55V91H18ZM46 86H83V91H46Z"/>`,
  cap: `
    <path ${O} fill="#e53935" d="M18 64Q18 26 50 26Q80 26 80 64Z"/>
    <path ${O} fill="#c62828" d="M70 62Q94 60 96 70Q80 76 60 70Z"/>
    <path ${O} fill="none" d="M50 26Q42 44 44 64M50 26Q60 44 60 64"/>
    <circle ${O} fill="#ffca28" cx="50" cy="25" r="4"/>`,
  coat: `
    <path ${O} fill="#c8955a" d="M34 14L18 24L10 76L21 78L26 44L27 92H73L74 44L79 78L90 76L82 24L66 14L50 30Z"/>
    <path ${O} fill="#a8733c" d="M34 14L50 30L40 38L30 22ZM66 14L50 30L60 38L70 22Z"/>
    <path ${O} fill="none" d="M50 30V92M30 66H42"/>
    <g fill="#23384d"><circle cx="56" cy="46" r="2.6"/><circle cx="56" cy="60" r="2.6"/><circle cx="56" cy="74" r="2.6"/></g>`,
  dress: `
    <path ${O} fill="#ff7eb6" d="M40 14V28L36 40H64L60 28V14"/>
    <path ${O} fill="#ff7eb6" d="M38 26Q50 34 62 26L64 40L84 88Q50 96 16 88L36 40Z"/>
    <path ${O} fill="#e91e63" d="M36 40H64V46H36Z"/>
    <g fill="#fff"><circle cx="40" cy="66" r="3"/><circle cx="58" cy="60" r="3"/><circle cx="50" cy="78" r="3"/><circle cx="30" cy="82" r="3"/><circle cx="70" cy="80" r="3"/></g>`,
  hoodie: `
    <path ${O} fill="#7e57c2" d="M32 26L16 34L9 76L20 78L24 50L26 90H74L76 50L80 78L91 76L84 34L68 26Z"/>
    <path ${O} fill="#5e35b1" d="M32 30Q50 2 68 30Q50 42 32 30Z"/>
    <path ${O} fill="none" d="M45 36V52M55 36V52"/>
    <path ${O} fill="#5e35b1" d="M34 64H66L62 80H38Z"/>`,
  jacket: `
    <path ${O} fill="#43a047" d="M32 20L16 28L11 70L22 72L25 46L27 76H73L75 46L78 72L89 70L84 28L68 20L50 28Z"/>
    <path ${O} fill="#2e7d32" d="M32 20L50 28L40 36ZM68 20L50 28L60 36Z"/>
    <path ${O} fill="none" stroke-dasharray="3 3" d="M50 30V76"/>
    <path ${O} fill="#2e7d32" d="M27 70H73V78H27Z"/>`,
  jeans: `
    <path ${O} fill="#3f6fb5" d="M27 12H73L80 92H57L50 42L43 92H20Z"/>
    <path ${O} fill="none" d="M27 22H73M50 22V40M32 22Q32 32 42 32M68 22Q68 32 58 32"/>
    <path fill="none" stroke="#ffca28" stroke-width="2" stroke-dasharray="3 3" d="M24 60L30 90M76 60L70 90"/>`,
  jumper: `
    <path ${O} fill="#ef6c00" d="M32 22L16 30L9 76L20 78L24 48L26 90H74L76 48L80 78L91 76L84 30L68 22Q50 34 32 22Z"/>
    <path ${O} fill="none" d="M26 50L32 56L38 50L44 56L50 50L56 56L62 50L68 56L74 50"/>
    <path ${O} fill="#e65100" d="M26 84H74V90H26ZM9 72L20 74V78L9 76Z M91 72L80 74V78L91 76Z"/>`,
  shirt: `
    <path ${O} fill="#e3f2fd" d="M34 16L16 26L10 76L20 78L24 46L26 92H74L76 46L80 78L90 76L84 26L66 16L50 26Z"/>
    <path ${O} fill="#fff" d="M34 16L50 26L44 38L32 24ZM66 16L50 26L56 38L68 24Z"/>
    <path ${O} fill="none" d="M50 26V92M60 52H70V62H60Z"/>
    <g fill="#23384d"><circle cx="46" cy="46" r="2"/><circle cx="46" cy="60" r="2"/><circle cx="46" cy="74" r="2"/></g>`,
  shoes: `
    <path ${O} fill="#6d4c41" d="M40 54Q42 46 52 46L64 49Q76 54 88 58Q94 62 92 70H40Z"/>
    <path ${O} fill="#4e342e" d="M8 74Q10 60 22 60L36 63Q48 68 62 72Q68 76 66 84H8Z"/>
    <path ${O} fill="none" d="M26 64L30 70M32 65L36 71"/>
    <path ${O} fill="#3e2723" d="M8 84H66V89H8Z"/>`,
  skirt: `
    <path ${O} fill="#e53935" d="M32 26H68L86 84Q50 92 14 84Z"/>
    <path ${O} fill="#b71c1c" d="M32 18H68V27H32Z"/>
    <path ${O} fill="none" d="M42 27L36 87M50 27V89M58 27L64 87"/>`,
  tshirt: `
    <path ${O} fill="#fdd835" d="M34 18L12 30L21 48L30 43V88H70V43L79 48L88 30L66 18Q50 30 34 18Z"/>
    <path ${O} fill="#fbc02d" d="M43 50L50 64L57 50Z"/>`,
  top: `
    <path ${O} fill="#26c6da" d="M36 12V28Q28 38 28 50V90H72V50Q72 38 64 28V12H58Q58 36 50 36Q42 36 42 12Z"/>
    <path ${O} fill="none" d="M28 70H72"/>
    <g fill="#fff"><circle cx="40" cy="80" r="2.5"/><circle cx="50" cy="80" r="2.5"/><circle cx="60" cy="80" r="2.5"/></g>`,
  tracksuit: `
    <path ${O} fill="#1e88e5" d="M34 8L20 14L14 44L23 45L26 28L27 48H73L74 28L77 45L86 44L80 14L66 8L50 16Z"/>
    <path ${O} fill="#1e88e5" d="M28 52H72L76 96H56L50 66L44 96H24Z"/>
    <path fill="none" stroke="#fff" stroke-width="3" d="M50 17V48M19 18L15 42M81 18L85 42M29 56L26 94M71 56L74 94"/>`,
  trainers: `
    <path ${O} fill="#fff" d="M6 74Q6 52 20 50L34 48Q42 62 60 64L84 68Q96 72 94 80H6Z"/>
    <path ${O} fill="#1e88e5" d="M22 70Q44 58 72 70Q44 64 22 74Z"/>
    <path ${O} fill="none" d="M34 54L42 50M38 58L46 54M42 61L50 57"/>
    <path ${O} fill="#ff7043" d="M6 80H94V87H6Z"/>`,
  trousers: `
    <path ${O} fill="#546e7a" d="M28 14H72L78 92H56L50 40L44 92H22Z"/>
    <path ${O} fill="#37474f" d="M28 14H72V22H28Z"/>
    <path ${O} fill="#ffca28" d="M46 14H54V22H46Z"/>
    <path fill="none" stroke="#90a4ae" stroke-width="2" d="M36 26L33 90M64 26L67 90"/>`,
  backpack: `
    <path ${O} fill="none" d="M40 18Q50 4 60 18"/>
    <path ${O} fill="#ff7043" d="M22 32Q22 16 50 16Q78 16 78 32V86Q78 92 72 92H28Q22 92 22 86Z"/>
    <path ${O} fill="#ffab91" d="M32 58H68V80Q68 84 64 84H36Q32 84 32 80Z"/>
    <path ${O} fill="none" d="M32 66H68M24 40H76"/>
    <circle ${O} fill="#ffca28" cx="50" cy="66" r="3"/>`,
  headphones: `
    <path fill="none" stroke="#23384d" stroke-width="10" stroke-linecap="round" d="M20 62Q20 16 50 16Q80 16 80 62"/>
    <path fill="none" stroke="#ab47bc" stroke-width="5" stroke-linecap="round" d="M20 62Q20 16 50 16Q80 16 80 62"/>
    <rect ${O} fill="#ab47bc" x="10" y="52" width="20" height="34" rx="8"/>
    <rect ${O} fill="#ab47bc" x="70" y="52" width="20" height="34" rx="8"/>
    <rect fill="#ce93d8" x="15" y="58" width="6" height="22" rx="3"/><rect fill="#ce93d8" x="79" y="58" width="6" height="22" rx="3"/>`,
  keys: `
    <circle ${O} fill="none" cx="26" cy="24" r="14"/>
    <path ${O} fill="#ffca28" d="M30 40A14 14 0 1 1 30 41ZM40 52L82 80L78 86L72 82L68 88L62 84L64 78L36 60Z"/>
    <circle ${O} fill="#fff" cx="27" cy="45" r="4"/>
    <path ${O} fill="#b0bec5" d="M42 30A12 12 0 1 1 42 31ZM58 34H92V41H86V48H80V41H58Z"/>
    <circle ${O} fill="#fff" cx="46" cy="38" r="3.5"/>`,
  bike: `
    <circle fill="none" stroke="#23384d" stroke-width="7" stroke-dasharray="4 3" cx="24" cy="66" r="18"/>
    <circle fill="none" stroke="#23384d" stroke-width="7" stroke-dasharray="4 3" cx="76" cy="66" r="18"/>
    <circle fill="none" stroke="#90a4ae" stroke-width="2" cx="24" cy="66" r="12"/><circle fill="none" stroke="#90a4ae" stroke-width="2" cx="76" cy="66" r="12"/>
    <path fill="none" stroke="#43a047" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" d="M24 66L42 40L52 66ZM42 40H70M52 66L70 40L76 66"/>
    <path ${O} fill="none" d="M42 40L40 32M34 31H48M70 40L68 28L78 26"/>
    <circle fill="#23384d" cx="52" cy="66" r="4"/>`,
  smartphone: `
    <rect ${O} fill="#263238" x="30" y="8" width="40" height="84" rx="8"/>
    <rect fill="#4fc3f7" x="35" y="17" width="30" height="62" rx="2"/>
    <g fill="#fff" opacity=".85"><rect x="39" y="22" width="9" height="9" rx="2"/><rect x="52" y="22" width="9" height="9" rx="2"/><rect x="39" y="35" width="9" height="9" rx="2"/><rect x="52" y="35" width="9" height="9" rx="2"/></g>
    <circle fill="#90a4ae" cx="50" cy="85" r="3"/>`,
  tablet: `
    <rect ${O} fill="#263238" x="8" y="18" width="84" height="64" rx="8"/>
    <rect fill="#81d4fa" x="17" y="25" width="66" height="50" rx="2"/>
    <g fill="#fff" opacity=".85"><rect x="22" y="30" width="11" height="11" rx="3"/><rect x="38" y="30" width="11" height="11" rx="3"/><rect x="54" y="30" width="11" height="11" rx="3"/><rect x="22" y="46" width="11" height="11" rx="3"/><rect x="38" y="46" width="11" height="11" rx="3"/></g>
    <circle fill="#90a4ae" cx="87.5" cy="50" r="2.5"/>`,

  bed: `
    <path ${O} fill="#8d6e63" d="M8 36H18V84H8ZM82 50H92V84H82Z"/>
    <path ${O} fill="#42a5f5" d="M16 56H86V76H16Z"/>
    <path ${O} fill="#fff" d="M18 46Q18 40 26 40H40Q46 40 46 46V56H18Z"/>
    <path ${O} fill="#1e88e5" d="M44 54Q60 48 84 54V62H44Z"/>
    <path ${O} fill="none" d="M8 84H92"/>`,
  desk: `
    <path ${O} fill="#a1887f" d="M6 40H94V48H6Z"/>
    <path ${O} fill="#8d6e63" d="M12 48H20V88H12ZM58 48H90V88H58Z"/>
    <path ${O} fill="none" d="M58 62H90M58 75H90"/>
    <g fill="#23384d"><circle cx="74" cy="56" r="2"/><circle cx="74" cy="69" r="2"/><circle cx="74" cy="82" r="2"/></g>
    <path ${O} fill="#ffd54f" d="M26 30H42L38 40H30Z"/><path ${O} fill="none" d="M34 30V18L44 14"/>`,
  chair: `
    <path ${O} fill="#ff8a65" d="M30 12H70V52H30Z"/>
    <path ${O} fill="none" d="M38 20V44M50 20V44M62 20V44"/>
    <path ${O} fill="#ff7043" d="M24 52H76V60H24Z"/>
    <path ${O} fill="#8d6e63" d="M28 60H35V92H28ZM65 60H72V92H65Z"/>`,
  wardrobe: `
    <path ${O} fill="#bcaaa4" d="M18 8H82V86H18Z"/>
    <path ${O} fill="none" d="M50 8V86"/>
    <path ${O} fill="#8d6e63" d="M22 86H30V94H22ZM70 86H78V94H70Z"/>
    <path ${O} fill="#ffca28" d="M42 40H46V56H42ZM54 40H58V56H54Z"/>`,
  tv: `
    <rect ${O} fill="#263238" x="8" y="18" width="84" height="56" rx="6"/>
    <rect fill="#4fc3f7" x="14" y="24" width="72" height="44" rx="3"/>
    <path fill="#81c784" d="M14 60L34 44L48 56L62 40L86 62V68H14Z"/>
    <circle fill="#fff59d" cx="72" cy="34" r="5"/>
    <path ${O} fill="none" d="M40 74L34 88M60 74L66 88M28 88H72"/>`,
  sofa: `
    <path ${O} fill="#ef5350" d="M20 30Q20 24 26 24H74Q80 24 80 30V58H20Z"/>
    <path ${O} fill="#e53935" d="M6 46Q6 40 12 40H22V76H6ZM78 40H88Q94 40 94 46V76H78Z"/>
    <path ${O} fill="#ef9a9a" d="M22 56H50V70H22ZM50 56H78V70H50Z"/>
    <path ${O} fill="#e53935" d="M6 70H94V78H6Z"/>
    <path ${O} fill="#6d4c41" d="M10 78H16V86H10ZM84 78H90V86H84Z"/>`,
  armchair: `
    <path ${O} fill="#66bb6a" d="M28 18Q28 12 36 12H64Q72 12 72 18V58H28Z"/>
    <path ${O} fill="#43a047" d="M14 44Q14 38 20 38H30V78H14ZM70 38H80Q86 38 86 44V78H70Z"/>
    <path ${O} fill="#a5d6a7" d="M30 56H70V70H30Z"/>
    <path ${O} fill="#43a047" d="M14 70H86V80H14Z"/>
    <path ${O} fill="#6d4c41" d="M18 80H24V90H18ZM76 80H82V90H76Z"/>`,
  toilet: `
    <path ${O} fill="#e3f2fd" d="M22 10H58V40H22Z"/>
    <path ${O} fill="#90a4ae" d="M50 18H58V22H50Z"/>
    <path ${O} fill="#fff" d="M14 44H80Q80 66 58 70L60 90H34L36 70Q14 66 14 44Z"/>
    <path ${O} fill="#e3f2fd" d="M12 40H82V48H12Z"/>`,
  bath: `
    <path fill="#b3e5fc" d="M12 50H88V58H12Z"/>
    <path ${O} fill="#fff" d="M6 46H94V54Q94 78 70 78H30Q6 78 6 54Z"/>
    <path ${O} fill="#4fc3f7" d="M10 52H90Q90 62 84 66H16Q10 62 10 52Z"/>
    <path ${O} fill="none" d="M20 20Q20 12 28 12Q36 12 36 20V46"/>
    <path ${O} fill="#ffca28" d="M24 78L20 90M76 78L80 90"/>
    <g fill="#fff"><circle cx="30" cy="40" r="5"/><circle cx="42" cy="34" r="4"/><circle cx="62" cy="38" r="6"/><circle cx="74" cy="30" r="4"/></g>`,
  shower: `
    <path ${O} fill="none" d="M20 94V16Q20 8 30 8H58V20"/>
    <path ${O} fill="#90a4ae" d="M44 20H72L66 30H50Z"/>
    <g stroke="#29b6f6" stroke-width="3" stroke-linecap="round"><path d="M52 36L48 52M58 36V54M64 36L68 52M55 58L53 70M61 60L63 72M50 76L48 86M58 78V90M66 76L68 86"/></g>
    <path ${O} fill="#e0f7fa" d="M30 90H90V96H30Z"/>`,
  lamp: `
    <path ${O} fill="#ffd54f" d="M30 12H70L82 46H18Z"/>
    <path ${O} fill="none" d="M50 46V76"/>
    <path ${O} fill="#8d6e63" d="M32 90Q32 76 50 76Q68 76 68 90Z"/>`,
  window: `
    <path ${O} fill="#81d4fa" d="M18 10H82V90H18Z"/>
    <path ${O} fill="none" d="M50 10V90M18 50H82"/>
    <path fill="#fff" opacity=".8" d="M24 22Q30 16 38 20Q42 26 34 28Q28 30 24 22Z"/>
    <path ${O} fill="#ef9a9a" d="M8 6H20V94H8ZM80 6H92V94H80Z"/>`,
  cushion: `
    <path ${O} fill="#ab47bc" d="M16 22Q50 12 84 22Q92 50 84 78Q50 88 16 78Q8 50 16 22Z"/>
    <path ${O} fill="none" d="M50 50L28 30M50 50L72 30M50 50L28 70M50 50L72 70"/>
    <circle ${O} fill="#ce93d8" cx="50" cy="50" r="5"/>`,
  table: `
    <path ${O} fill="#a1887f" d="M6 34H94V46H6Z"/>
    <path ${O} fill="#8d6e63" d="M14 46H24V92H14ZM76 46H86V92H76Z"/>`,
  carpet: `
    <path ${O} fill="#ef5350" d="M24 34H90L80 76H10Z"/>
    <path fill="none" stroke="#fff" stroke-width="2" d="M30 40H83L75 70H18Z"/>
    <path stroke="#ffd54f" stroke-width="3" stroke-linecap="round" d="M40 46L36 64M54 46L50 64M68 46L64 64"/>
    <path ${O} fill="none" d="M12 80L8 86M24 80L21 86M36 80L34 86M48 80L47 86M60 80L60 86M72 80L73 86"/>`,
  plant: `
    <path ${O} fill="#e57373" d="M30 62H70L64 92H36Z"/>
    <path ${O} fill="#66bb6a" d="M50 62Q18 56 22 26Q42 30 50 62Z"/>
    <path ${O} fill="#43a047" d="M50 62Q82 56 78 26Q58 30 50 62Z"/>
    <path ${O} fill="#81c784" d="M50 62Q36 38 50 10Q64 38 50 62Z"/>`,
  poster: `
    <path ${O} fill="#1a237e" d="M26 8H74V92H26Z"/>
    <path ${O} fill="#fff" d="M50 22Q60 40 55 62H45Q40 40 50 22Z"/>
    <circle ${O} fill="#4fc3f7" cx="50" cy="40" r="4"/>
    <path ${O} fill="#ff7043" d="M45 62L50 76L55 62Z"/>
    <g fill="#fff59d"><circle cx="34" cy="20" r="2"/><circle cx="66" cy="28" r="2"/><circle cx="36" cy="70" r="2"/><circle cx="66" cy="76" r="2"/></g>`,
  photo: `
    <path ${O} fill="#8d6e63" d="M10 22H90V78H10Z"/>
    <path fill="#b3e5fc" d="M17 29H83V71H17Z"/>
    <path fill="#81c784" d="M17 71L38 46L54 62L68 44L83 71Z"/>
    <circle fill="#ffee58" cx="70" cy="38" r="6"/>`,
  fridge: `
    <path ${O} fill="#eceff1" d="M26 6H74V94H26Z"/>
    <path ${O} fill="none" d="M26 36H74"/>
    <path ${O} fill="#90a4ae" d="M32 14H36V28H32ZM32 44H36V64H32Z"/>`,
  bauble: `
    <path ${O} fill="none" d="M50 6Q58 6 58 14"/>
    <path ${O} fill="#ffca28" d="M42 14H58V24H42Z"/>
    <circle ${O} fill="#e53935" cx="50" cy="58" r="34"/>
    <path fill="none" stroke="#fff59d" stroke-width="4" stroke-linecap="round" d="M20 50Q35 62 50 50Q65 38 80 50M18 66Q34 78 50 66Q66 54 82 66"/>
    <circle fill="#fff" opacity=".7" cx="38" cy="42" r="6"/>`,
  candycane: `
    <path fill="none" stroke="#23384d" stroke-width="20" stroke-linecap="round" d="M60 92V34Q60 14 42 14Q24 14 24 32"/>
    <path fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" d="M60 92V34Q60 14 42 14Q24 14 24 32"/>
    <path fill="none" stroke="#e53935" stroke-width="14" stroke-dasharray="7 8" d="M60 92V34Q60 14 42 14Q24 14 24 32"/>
    <path ${O} fill="#43a047" d="M60 62Q44 52 40 62Q44 72 60 62ZM60 62Q76 52 80 62Q76 72 60 62Z"/>`,
  mistletoe: `
    <path ${O} fill="none" d="M50 6V30"/>
    <path ${O} fill="#e53935" d="M40 22Q50 32 60 22Q56 34 50 30Q44 34 40 22Z"/>
    <path ${O} fill="#66bb6a" d="M50 34Q22 30 14 52Q36 58 50 34Z"/>
    <path ${O} fill="#43a047" d="M50 34Q78 30 86 52Q64 58 50 34Z"/>
    <path ${O} fill="#81c784" d="M50 34Q36 56 44 80Q60 60 50 34Z"/>
    <path ${O} fill="#66bb6a" d="M50 34Q66 58 60 84Q44 62 50 34Z"/>
    <g fill="#fff" stroke="#23384d" stroke-width="2"><circle cx="46" cy="42" r="5"/><circle cx="56" cy="44" r="5"/><circle cx="50" cy="52" r="5"/></g>`,
  gingerbread: `
    <path ${O} fill="#c27c3e" d="M50 8A14 14 0 1 1 49.9 8ZM36 34H64L82 44Q88 48 84 54Q80 58 74 54L66 50V62L78 86Q80 92 74 94Q68 96 66 90L56 74H44L34 90Q32 96 26 94Q20 92 22 86L34 62V50L26 54Q20 58 16 54Q12 48 18 44Z"/>
    <path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M40 26Q50 32 60 26M22 48L28 46M72 46L78 48M30 88L34 84M70 88L66 84"/>
    <g fill="#23384d"><circle cx="44" cy="18" r="2.5"/><circle cx="56" cy="18" r="2.5"/></g>
    <g fill="#e53935"><circle cx="50" cy="44" r="3"/><circle cx="50" cy="54" r="3"/><circle cx="50" cy="64" r="3"/></g>`,
  lights: `
    <path fill="none" stroke="#23384d" stroke-width="3" stroke-linecap="round" d="M4 20Q27 46 50 24Q73 2 96 30"/>
    <g stroke="#23384d" stroke-width="2.5">
      <path fill="#e53935" d="M14 34L18 33L22 46Q20 52 16 50Q12 48 14 34Z"/>
      <path fill="#ffca28" d="M32 40L36 40L38 54Q35 59 32 56Q29 53 32 40Z"/>
      <path fill="#43a047" d="M52 26L56 27L56 41Q53 46 50 43Q48 39 52 26Z"/>
      <path fill="#1e88e5" d="M70 16L74 18L72 32Q69 36 66 33Q64 29 70 16Z"/>
      <path fill="#ab47bc" d="M86 22L90 25L86 38Q82 41 80 37Q79 33 86 22Z"/>
    </g>
    <path fill="none" stroke="#23384d" stroke-width="3" stroke-linecap="round" d="M4 62Q27 88 50 66Q73 44 96 72"/>
    <g stroke="#23384d" stroke-width="2.5">
      <path fill="#ffca28" d="M14 76L18 75L22 88Q20 94 16 92Q12 90 14 76Z"/>
      <path fill="#1e88e5" d="M32 82L36 82L38 96Q35 100 32 97Q29 94 32 82Z"/>
      <path fill="#e53935" d="M52 68L56 69L56 83Q53 88 50 85Q48 81 52 68Z"/>
      <path fill="#43a047" d="M70 58L74 60L72 74Q69 78 66 75Q64 71 70 58Z"/>
    </g>`,
  cracker: `
    <path ${O} fill="#e53935" d="M26 40L74 40L74 60L26 60Z"/>
    <path ${O} fill="#c62828" d="M26 40L8 30L12 50L8 70L26 60Z"/>
    <path ${O} fill="#c62828" d="M74 40L92 30L88 50L92 70L74 60Z"/>
    <path fill="none" stroke="#ffca28" stroke-width="4" d="M32 40V60M68 40V60"/>
    <path fill="none" stroke="#fff59d" stroke-width="3" stroke-dasharray="4 4" d="M40 50H60"/>
    <g fill="#ffca28"><circle cx="50" cy="22" r="3"/><circle cx="40" cy="16" r="2"/><circle cx="60" cy="14" r="2"/><circle cx="46" cy="80" r="2.5"/><circle cx="58" cy="84" r="2"/></g>`,
  computer: `
    <rect ${O} fill="#37474f" x="8" y="14" width="84" height="54" rx="5"/>
    <rect fill="#80deea" x="15" y="21" width="70" height="40"/>
    <path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M24 32H52M24 42H66M24 52H44"/>
    <path ${O} fill="#90a4ae" d="M42 68H58L62 82H38Z"/><rect ${O} fill="#cfd8dc" x="18" y="82" width="64" height="10" rx="3"/>`,
  clock: `
    <circle ${O} fill="#ff8a65" cx="50" cy="50" r="42"/><circle ${O} fill="#fff" cx="50" cy="50" r="33"/>
    <path fill="none" stroke="#23384d" stroke-width="4" stroke-linecap="round" d="M50 22V27M50 73V78M22 50H27M73 50H78"/>
    <path fill="none" stroke="#e53935" stroke-width="5" stroke-linecap="round" d="M50 32V50L64 58"/>`,
  fireplace: `
    <path ${O} fill="#bf6a4a" d="M12 22H88V92H12Z"/><path ${O} fill="#8d6e63" d="M4 10H96V24H4Z"/>
    <path fill="none" stroke="#8a4630" stroke-width="2" d="M12 40H26M74 40H88M12 58H26M74 58H88M12 76H26M74 76H88"/>
    <path ${O} fill="#3e2723" d="M26 92V52Q26 36 50 36Q74 36 74 52V92Z"/>
    <path ${O} fill="#ff7043" d="M50 46Q70 66 62 86H38Q30 72 42 62Q44 68 47 68Q44 56 50 46Z"/>
    <path fill="#ffd54f" d="M51 66Q60 76 55 86H45Q42 76 51 66Z"/>`,
  bookcase: `
    <path ${O} fill="#a1887f" d="M14 6H86V94H14Z"/><path fill="#5d4037" d="M20 12H80V34H20ZM20 40H80V62H20ZM20 68H80V88H20Z"/>
    <g ${O}><path fill="#ef5350" d="M24 16H33V34H24Z"/><path fill="#ffca28" d="M33 14H42V34H33Z"/><path fill="#42a5f5" d="M42 18H52V34H42Z"/>
    <path fill="#66bb6a" d="M46 44H56V62H46Z"/><path fill="#ab47bc" d="M56 42H65V62H56Z"/><path fill="#ff7043" d="M65 45H75V62H65Z"/>
    <path fill="#26c6da" d="M24 72H34V88H24Z"/><path fill="#ec407a" d="M34 70H43V88H34Z"/></g>`,
  speaker: `
    <rect ${O} fill="#455a64" x="24" y="6" width="52" height="88" rx="6"/>
    <circle ${O} fill="#90a4ae" cx="50" cy="28" r="11"/><circle ${O} fill="#90a4ae" cx="50" cy="65" r="20"/>
    <circle fill="#23384d" cx="50" cy="65" r="8"/><circle fill="#23384d" cx="50" cy="28" r="4"/>`,
  console: `
    <path ${O} fill="#7e57c2" d="M26 30H74Q90 30 93 56Q96 80 84 80Q76 80 68 66H32Q24 80 16 80Q4 80 7 56Q10 30 26 30Z"/>
    <path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M30 40V56M22 48H38"/>
    <g ${O}><circle fill="#ffca28" cx="70" cy="42" r="5"/><circle fill="#ef5350" cx="78" cy="52" r="5"/></g>`,
  vacuum: `
    <path fill="none" stroke="#23384d" stroke-width="8" stroke-linecap="round" d="M44 60Q34 22 62 14Q80 12 82 34L86 82"/>
    <path fill="none" stroke="#90a4ae" stroke-width="3" stroke-linecap="round" d="M44 60Q34 22 62 14Q80 12 82 34L86 82"/>
    <path ${O} fill="#ef5350" d="M8 84V68Q10 52 30 52H42Q58 54 58 74V84Z"/><path ${O} fill="#b3e5fc" d="M24 60H42V72H24Z"/>
    <circle ${O} fill="#455a64" cx="20" cy="85" r="8"/><circle ${O} fill="#455a64" cx="48" cy="85" r="8"/><path ${O} fill="#455a64" d="M70 82H98V92H70Z"/>`,
  cupboard: `
    <path ${O} fill="#ffcc80" d="M6 14H94V86H6Z"/><path ${O} fill="#ffe0b2" d="M14 22H46V78H14ZM54 22H86V78H54Z"/>
    <path fill="none" stroke="#23384d" stroke-width="5" stroke-linecap="round" d="M39 44V56M61 44V56"/>`,
  microwave: `
    <rect ${O} fill="#cfd8dc" x="6" y="22" width="88" height="56" rx="5"/><rect ${O} fill="#37474f" x="14" y="31" width="50" height="38" rx="3"/>
    <ellipse fill="#ffca28" cx="39" cy="60" rx="17" ry="4"/><path fill="#ff8a65" d="M29 57Q39 40 49 57Z"/>
    <rect ${O} fill="#a5d6a7" x="71" y="31" width="16" height="9"/><g fill="#23384d"><circle cx="75" cy="50" r="2.5"/><circle cx="84" cy="50" r="2.5"/><circle cx="75" cy="60" r="2.5"/><circle cx="84" cy="60" r="2.5"/></g>`,
  sink: `
    <path ${O} fill="#ffe0b2" d="M8 46H92V94H8Z"/><path ${O} fill="none" d="M50 58V94"/><path ${O} fill="#b0bec5" d="M4 36H96V48H4Z"/>
    <path ${O} fill="#eceff1" d="M20 40H80L74 58H26Z"/>
    <path fill="none" stroke="#23384d" stroke-width="9" stroke-linecap="round" d="M62 36V18Q62 10 53 10Q44 10 44 20"/>
    <path fill="none" stroke="#cfd8dc" stroke-width="4" stroke-linecap="round" d="M62 36V18Q62 10 53 10Q44 10 44 20"/>
    <path fill="none" stroke="#29b6f6" stroke-width="4" stroke-linecap="round" d="M44 28V44"/>`,
  cooker: `
    <path ${O} fill="#eceff1" d="M8 36H92V94H8Z"/><path ${O} fill="#455a64" d="M4 28H96V38H4Z"/>
    <path ${O} fill="#ef5350" d="M24 12H56V28H24Z"/><path fill="none" stroke="#23384d" stroke-width="5" stroke-linecap="round" d="M56 16H70"/>
    <g fill="#23384d"><circle cx="22" cy="46" r="3.5"/><circle cx="40" cy="46" r="3.5"/><circle cx="60" cy="46" r="3.5"/><circle cx="78" cy="46" r="3.5"/></g>
    <rect ${O} fill="#ffb74d" x="20" y="56" width="60" height="30" rx="3"/><path fill="none" stroke="#fff" stroke-width="3" d="M26 71H74"/>`,
  dishwasher: `
    <path ${O} fill="#eceff1" d="M8 36H92V94H8Z"/><path ${O} fill="#b0bec5" d="M4 28H96V38H4Z"/>
    <path ${O} fill="#455a64" d="M16 48H84V88H16Z"/>
    <g ${O} fill="#fff"><circle cx="32" cy="66" r="11"/><circle cx="50" cy="66" r="11"/><circle cx="68" cy="66" r="11"/></g>
    <path fill="none" stroke="#4fc3f7" stroke-width="4" stroke-linecap="round" d="M22 83H78"/>`,
  kettle: `
    <path fill="none" stroke="#23384d" stroke-width="7" stroke-linecap="round" d="M66 32Q92 34 84 70H74"/>
    <path ${O} fill="#26a69a" d="M30 28H66L76 86H20Z"/><path ${O} fill="#26a69a" d="M29 38L10 30L23 58Z"/>
    <path ${O} fill="#00796b" d="M32 20H64V28H32Z"/><circle ${O} fill="#ffca28" cx="48" cy="14" r="5"/><path ${O} fill="#455a64" d="M16 86H80V94H16Z"/>`,
  toaster: `
    <path ${O} fill="#d9964f" d="M24 44V18Q36 8 48 18V44ZM52 44V18Q64 8 76 18V44Z"/>
    <path ${O} fill="#ef5350" d="M10 84V50Q10 40 20 40H80Q90 40 90 50V84Z"/><path ${O} fill="#455a64" d="M16 84H84V92H16Z"/>
    <path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M26 58H58"/><circle ${O} fill="#ffca28" cx="74" cy="60" r="6"/>`,
  bin: `
    <path ${O} fill="#90a4ae" d="M20 28H80L72 94H28Z"/><path ${O} fill="#607d8b" d="M14 18H86V28H14Z"/><path ${O} fill="#607d8b" d="M40 10H60V18H40Z"/>
    <path fill="none" stroke="#546e7a" stroke-width="4" stroke-linecap="round" d="M37 40L41 82M50 40V82M63 40L59 82"/>`,
  mirror: `
    <ellipse ${O} fill="#ffca28" cx="50" cy="50" rx="36" ry="45"/><ellipse ${O} fill="#b3e5fc" cx="50" cy="50" rx="27" ry="36"/>
    <path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="M38 52L56 28M44 66L64 40"/>`,
  washbasin: `
    <path ${O} fill="#e3f2fd" d="M40 56H60L64 94H36Z"/><path ${O} fill="#fff" d="M8 34H92Q90 62 64 62H36Q10 62 8 34Z"/>
    <path ${O} fill="#b0bec5" d="M46 34V16H66V24H54V34Z"/><path fill="none" stroke="#29b6f6" stroke-width="4" stroke-linecap="round" d="M62 28V40"/>`,
  washingmachine: `
    <rect ${O} fill="#eceff1" x="12" y="6" width="76" height="88" rx="4"/><path ${O} fill="#b0bec5" d="M12 6H88V24H12Z"/>
    <rect fill="#fff" x="18" y="11" width="24" height="8"/><circle ${O} fill="#ffca28" cx="74" cy="15" r="4"/>
    <circle ${O} fill="#90a4ae" cx="50" cy="58" r="27"/><circle ${O} fill="#e1f5fe" cx="50" cy="58" r="19"/>
    <path fill="#29b6f6" d="M31.500 60Q40 54 50 60T68.500 60Q67 76 50 76Q33 76 31.500 60Z"/><path fill="#ec407a" d="M42 64L52 56L60 66L50 72Z"/>`,
  towel: `
    <path ${O} fill="#8d6e63" d="M8 12H92V20H8Z"/><path ${O} fill="#4db6ac" d="M22 14H78V84H22Z"/>
    <path fill="#fff" d="M23.500 60H76.500V66H23.500ZM23.500 70H76.500V74H23.500Z"/><path fill="none" stroke="#23384d" stroke-width="3" stroke-linecap="round" d="M28 84V92M39 84V92M50 84V92M61 84V92M72 84V92"/>`,
  hairdryer: `
    <path ${O} fill="#ad1457" d="M54 52H72L66 92H50Z"/><path ${O} fill="#ec407a" d="M32 18H66Q90 20 90 38Q90 56 66 58H32Z"/>
    <path ${O} fill="#455a64" d="M22 24H32V52H22Z"/><circle ${O} fill="#f8bbd0" cx="68" cy="38" r="10"/>
    <path fill="none" stroke="#4fc3f7" stroke-width="4" stroke-linecap="round" d="M4 28H14M2 38H14M4 48H14"/>`,
  duck: `
    <path ${O} fill="#ffd54f" d="M12 52Q24 62 38 54Q30 44 32 32Q36 14 54 14Q72 14 74 32Q74 44 66 52Q88 56 86 72Q82 90 50 90Q14 90 12 52Z"/>
    <path ${O} fill="#ff7043" d="M73 30L92 34L73 42Z"/><circle fill="#23384d" cx="60" cy="29" r="4"/><path ${O} fill="#ffb300" d="M34 66Q50 58 62 68Q52 80 36 76Z"/>`,
  scarf: `
    <path ${O} fill="#e53935" d="M58 40H76V88H58Z"/><path ${O} fill="#ef5350" d="M14 22Q50 44 86 22V42Q50 64 14 42Z"/>
    <path fill="none" stroke="#fff" stroke-width="5" d="M34 32V50M52 35V54M59 62H75M59 74H75"/><path fill="none" stroke="#23384d" stroke-width="3" stroke-linecap="round" d="M61 88V95M67 88V95M73 88V95"/>`,
  santahat: `
    <path ${O} fill="#e53935" d="M16 70Q22 18 60 14Q82 14 88 50L74 42Q80 56 82 70Z"/><rect ${O} fill="#fff" x="8" y="66" width="82" height="20" rx="10"/><circle ${O} fill="#fff" cx="87" cy="52" r="10"/>`,
  antlers: `
    <path fill="none" stroke="#23384d" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" d="M38 80Q34 56 20 44V22M22 48L6 38M32 62L38 36M62 80Q66 56 80 44V22M78 48L94 38M68 62L62 36"/>
    <path fill="none" stroke="#a0693a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M38 80Q34 56 20 44V22M22 48L6 38M32 62L38 36M62 80Q66 56 80 44V22M78 48L94 38M68 62L62 36"/>
    <path ${O} fill="#e53935" d="M14 90Q50 70 86 90V96Q50 80 14 96Z"/>`,
  xmasjumper: `
    <path ${O} fill="#c62828" d="M34 12Q50 22 66 12L86 24L96 72L82 76L76 46V88H24V46L18 76L4 72L14 24Z"/>
    <path fill="none" stroke="#fff" stroke-width="4" d="M26 80H74M7 66L19 69M93 66L81 69"/>
    <path fill="#43a047" stroke="#fff" stroke-width="2" d="M50 28L62 46H56L66 60H34L44 46H38Z"/><path fill="#8d6e63" d="M46 61H54V69H46Z"/><g fill="#ffd54f"><circle cx="50" cy="28" r="4"/><circle cx="46" cy="52" r="2.500"/><circle cx="55" cy="55" r="2.500"/></g>`,
  elfcostume: `
    <path ${O} fill="#e53935" d="M34 62H50V94H34ZM50 62H66V94H50Z"/><path stroke="#fff" stroke-width="4" d="M35.500 74H48.500M51.500 74H64.500M35.500 84H48.500M51.500 84H64.500"/>
    <path ${O} fill="#43a047" d="M36 8Q50 18 64 8L82 18L92 50L78 54L70 34L76 68L66 62L58 70L50 62L42 70L34 62L24 68L30 34L22 54L8 50L18 18Z"/>
    <path ${O} fill="#e53935" d="M32 8L42 26L50 16L58 26L68 8Q50 18 32 8Z"/><path ${O} fill="#5d4037" d="M28 44H72V52H28Z"/><rect ${O} fill="#ffca28" x="44" y="42" width="12" height="12"/>`,
  elfshoes: `
    <path ${O} fill="#43a047" d="M22 30H44V60Q58 62 60 76H14Q2 72 6 60Q8 54 14 56Q12 64 22 64Z"/><path ${O} fill="#66bb6a" d="M56 30H78V64Q88 64 86 56Q92 54 94 60Q98 72 86 76H50Q52 62 56 60Z"/>
    <path ${O} fill="#e53935" d="M18 24H48V36H18ZM52 24H82V36H52Z"/><g ${O} fill="#ffca28"><circle cx="8" cy="53" r="5"/><circle cx="92" cy="53" r="5"/></g>`,
  tree: `
    <path ${O} fill="#8d6e63" d="M43 82H57V96H43Z"/><path ${O} fill="#43a047" d="M50 12L68 36H61L77 58H69L88 84H12L31 58H23L39 36H32Z"/>
    <path fill="none" stroke="#ffd54f" stroke-width="3" d="M36 40Q50 50 64 38M28 63Q50 74 72 60"/><g fill="#ef5350"><circle cx="50" cy="34" r="4"/><circle cx="40" cy="56" r="4"/><circle cx="30" cy="77" r="4"/><circle cx="70" cy="78" r="4"/></g><g fill="#42a5f5"><circle cx="61" cy="54" r="4"/><circle cx="50" cy="78" r="4"/></g>
    <path ${O} fill="#ffca28" d="M50 2L54 10L62 11L56 17L58 25L50 20L42 25L44 17L38 11L46 10Z"/>`,
  bench: `
    <path ${O} fill="#6d4c41" d="M16 52H24V88H16ZM76 52H84V88H76Z"/><path ${O} fill="#a1744f" d="M8 26H92V36H8ZM8 40H92V50H8ZM4 58H96V68H4Z"/>`,
  swing: `
    <path fill="none" stroke="#23384d" stroke-width="9" stroke-linecap="round" d="M8 92L22 12L36 92M64 92L78 12L92 92M20 12H80"/>
    <path fill="none" stroke="#ef5350" stroke-width="4" stroke-linecap="round" d="M8 92L22 12L36 92M64 92L78 12L92 92M20 12H80"/>
    <path ${O} fill="none" d="M40 14V66M60 14V66"/><path ${O} fill="#ffca28" d="M34 64H66V72H34Z"/>`,
  slide: `
    <path ${O} fill="none" d="M12 92V22M30 92V22M12 78H30M12 62H30M12 46H30"/><path ${O} fill="#ffca28" d="M8 28H40V38H8Z"/>
    <path ${O} fill="#42a5f5" d="M36 26Q54 32 60 56Q66 78 94 80V92Q58 92 50 64Q46 42 34 38Z"/>`,
  trampoline: `
    <path ${O} fill="none" d="M18 56V90M50 66V94M82 56V90"/><ellipse ${O} fill="#42a5f5" cx="50" cy="52" rx="45" ry="17"/><ellipse ${O} fill="#37474f" cx="50" cy="51" rx="34" ry="11"/>`,
  tent: `
    <path ${O} fill="#fb8c00" d="M50 14L96 86H4Z"/><path ${O} fill="#ffcc80" d="M50 14L70 86H30Z"/><path ${O} fill="#4e342e" d="M50 38L62 86H38Z"/><path ${O} fill="none" d="M50 14L45 6M50 14L55 6"/>`,
  snowman: `
    <circle ${O} fill="#fff" cx="50" cy="70" r="25"/><circle ${O} fill="#fff" cx="50" cy="36" r="17"/><path ${O} fill="#37474f" d="M38 6H62V20H70V25H30V20H38Z"/>
    <path ${O} fill="#e53935" d="M34 48Q50 58 66 48V55Q50 64 34 55Z"/><path ${O} fill="#ff7043" d="M50 36L66 40L50 42Z"/>
    <g fill="#23384d"><circle cx="43" cy="32" r="2.500"/><circle cx="56" cy="32" r="2.500"/><circle cx="50" cy="70" r="3"/><circle cx="50" cy="82" r="3"/></g><path ${O} fill="none" d="M26 64L8 52M74 64L92 52"/>`,
  fountain: `
    <path fill="none" stroke="#29b6f6" stroke-width="5" stroke-linecap="round" d="M50 36V10M50 14Q34 6 30 30M50 14Q66 6 70 30M34 50Q22 50 20 70M66 50Q78 50 80 70"/>
    <path ${O} fill="#b0bec5" d="M44 50H56V76H44Z"/><path ${O} fill="#cfd8dc" d="M26 38H74Q70 54 50 54Q30 54 26 38Z"/>
    <path ${O} fill="#cfd8dc" d="M6 74H94L86 94H14Z"/><path fill="#4fc3f7" d="M12 76H88L86 82H14Z"/>`,
  pool: `
    <ellipse ${O} fill="#eceff1" cx="50" cy="58" rx="47" ry="28"/><ellipse ${O} fill="#4fc3f7" cx="50" cy="56" rx="38" ry="20"/>
    <path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M24 54Q30 48 36 54T48 54M50 66Q56 60 62 66T74 66"/>
    <path fill="none" stroke="#23384d" stroke-width="8" stroke-linecap="round" d="M70 54V24Q70 16 78 16M84 58V30Q84 22 92 22"/><path fill="none" stroke="#cfd8dc" stroke-width="4" stroke-linecap="round" d="M70 54V24Q70 16 78 16M84 58V30Q84 22 92 22M70 38L84 42"/>`,
  treehouse: `
    <path ${O} fill="#8d6e63" d="M42 50H58L62 96H38Z"/><path ${O} fill="#43a047" d="M50 4Q74 2 78 20Q98 24 94 44Q92 60 74 58H26Q8 60 6 44Q2 24 22 20Q26 2 50 4Z"/>
    <path ${O} fill="#ffcc80" d="M28 34H72V62H28Z"/><path ${O} fill="#e53935" d="M22 36L50 16L78 36Z"/><path ${O} fill="#6d4c41" d="M34 44H46V62H34Z"/><path ${O} fill="#81d4fa" d="M53 42H65V52H53Z"/>
    <path ${O} fill="none" d="M70 62V94M82 62V94M70 72H82M70 83H82"/><path ${O} fill="#a1744f" d="M20 60H86V67H20Z"/>`,
  football: `
    <circle ${O} fill="#fff" cx="50" cy="50" r="42"/><path ${O} fill="#23384d" d="M50 34L65 45L59 62H41L35 45Z"/><path ${O} fill="none" d="M50 34V10M65 45L89 38M59 62L73 83M41 62L27 83M35 45L11 38"/>`,
  car: `
    <path ${O} fill="#e53935" d="M4 70V54Q6 46 20 45L32 28Q35 24 42 24H64Q70 24 74 29L84 45Q96 47 96 58V70Z"/>
    <path ${O} fill="#b3e5fc" d="M30 45L38 32H50V45ZM56 32H65L74 45H56Z"/><path ${O} fill="none" d="M53 45V68M58 53H64"/><circle ${O} fill="#ffeb3b" cx="91" cy="56" r="4"/>
    <g ${O}><circle fill="#37474f" cx="25" cy="70" r="12"/><circle fill="#37474f" cx="75" cy="70" r="12"/><circle fill="#cfd8dc" cx="25" cy="70" r="5"/><circle fill="#cfd8dc" cx="75" cy="70" r="5"/></g>`,
  motorbike: `
    <g ${O}><circle fill="#37474f" cx="21" cy="70" r="17"/><circle fill="#37474f" cx="79" cy="70" r="17"/><circle fill="#cfd8dc" cx="21" cy="70" r="7"/><circle fill="#cfd8dc" cx="79" cy="70" r="7"/></g>
    <path fill="none" stroke="#23384d" stroke-width="6" stroke-linecap="round" d="M79 70L64 28L76 24"/><path ${O} fill="#90a4ae" d="M36 58H62V76H36Z"/>
    <path ${O} fill="#1e88e5" d="M38 42Q54 30 68 42L62 58H36Z"/><path ${O} fill="#4e342e" d="M8 44Q24 36 42 44L38 54H16Z"/><circle ${O} fill="#ffeb3b" cx="72" cy="38" r="6"/>`,
  scooter: `
    <path fill="none" stroke="#23384d" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M18 80H66L78 74L66 14M54 16L78 12"/>
    <path fill="none" stroke="#ec407a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M18 80H66L78 74L66 14M54 16L78 12"/><g ${O} fill="#cfd8dc"><circle cx="16" cy="86" r="8"/><circle cx="82" cy="86" r="8"/></g>`,
  skateboard: `
    <path ${O} fill="#ab47bc" d="M4 38Q10 50 22 50H78Q90 50 96 38L100 44Q94 60 80 60H20Q6 60 0 44Z"/><g ${O} fill="#ffca28"><circle cx="26" cy="70" r="9"/><circle cx="74" cy="70" r="9"/></g>`,
  toolbox: `
    <path ${O} fill="none" d="M34 34V20H66V34"/><path ${O} fill="#e53935" d="M8 34H92V86H8Z"/><path ${O} fill="#c62828" d="M8 34H92V52H8Z"/><path ${O} fill="#ffca28" d="M42 46H58V60H42Z"/>`,
  ladder: `
    <path fill="none" stroke="#23384d" stroke-width="10" stroke-linecap="round" d="M30 94L36 6M70 94L64 6M35 24H65M34 42H66M33 60H67M32 78H68"/>
    <path fill="none" stroke="#ffca28" stroke-width="5" stroke-linecap="round" d="M30 94L36 6M70 94L64 6M35 24H65M34 42H66M33 60H67M32 78H68"/>`,
  helmet: `
    <path ${O} fill="#26a69a" d="M8 66Q6 20 50 18Q94 20 92 66Z"/><path ${O} fill="#00796b" d="M4 64H96V74H4Z"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M34 32Q28 42 28 52M50 28V52M66 32Q72 42 72 52"/><path ${O} fill="none" d="M24 74Q36 96 50 92Q64 96 76 74"/>`,
  robot: `
    <path ${O} fill="none" d="M50 16V6"/><circle ${O} fill="#ef5350" cx="50" cy="6" r="4"/><rect ${O} fill="#90a4ae" x="28" y="16" width="44" height="30" rx="6"/><rect ${O} fill="#b0bec5" x="24" y="50" width="52" height="30" rx="5"/>
    <g ${O} fill="#ffeb3b"><circle cx="41" cy="29" r="5"/><circle cx="59" cy="29" r="5"/></g><path ${O} fill="none" d="M42 39H58"/><path ${O} fill="#607d8b" d="M10 52H20V74H10ZM80 52H90V74H80ZM32 80H44V95H32ZM56 80H68V95H56Z"/>
    <path ${O} fill="#4fc3f7" d="M36 57H64V67H36Z"/>`,
} satisfies Record<string, string>;

/** Pokój w przekroju: ściana, podłoga, ewentualnie kafelki. */
const room = (wall: string, tiles = false): string => `
  <path ${O} fill="${wall}" d="M6 10H94V90H6Z"/>
  <path fill="#d7b98e" d="M7.5 76H92.5V88.5H7.5Z"/>
  ${tiles ? '<path fill="none" stroke="#b3e5fc" stroke-width="1.5" d="M8 30H92M8 50H92M30 12V75M54 12V75M78 12V75"/>' : ""}
  <path ${O} fill="none" d="M6 76H94"/>`;

/** Dom w przekroju z podświetlonym piętrem i strzałką: upstairs / downstairs. */
const house = (up: boolean): string => `
  <path ${O} fill="${up ? "#ffe082" : "#fff8e1"}" d="M10 22H90V50H10Z"/>
  <path ${O} fill="${up ? "#fff8e1" : "#ffe082"}" d="M10 50H90V90H10Z"/>
  <path ${O} fill="#ef5350" d="M4 22L50 4L96 22Z"/>
  <path ${O} fill="none" d="M62 90V74H80V90M62 82H80"/>
  <path fill="#1e88e5" d="${up ? "M30 26L40 40H34V46H26V40H20Z" : "M30 90L40 76H34V70H26V76H20Z"}"/>`;

const ART_CORE: Readonly<Record<string, string>> = {
  ...ART_BASE,

  bedroom: `${room("#fff3e0")}<rect ${O} fill="#81d4fa" x="62" y="20" width="22" height="20"/>
    <g transform="translate(10 40) scale(.6)">${ART_BASE.bed}</g>
    <g transform="translate(16 12) scale(.35)">${ART_BASE.wardrobe}</g>`,
  livingroom: `${room("#f1f8e9")}<g transform="translate(30 14) scale(.4)">${ART_BASE.tv}</g>
    <g transform="translate(14 48) scale(.5)">${ART_BASE.sofa}</g>
    <g transform="translate(58 50) scale(.4)">${ART_BASE.armchair}</g>`,
  kitchen: `${room("#fffde7")}<g transform="translate(10 12) scale(.62)">${ART_BASE.fridge}</g>
    <path ${O} fill="#bcaaa4" d="M42 52H90V76H42Z"/><path ${O} fill="#90a4ae" d="M42 46H90V52H42Z"/>
    <path ${O} fill="none" d="M66 52V76"/><path ${O} fill="none" d="M74 46V38Q74 34 80 34"/>`,
  garage: `
    <path ${O} fill="#cfd8dc" d="M6 40L50 12L94 40V90H6Z"/>
    <path ${O} fill="#90a4ae" d="M20 50H80V90H20Z"/>
    <path stroke="#607d8b" stroke-width="2" d="M20 60H80M20 70H80M20 80H80"/>
    <text x="50" y="88" font-size="30" text-anchor="middle">🚗</text>`,
  garden: `
    <path fill="#e1f5fe" d="M6 10H94V70H6Z"/>
    <path ${O} fill="#c5e1a5" d="M6 66H94V92H6Z"/>
    <path ${O} fill="#8d6e63" d="M44 38H54V72H44Z"/>
    <circle ${O} fill="#66bb6a" cx="49" cy="30" r="20"/>
    <g fill="#f48fb1"><circle cx="20" cy="80" r="4"/><circle cx="72" cy="84" r="4"/><circle cx="84" cy="76" r="4"/></g>
    <g fill="#fff176"><circle cx="30" cy="86" r="3.5"/><circle cx="62" cy="78" r="3.5"/></g>`,
  upstairs: `${house(true)}`,
  downstairs: `${house(false)}`,
  bathroom: `${room("#e1f5fe", true)}<g transform="translate(8 46) scale(.55)">${ART_BASE.bath}</g>
    <g transform="translate(58 36) scale(.4)">${ART_BASE.shower}</g>
    <g transform="translate(60 58) scale(.32)">${ART_BASE.toilet}</g>`,
};


/* ---------- Sceny do przyimków: rzecz i mebel w układzie 160×104 ---------- */

export type Prep = "in" | "on" | "under" | "behind" | "in front of" | "next to" | "between";

/** Punkty zaczepienia na rysunku mebla (w jego własnej siatce 100×100). */
type Anchor = {
  /** Środek górnej powierzchni — tam „on". */
  readonly top: readonly [number, number];
  /** Wolne miejsce pod meblem — tam „under"; brak, gdy go nie ma. */
  readonly under?: readonly [number, number, number];
  /** Prawa krawędź — zza niej wyglądają rzeczy „behind". */
  readonly edge: number;
};

export const ANCHOR: Readonly<Record<string, Anchor>> = {
  sofa: { top: [50, 50], edge: 94 },
  armchair: { top: [50, 56], edge: 86 },
  wardrobe: { top: [50, 8], edge: 82 },
  bed: { top: [52, 54], edge: 92 },
  fridge: { top: [50, 6], edge: 74 },
  tv: { top: [50, 18], edge: 92 },
  desk: { top: [50, 36], under: [38, 82, 24], edge: 94 },
  table: { top: [50, 34], under: [50, 84, 24], edge: 94 },
  chair: { top: [50, 50], under: [50, 86, 18], edge: 76 },
};

const G = 90;

/**
 * Zawartość obrazka: `thing` (emoji) i meble `a` (oraz `b` przy „between").
 * Dla „in" `a` to pokój albo miejsce (bedroom, kitchen, garden…).
 */
export function sceneBody(prep: Prep, thing: string, a: string, b = ""): string {
  const at = (key: string, cx: number, s: number): string =>
    `<g transform="translate(${cx - 50 * s} ${G - 92 * s}) scale(${s})">${ART_CORE[key] ?? ""}</g>`;
  const t = (x: number, y: number, size: number): string =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${thing}</text>`;
  const floor = `<path d="M4 ${G + 2}H156" stroke="#c9d6de" stroke-width="2" stroke-linecap="round"/>`;
  const anchor = ANCHOR[a] ?? { top: [50, 40] as const, edge: 90 };
  const s = 0.9;
  switch (prep) {
    case "in":
      return `${at(a, 80, 1)}${t(80, G - 6, 26)}`;
    case "on": {
      const [tx, ty] = anchor.top;
      return `${floor}${at(a, 80, s)}${t(80 + (tx - 50) * s, G - (92 - ty) * s + 5, 28)}`;
    }
    case "under": {
      const [ux, uy, size] = anchor.under ?? [50, 80, 20];
      return `${floor}${at(a, 80, s)}${t(80 + (ux - 50) * s, G - (92 - uy) * s, size)}`;
    }
    case "behind":
      return `${floor}${t(80 + (anchor.edge - 50) * s - 10, G - 4, 36)}${at(a, 80, s)}`;
    case "in front of":
      return `${floor}${at(a, 80, s)}${t(72, G + 5, 32)}`;
    case "next to":
      return `${floor}${at(a, 58, s)}${t(58 + (anchor.edge - 50) * s + 22, G, 28)}`;
    case "between":
      return `${floor}${at(a, 36, 0.62)}${at(b, 124, 0.62)}${t(80, G, 26)}`;
  }
}

/** Pełny obrazek 160×104 do wstawienia w <svg viewBox="0 0 160 104">. */
export const sceneSvg = sceneBody;

/** To samo, ale zmieszczone w siatce 100×100 fiszki. */
const card = (prep: Prep, thing: string, a: string, b = "", s = 0.95): string =>
  `<g transform="translate(${50 - 80 * s} ${50 - 52 * s}) scale(${s})">${sceneBody(prep, thing, a, b)}</g>`;

export const ART: Readonly<Record<string, string>> = {
  ...ART_CORE,
  prep_in: card("in", "🐭", "bedroom"),
  prep_on: card("on", "🐱", "table"),
  prep_under: card("under", "⚽", "table"),
  prep_behind: card("behind", "🐱", "wardrobe"),
  prep_front: card("in front of", "🐱", "wardrobe"),
  prep_next: card("next to", "🐱", "sofa", "", 0.78),
  prep_between: card("between", "⚽", "sofa", "armchair", 0.62),
};
