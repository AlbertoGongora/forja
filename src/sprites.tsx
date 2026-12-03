// Sprites pixel art originales (16×16). '.' = transparente.
// k = contorno, a = color base, b = sombra, c = brillo, e = ojos, w = blanco/hueso, r = acento
const G: Record<string, string[]> = {
  slime: [
    '................', '................', '................', '......kkkk......',
    '....kkaaaakk....', '...kaaccaaaak...', '..kaacwaaaaaak..', '..kaaaaaaaaaak..',
    '.kaaaekaaekaaak.', '.kaaaekaaekaaak.', '.kaaaaaaaaaaaak.', '.kbaaaarraaaabk.',
    '.kbbaaaaaaaabbk.', '..kbbbbbbbbbbk..', '...kkkkkkkkkk...', '................',
  ],
  bat: [
    '................', '................', '.k............k.', '.kk....kk....kk.',
    '.kak..kaak..kak.', '.kaak.kaak.kaak.', '.kaaakaaaakaaak.', '.kaaaaeaaeaaaak.',
    '.kbaaaaaaaaaabk.', '..kbaakwwkaabk..', '..kb.kaaaak.bk..', '..k..kbaabk..k..',
    '.......kk.......', '................', '................', '................',
  ],
  rat: [
    '................', '................', '................', '....kk..kk......',
    '...krrk.krrk....', '...kaakkaaak....', '..kaaaaaaaaak....', '.kaeaaaaaaaaak..',
    'kwaaaaaaaaaaaak.', '.kkaaaaaaaaaabk.', '...kbaaaaaaabk.k', '....kbbbbbbbk.kk',
    '....k.k...k.kk..', '................', '................', '................',
  ],
  imp: [
    '................', '...k........k...', '...kk......kk...', '....kakkkkak....',
    '....kaaaaaak....', '...kaeaaaaeak...', '...kaaawwaaak...', '....kaaaaaak....',
    '..kkkbaaaabkkk..', '.kaakaaaaaakaak.', '..kk.kaaaak.kk..', '.....kaaaak.....',
    '.....kakkak..k..', '.....kk..kk.kak.', '.............k..', '................',
  ],
  mushroom: [
    '................', '.....kkkkkk.....', '...kkaawaaakk...', '..kaawwaaawaak..',
    '.kaaaaaawwaaaak.', '.kawwaaaaaaawak.', '.kaaaaaaaaaaaak.', '..kkkkkkkkkkkk..',
    '....kwwwwwwk....', '....kwekkewk....', '....kwwwwwwk....', '....kwwrrwwk....',
    '....kbwwwwbk....', '.....kkkkkk.....', '................', '................',
  ],
  snail: [
    '................', '................', '................', '.........kkkk...',
    '.......kkaabbk..', '......kaabbaabk.', '.....kabbaakbak.', '.....kabakkbbak.',
    '..k.kabbaaaabak.', '.kek.kabbbbbak..', '.kwk..kaaaaak...', '.kwwkkkkkkkkkk..',
    '..kwwwwwwwwwwwk.', '...kkkkkkkkkkkk.', '................', '................',
  ],
  goblin: [
    '................', '................', '.....kkkkkk.....', '.kk.kaaaaaak.kk.',
    '.kakaaaaaaaakak.', '..kaaeaaaaeaak..', '...kaaaaaaaak...', '...kaawkkwaak...',
    '....kaaaaaak....', '...kkrrrrrrkk...', '..kakrrrrrrkak..', '..kk.krrrrk.kk..',
    '.....kbbbbk.....', '.....kb..bk.....', '....kkk..kkk....', '................',
  ],
  wolf: [
    '................', '..k.........k...', '..kk.......kk...', '..kak.....kak...',
    '..kaakkkkkaak...', '..kaaaaaaaaak...', '.kaaeaaaaaeaak..', '.kaaaaaaaaaaak..',
    '.kbaaaaaaaaabk..', '..kbaawwwaabk...', '..kbawkkkwabk...', '...kbwwwwwbk....',
    '....kbaaabk.....', '.....kkkkk......', '................', '................',
  ],
  skeleton: [
    '................', '.....kkkkkk.....', '....kwwwwwwk....', '...kwwwwwwwwk...',
    '...kwkkwwkkwk...', '...kwkekwkekk...', '...kwwwwwwwwk...', '....kwwkkwwk....',
    '.....kwwwwk.....', '.....kwkwkk.....', '....kkwwwwkk....', '...kwk.ww.kwk...',
    '...kw..ww..wk...', '.......ww.......', '......kwwk......', '.....kk..kk.....',
  ],
  bird: [
    '................', '.......kkk......', '......kaaak.....', '......kaeakrr...',
    '......kaaak.....', '.kkk..kaaak..kkk', 'kaaakkaaaaakkaaa', 'kbaaaaaaaaaaaaab',
    '.kbbaaaaaaaaabk.', '...kbbaaaaabk...', '.....kbaaabk....', '......krrrk.....',
    '.....kr.k.rk....', '................', '................', '................',
  ],
  worm: [
    '................', '................', '..........kkk...', '.........kaaak..',
    '.........kaeak..', '....kkk..kaaak..', '...kaaak.kaak...', '..kaabaakaak....',
    '..kab.kaaak.....', '.kab...kkk......', '.kab............', 'kaab............',
    'kabk............', '.kk.............', '................', '................',
  ],
  spider: [
    '................', '................', 'k..k.......k..k.', '.k..k.kkk.k..k..',
    '..k..kaaak..k...', '...kkaaaaakk....', 'kk..kaeaeak..kk.', '..kkkaaaaakkk...',
    '....kbaaabk.....', '..kk.kbbbk.kk...', '.k..k.kkk.k..k..', 'k..k.......k..k.',
    '................', '................', '................', '................',
  ],
  snake: [
    '................', '................', '.....kkkk.......', '....kaaaak......',
    '...kaeaaeak.....', '...kaaaaaak.....', '....kaarrk......', '.....kaak.......',
    '.....kaaak......', '......kaaak.....', '..kkk..kaaak....', '.kaaak..kaak....',
    '.kaaaakkaaak....', '..kaaaaaaak.....', '...kkkkkkk......', '................',
  ],
  chest: [
    '................', '................', '...kkkkkkkkkk...', '..kaaaaaaaaaak..',
    '..kabbbbbbbbak..', '..kaaaarraaaak..', '..kkkkkkkkkkkk..', '..kwkwkwkwkwkk..',
    '..krrerrrrerrk..', '..kwkwkwkwkwkk..', '..kaaaaaaaaaak..', '..kabbbbbbbbak..',
    '..kaaaaaaaaaak..', '...kkkkkkkkkk...', '................', '................',
  ],
  tornado: [
    '................', '..kkkkkkkkkkkk..', '.kaaaaaaaaaaaak.', '..kkbbbbbbbbkk..',
    '...kaaaaaaaak...', '....kkbbbbkk....', '.....kaeaek.....', '.....kaaaak.....',
    '......kbbk......', '......kaak......', '.......kk.......', '........k.......',
    '.......k........', '................', '................', '................',
  ],
  knight: [
    '................', '.......kk.......', '......krrk......', '.....kkkkkk.....',
    '....kaaaaaak....', '...kaaaaaaaak...', '...kakkkkkkak...', '...kkekkkkekk...',
    '...kakkkkkkak...', '...kaaaaaaaak...', '....kbabbabk....', '...kkaaaaaakk...',
    '..kaakbbbbkaak..', '..kaak....kaak..', '...kk......kk...', '................',
  ],
  golem: [
    '................', '....kkkkkkkk....', '...kaaaaaaaak...', '...kaekaaekak...',
    '...kaaaaaaaak...', '...kabbbbbbak...', '.kkkaaaaaaaakkk.', 'kaaakbaaaabkaaak',
    'kaabkaarraakbaak', 'kaak.kaaaak.kaak', '.kk.kaabbaak.kk.', '....kaak.kaak...',
    '...kaaak.kaaak..', '...kkkk...kkkk..', '................', '................',
  ],
  octopus: [
    '................', '.....kkkkkk.....', '....kaaaaaak....', '...kaacaaaaak...',
    '...kaeaaaaeak...', '...kaaaaaaaak...', '....kaaaaaak....', '..kakakakakak...',
    '.ka.ka.kk.ak.ak.', '.k..ka.ka.ak..k.', '....k..k..k.....', '................',
    '................', '................', '................', '................',
  ],
  // ===== Héroes (avatares) =====
  hero_guerrero: [
    '................',
    '.....kkkkkk.....',
    '....kwwwwwwk....',
    '...kwwwrrwwwk...',
    '...kwkkkkkkwk...',
    '...kksesseskk...',
    '....kssssssk....',
    '...kkaaaaaakk.k.',
    '..kaacaaaacaakwk',
    '..ksakaaaakaskwk',
    '..kk.krrrrk.kkwk',
    '.....kbbbbk..kk.',
    '.....kbkkbk.....',
    '.....kbk.kbk....',
    '....kkkk.kkkk...',
    '................',
  ],
  hero_maga: [
    '.......kk.......',
    '......kaak......',
    '.....kaacak.....',
    '....kaaaaaak....',
    '..kkkkkkkkkkkk..',
    '...khsesseshk...',
    '...khssssssh.k..',
    '...khhkaakhhk.k.',
    '....kaaaaaak.krk',
    '...kaacaacaakwk.',
    '...ksaaaaaaskwk.',
    '...kkaaaaaakk.k.',
    '....kaaaaaak..k.',
    '....kbbbbbbk....',
    '....kkkkkkkk....',
    '................',
  ],
  hero_monje: [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '...khhhhhhhhk...',
    '...khsesseshk...',
    '....kssssssk....',
    '.....kssssk.....',
    '...kkaaaaaakk...',
    '..kssaaaaaasssk.',
    '..kssarrrraksk..',
    '...kkaaaaaakk...',
    '.....kaaaaak....',
    '.....kak.kak....',
    '.....ksk.ksk....',
    '....kkkk.kkkk...',
    '................',
  ],
  hero_arquera: [
    '................',
    '.....kkkkkk.....',
    '....kaaaaaak....',
    '...kaaaaaaaak...',
    '...khsesseshk...',
    '...khssssssh.k.k',
    '...khhkssk.hk.kw',
    '...kkaaaaaakk.kw',
    '..kaacaaaacaakw.',
    '..ksakaaaakask.w',
    '..kk.krrrrk.kkkw',
    '.....kbbbbk...k.',
    '.....kbkkbk.....',
    '.....kbk.kbk....',
    '....kkkk.kkkk...',
    '................',
  ],
  hero_caballero: [
    '.......kk.......',
    '......krrk......',
    '.....kwwwwk.....',
    '....kwwwwwwk....',
    '....kwkkkkwk....',
    '....kwkeekwk....',
    '....kwwwwwwk....',
    '..kkkwaaaawkkk..',
    '.kwwkaacaaakwwk.',
    '.kwwkaaaaaakwwk.',
    '..kkkrrrrrrkkk..',
    '....kwwkkwwk....',
    '....kwk..kwk....',
    '....kwk..kwk....',
    '...kkkk..kkkk...',
    '................',
  ],
  hero_picaro: [
    '................',
    '.....kkkkkk.....',
    '....kbbbbbbk....',
    '...kbbbbbbbbk...',
    '...kbkkkkkkbk...',
    '...kbsesseskb...',
    '....kssssssk....',
    '...kkbbbbbbkk...',
    '..kbbabbbbabbk..',
    '..ksbkbbbbkbsk..',
    '..kwk.krrk..kk..',
    '..kw.kbbbbk.....',
    '.....kbkkbk.....',
    '.....kbk.kbk....',
    '....kkkk.kkkk...',
    '................',
  ],
  // ===== Jefes =====
  ghost: [
    '................', '.....kkkkkk.....', '....kwwwwwwk....', '...kwwwwwwwwk...',
    '...kwkkwwkkwk...', '..kwwkekwkekwk..', '..kwwwwwwwwwwk..', '..kwwwwkkwwwwk..',
    '..kwwwwkkwwwwk..', '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..', '..kwkwwkwwkwwk..',
    '..kk.kwk.kwkk...', '......k...k.....', '................', '................',
  ],
  lich: [
    '................', '......kkkk......', '....kkaaaakk....', '...kaaaaaaaak...',
    '..kaakwwwwkaak..', '..kakwkwwkwkak..', '..kakwewwewkak..', '..kakwwkkwwkak..',
    '..kaakwwwwkaak..', '.kaaaakwwkaaaak.', '.kaaaaakkaaaaak.', 'kaaarraaaarraaak',
    'kbaaaaaaaaaaaabk', '.kbbaaaaaaaabbk.', '..kkkkkkkkkkkk..', '................',
  ],
  hydra: [
    '................', '.kk....kk....kk.', 'kaek..kaek..kaek', 'kaak..kaak..kaak',
    '.kak...kak..kak.', '..kak..kak.kak..', '...kak.kak.kak..', '....kakkakkak...',
    '....kaaaaaaak...', '...kaaaaaaaaak..', '..kaabbbbbbbaak.', '..kabbbbbbbbbak.',
    '..kaaaaaaaaaaak.', '...kak.....kak..', '...kkk.....kkk..', '................',
  ],
  dragon: [
    '................', '...k........k...', '..kak......kak..', '..kaakkkkkkaak..',
    '..kaaaaaaaaaak..', '.kaaeaaaaaaeaak.', '.kaaaaaaaaaaaak.', '.kaaawaaaawaaak.',
    '..kaaakkkkaaak..', '.kkkkaaaaaakkkk.', 'kaaaakkrrkkaaaak', 'kaabaaaaaaaabaak',
    '.kk.kaaaaaak.kk.', '....krk..krk....', '....kkk..kkk....', '................',
  ],
}

const P: Record<string, Record<string, string>> = {
  verde: { k: '#10241a', a: '#5bd46a', b: '#2f8f45', c: '#c8ffcf', e: '#10241a', w: '#ffffff', r: '#ff6b8a' },
  gris: { k: '#16161c', a: '#9a96a8', b: '#5f5b6e', c: '#d8d4e6', e: '#ff3b3b', w: '#f2f2f2', r: '#ff9fb0' },
  morado: { k: '#160b22', a: '#8a55d6', b: '#55309a', c: '#d1b2ff', e: '#ffe14d', w: '#ffffff', r: '#ff4d6d' },
  rojo: { k: '#24070b', a: '#e24848', b: '#992334', c: '#ffb0a8', e: '#ffe14d', w: '#fff4d6', r: '#ffd75e' },
  seta: { k: '#2a0c0c', a: '#e0413c', b: '#9c2420', c: '#ffd0c0', e: '#2a0c0c', w: '#fbeed8', r: '#e8a090' },
  caracol: { k: '#22160a', a: '#d99a3e', b: '#8f5a22', c: '#ffe0a0', e: '#22160a', w: '#b6e08a', r: '#ffd75e' },
  goblin: { k: '#0f1a0a', a: '#7fbf3f', b: '#4c7d22', c: '#d0f0a0', e: '#ffdf3f', w: '#ffffff', r: '#8c5a2b' },
  orco: { k: '#0b140a', a: '#4e8a3a', b: '#2e5a22', c: '#a0d080', e: '#ff3b3b', w: '#f0f0e0', r: '#5a3a1e' },
  ogro: { k: '#140b1a', a: '#a77ad0', b: '#6a4294', c: '#e0c8ff', e: '#ff3b3b', w: '#ffffff', r: '#6b4226' },
  lobo: { k: '#121216', a: '#7c8496', b: '#4a5062', c: '#c8d0e0', e: '#ffdf3f', w: '#f4f4f4', r: '#ff6b6b' },
  dorado: { k: '#231806', a: '#e0b03e', b: '#9c7420', c: '#fff0b0', e: '#ff3b3b', w: '#ffffff', r: '#ff6b6b' },
  hueso: { k: '#16161c', a: '#e6e0cf', b: '#a8a08a', c: '#ffffff', e: '#ff3b3b', w: '#efe9d8', r: '#ff3b3b' },
  arpia: { k: '#1a0f1f', a: '#c06ad8', b: '#7a3a94', c: '#f0c8ff', e: '#ffe14d', w: '#ffffff', r: '#ffb03b' },
  rosa: { k: '#24101a', a: '#f08cb4', b: '#b05080', c: '#ffd8e8', e: '#24101a', w: '#ffffff', r: '#ffd75e' },
  negro: { k: '#08080c', a: '#3a3a4a', b: '#22222e', c: '#7a7a90', e: '#ff3b3b', w: '#ffffff', r: '#ff3b3b' },
  escorpion: { k: '#1f0a06', a: '#d0602a', b: '#8a3a16', c: '#ffb080', e: '#ffe14d', w: '#ffffff', r: '#ffe14d' },
  serpiente: { k: '#08180f', a: '#3ec08a', b: '#1f7a52', c: '#b0ffd8', e: '#ffe14d', w: '#ffffff', r: '#ff3b3b' },
  cofre: { k: '#1a0e04', a: '#b07434', b: '#6e4418', c: '#e8b070', e: '#ffe14d', w: '#f4f0e0', r: '#ffd75e' },
  viento: { k: '#0a1824', a: '#8ad8ff', b: '#3a90c0', c: '#e0f6ff', e: '#0a1824', w: '#ffffff', r: '#ffffff' },
  acero: { k: '#0c0e16', a: '#8a9ab8', b: '#4c5a78', c: '#d8e2f6', e: '#ff3b3b', w: '#ffffff', r: '#d03a3a' },
  piedra: { k: '#14120e', a: '#8f866e', b: '#5a5444', c: '#c8c0a6', e: '#58e0ff', w: '#ffffff', r: '#58e0ff' },
  kraken: { k: '#14081e', a: '#b04ac0', b: '#702a80', c: '#f0b0ff', e: '#ffe14d', w: '#ffffff', r: '#ffffff' },
  vampiro: { k: '#0a0410', a: '#2a2038', b: '#16101e', c: '#7a5a9a', e: '#ff2b2b', w: '#f4e8e8', r: '#ff2b2b' },
  // héroes: s piel, h pelo, a ropa, b sombra, c brillo, w metal, r acento
  h1: { k: '#14101a', s: '#f2c9a0', e: '#1a1020', h: '#5a3a1e', a: '#c0392b', b: '#7a1f18', c: '#ff8a7a', w: '#d8dce8', r: '#ffd75e' },
  h2: { k: '#14101a', s: '#c98d5e', e: '#1a1020', h: '#1e140c', a: '#2f6fd0', b: '#1a3f80', c: '#8ac0ff', w: '#d8dce8', r: '#ffd75e' },
  h3: { k: '#14101a', s: '#8a5a38', e: '#1a1020', h: '#0e0a08', a: '#2fa060', b: '#1a6a3c', c: '#90f0b0', w: '#d8dce8', r: '#ff9a3b' },
  h4: { k: '#14101a', s: '#f6d6b8', e: '#1a1020', h: '#e8c050', a: '#7a3fc0', b: '#4a2280', c: '#c8a0ff', w: '#d8dce8', r: '#4dffd0' },
  h5: { k: '#14101a', s: '#e0a878', e: '#1a1020', h: '#b84a1e', a: '#3a3a4a', b: '#22222e', c: '#8a8aa0', w: '#c8d0e0', r: '#ff4d6d' },
  h6: { k: '#14101a', s: '#d8b090', e: '#1a1020', h: '#9a9aa8', a: '#e0a020', b: '#9a6a10', c: '#fff0a0', w: '#e8ecf4', r: '#c0392b' },
  // jefes
  liche: { k: '#08060e', a: '#4a2a7a', b: '#2a1648', c: '#9a6ad0', e: '#4dff9a', w: '#e8e2d0', r: '#4dff9a' },
  hidra: { k: '#06140e', a: '#2fa070', b: '#1a6a48', c: '#90f0c0', e: '#ff3b3b', w: '#ffffff', r: '#ffd75e' },
  behemot: { k: '#120818', a: '#6a3a9a', b: '#3e1e62', c: '#b88ae8', e: '#ffd75e', w: '#ffffff', r: '#ff6b2b' },
  espectro: { k: '#0e1420', a: '#c8d8ff', b: '#8aa0d8', c: '#ffffff', e: '#3b6bff', w: '#dce6ff', r: '#3b6bff' },
  dragonrojo: { k: '#200606', a: '#d03030', b: '#801818', c: '#ff9a7a', e: '#ffe14d', w: '#fff0c0', r: '#ffb03b' },
  titan: { k: '#100e0a', a: '#a08a5a', b: '#6a5a38', c: '#e0d0a0', e: '#ff8a2b', w: '#ffffff', r: '#ff8a2b' },
  leviatan: { k: '#04101e', a: '#2a70d0', b: '#16408a', c: '#90c8ff', e: '#ffe14d', w: '#ffffff', r: '#ffffff' },
}

// Bestiario → [plantilla, paleta]
export const SPRITES: Record<string, [string, string]> = {
  // avatares
  'av-guerrero-h1': ['hero_guerrero', 'h1'],
  'av-guerrero-h2': ['hero_guerrero', 'h2'],
  'av-guerrero-h3': ['hero_guerrero', 'h3'],
  'av-guerrero-h4': ['hero_guerrero', 'h4'],
  'av-guerrero-h5': ['hero_guerrero', 'h5'],
  'av-guerrero-h6': ['hero_guerrero', 'h6'],
  'av-maga-h1': ['hero_maga', 'h1'],
  'av-maga-h2': ['hero_maga', 'h2'],
  'av-maga-h3': ['hero_maga', 'h3'],
  'av-maga-h4': ['hero_maga', 'h4'],
  'av-maga-h5': ['hero_maga', 'h5'],
  'av-maga-h6': ['hero_maga', 'h6'],
  'av-monje-h1': ['hero_monje', 'h1'],
  'av-monje-h2': ['hero_monje', 'h2'],
  'av-monje-h3': ['hero_monje', 'h3'],
  'av-monje-h4': ['hero_monje', 'h4'],
  'av-monje-h5': ['hero_monje', 'h5'],
  'av-monje-h6': ['hero_monje', 'h6'],
  'av-arquera-h1': ['hero_arquera', 'h1'],
  'av-arquera-h2': ['hero_arquera', 'h2'],
  'av-arquera-h3': ['hero_arquera', 'h3'],
  'av-arquera-h4': ['hero_arquera', 'h4'],
  'av-arquera-h5': ['hero_arquera', 'h5'],
  'av-arquera-h6': ['hero_arquera', 'h6'],
  'av-caballero-h1': ['hero_caballero', 'h1'],
  'av-caballero-h2': ['hero_caballero', 'h2'],
  'av-caballero-h3': ['hero_caballero', 'h3'],
  'av-caballero-h4': ['hero_caballero', 'h4'],
  'av-caballero-h5': ['hero_caballero', 'h5'],
  'av-caballero-h6': ['hero_caballero', 'h6'],
  'av-picaro-h1': ['hero_picaro', 'h1'],
  'av-picaro-h2': ['hero_picaro', 'h2'],
  'av-picaro-h3': ['hero_picaro', 'h3'],
  'av-picaro-h4': ['hero_picaro', 'h4'],
  'av-picaro-h5': ['hero_picaro', 'h5'],
  'av-picaro-h6': ['hero_picaro', 'h6'],

  'Limo Perezoso': ['slime', 'verde'], 'Rata del Sofá': ['rat', 'gris'], 'Murciélago Nocturno': ['bat', 'morado'],
  'Diablillo del Antojo': ['imp', 'rojo'], 'Seta Somnolienta': ['mushroom', 'seta'], 'Caracol Lento': ['snail', 'caracol'],
  'Goblin Saqueanevera': ['goblin', 'goblin'], 'Lobo de la Desgana': ['wolf', 'lobo'], 'Esqueleto Crujiente': ['skeleton', 'hueso'],
  'Arpía del Snack': ['bird', 'arpia'], 'Gusano de Azúcar': ['worm', 'rosa'], 'Araña de la Excusa': ['spider', 'negro'],
  'Orco del Atracón': ['goblin', 'orco'], 'Gárgola Rígida': ['imp', 'piedra'], 'Mímico de la Despensa': ['chest', 'cofre'],
  'Ogro Sedentario': ['goblin', 'ogro'], 'Escorpión del Cansancio': ['spider', 'escorpion'], 'Serpiente del Mañana': ['snake', 'serpiente'],
  'Elemental de la Pereza': ['tornado', 'viento'], 'Caballero Oxidado': ['knight', 'acero'], 'Quimera del Estancamiento': ['wolf', 'dorado'],
  'Golem de Grasa': ['golem', 'caracol'], 'Kraken del Sofá': ['octopus', 'kraken'], 'Vampiro del Sueño': ['imp', 'vampiro'],
  // jefes
  'Rey Gólem de la Pereza': ['golem', 'piedra'], 'Hidra del Azúcar': ['hydra', 'hidra'], 'Liche del Estancamiento': ['lich', 'liche'],
  'Behemot del Cansancio': ['dragon', 'behemot'], 'Espectro de la Excusa': ['ghost', 'espectro'], 'Dragón del Atracón': ['dragon', 'dragonrojo'],
  'Titán del Sofá': ['golem', 'titan'], 'Leviatán del Mañana': ['snake', 'leviatan'],
}

const cache: Record<string, string> = {}
function rects(tpl: string, pal: string) {
  const key = tpl + pal
  if (cache[key]) return cache[key]
  const rows = G[tpl]
  const colors = P[pal]
  let out = ''
  rows.forEach((row, y) => {
    const r = row.padEnd(16, '.').slice(0, 16)
    let x = 0
    while (x < 16) {
      const ch = r[x]
      let len = 1
      while (x + len < 16 && r[x + len] === ch) len++
      if (ch !== '.' && colors[ch]) out += `<rect x="${x}" y="${y}" width="${len}" height="1" fill="${colors[ch]}"/>`
      x += len
    }
  })
  return (cache[key] = out)
}

export function Sprite({ name, size = 48, dead = false, flip = false, className = '' }: { name: string; size?: number; dead?: boolean; flip?: boolean; className?: string }) {
  const def = SPRITES[name] ?? ['slime', 'gris']
  return (
    <svg
      className={className}
      width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges"
      style={{ imageRendering: 'pixelated', transform: flip ? 'scaleX(-1)' : undefined, filter: dead ? 'grayscale(1) brightness(.6)' : undefined, opacity: dead ? 0.35 : 1, display: 'block' }}
      dangerouslySetInnerHTML={{ __html: rects(def[0], def[1]) }}
    />
  )
}

export function spriteSvg(name: string, size = 48) {
  const def = SPRITES[name] ?? ['slime', 'gris']
  return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects(def[0], def[1])}</svg>`
}

// [id interno, masculino, femenino]
export const HERO_CLASSES: [string, string, string][] = [['guerrero', 'Guerrero', 'Guerrera'], ['maga', 'Mago', 'Maga'], ['monje', 'Monje', 'Monja'], ['arquera', 'Arquero', 'Arquera'], ['caballero', 'Caballero', 'Dama caballero'], ['picaro', 'Pícaro', 'Pícara']]
export const HERO_VARIANTS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']
export const DEFAULT_AVATAR = 'av-guerrero-h1'
