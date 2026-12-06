import {
  AvalonOptions,
  GameConfig,
  GameMode,
  PlotCardDef,
  QuestOptions,
  RoleDef,
} from '../types/game';

/** Avalon Big Box Good/Evil split (Page 5) */
export const AVALON_ALIGNMENT_SPLIT: Record<number, { good: number; evil: number }> = {
  5: { good: 3, evil: 2 },
  6: { good: 4, evil: 2 },
  7: { good: 4, evil: 3 },
  8: { good: 5, evil: 3 },
  9: { good: 6, evil: 3 },
  10: { good: 6, evil: 4 },
};

/** Quest Standard & Recommended Good/Evil split (Page 4 & 10) */
export const QUEST_STANDARD_SPLIT: Record<number, { good: number; evil: number }> = {
  4: { good: 2, evil: 2 },
  5: { good: 3, evil: 2 },
  6: { good: 3, evil: 3 },
  7: { good: 4, evil: 3 },
  8: { good: 5, evil: 3 },
  9: { good: 6, evil: 3 },
  10: { good: 6, evil: 4 },
};

/** Quest Director's Cut Good/Evil split (Page 14) */
export const QUEST_DC_SPLIT: Record<number, { good: number; evil: number }> = {
  4: { good: 2, evil: 2 }, // 3 Good cards exist, 1 placed facedown under tableau!
  5: { good: 2, evil: 3 }, // Wait: 4-5p DC has 3 Good cards (1 Loyal, 1 Cleric, 1 Youth), randomly pick 2 Good + Evil (5p Evil = 1 Minion + Morgan + Blind Hunter = 3 Evil -> 2 Good + 3 Evil = 5!)
  6: { good: 3, evil: 3 },
  7: { good: 3, evil: 4 },
  8: { good: 4, evil: 4 },
  9: { good: 4, evil: 5 },
  10: { good: 5, evil: 5 },
};

/** Avalon Quest Team sizes (Page 6) */
export const AVALON_QUEST_SIZES: Record<number, number[]> = {
  5: [2, 3, 2, 3, 3],
  6: [2, 3, 4, 3, 4],
  7: [2, 3, 3, 4, 4],
  8: [3, 4, 4, 5, 5],
  9: [3, 4, 4, 5, 5],
  10: [3, 4, 4, 5, 5],
};

/** Quest Standard Quest Team sizes (Page 5) */
export function getQuestTeamSizes(config: GameConfig): number[] {
  const n = config.playerCount;
  if (config.mode === 'avalon') {
    const base = AVALON_QUEST_SIZES[Math.max(5, Math.min(10, n))] ?? [2, 3, 2, 3, 3];
    return config.avalon.trapper ? base.map((v) => v + 1) : base;
  }
  if (n === 4) {
    return config.quest.fourPlayerSide === 'A' ? [2, 3, 3, 2] : [2, 3, 2, 3];
  }
  // Quest 5-10 (Page 5 table)
  const map: Record<number, number[]> = {
    5: [2, 3, 2, 4, 3],
    6: [2, 3, 4, 3, 4],
    7: [2, 3, 3, 4, 4],
    8: [3, 4, 4, 5, 5],
    9: [3, 4, 4, 5, 5],
    10: [3, 4, 4, 5, 5],
  };
  return map[Math.max(5, Math.min(10, n))] ?? [2, 3, 2, 4, 3];
}

/** Which 0-based quest indices require 2 Fails */
export function getTwoFailQuestIndices(config: GameConfig): number[] {
  if (config.mode === 'quest_dc' && config.playerCount >= 8) {
    return [2, 3]; // 3rd and 4th Quests! (Director's Cut page 13)
  }
  if (config.playerCount >= 7) {
    return [3]; // 4th Quest only
  }
  return [];
}

/** Quest Amulet placements (0-based quest indices AFTER which an Amulet is placed) */
export function getQuestAmuletAfterQuests(playerCount: number): number[] {
  if (playerCount < 6) return [];
  if (playerCount === 6) return [1]; // between 2nd and 3rd
  if (playerCount === 7) return [1, 2]; // between 2nd/3rd and 3rd/4th
  return [1, 2, 3]; // 8+: between 2nd/3rd, 3rd/4th, 4th/5th
}

export function getAlignmentSplit(config: GameConfig): { good: number; evil: number } {
  const n = config.playerCount;
  if (config.mode === 'avalon') {
    return AVALON_ALIGNMENT_SPLIT[Math.max(5, Math.min(10, n))] ?? { good: 3, evil: 2 };
  }
  if (config.mode === 'quest_dc') {
    return QUEST_DC_SPLIT[Math.max(4, Math.min(10, n))] ?? { good: 2, evil: 2 };
  }
  return QUEST_STANDARD_SPLIT[Math.max(4, Math.min(10, n))] ?? { good: 2, evil: 2 };
}

export const ALL_ROLES: RoleDef[] = [
  // === SHARED / BASE ===
  {
    id: 'loyal_servant',
    nameHu: 'Artúr hűséges szolgája',
    nameEn: 'Loyal Servant of Arthur',
    alignment: 'good',
    games: ['avalon', 'quest', 'quest_dc'],
    summary: 'Nincs különleges képessége; mindig Siker kártyát játszik.',
    details: 'A Jó oldal alap karakterkártyája. Kötelező Siker küldetéskártyát kijátszania. A vitával, szavazással és megfigyeléssel segíti Artúr győzelmét.',
    balanceWeight: 0,
    tag: 'Alap',
  },
  {
    id: 'minion',
    nameHu: 'Mordred csatlósa',
    nameEn: 'Minion of Mordred',
    alignment: 'evil',
    games: ['avalon', 'quest', 'quest_dc'],
    summary: 'Ismeri a többi Gonoszt; Sikert és Kudarcot is játszhat.',
    details: 'A Gonosz oldal alap karakterkártyája. A Felfedési fázisban megismeri társait. Küldetéseken tetszés szerint játszhat Sikert vagy Kudarcot (kivéve Questben, ha rajta van a Varázsjelző).',
    balanceWeight: 0,
    tag: 'Alap',
  },

  // === AVALON ROLES ===
  {
    id: 'merlin',
    nameHu: 'Merlin',
    nameEn: 'Merlin',
    alignment: 'good',
    games: ['avalon'],
    summary: 'Ismeri a Gonoszokat (Mordred kivételével), de rejtve kell maradnia.',
    details: 'A Felfedési fázisban látja a Gonosz ügynököket (kivéve Mordredet és a Gonosz Zsiványt; a Megbízhatatlan Szolgát viszont Gonosznak látja!). Ha a Jók 3 küldetést nyernek, az Orgyilkos megpróbálja megnevezni őt.',
    balanceWeight: 2,
    tag: 'Avalon alap',
  },
  {
    id: 'assassin',
    nameHu: 'Orgyilkos',
    nameEn: 'Assassin',
    alignment: 'evil',
    games: ['avalon'],
    summary: '3 sikeres küldetés után egyetlen tippel megölheti Merlint.',
    details: 'Ha a Jók 3 Küldetést teljesítenek, a Gonoszok megbeszélése után az Orgyilkos megnevez egy Jó játékost Merlinként (Hírnökök modulnál választhat: Merlin vagy mindkét Jó Hírnök). Ha eltalálja, a Gonoszok nyernek.',
    balanceWeight: -2,
    tag: 'Avalon alap',
  },
  {
    id: 'percival',
    nameHu: 'Percival',
    nameEn: 'Percival',
    alignment: 'good',
    games: ['avalon'],
    summary: 'A játék elején megismeri Merlint (és Morganát, ha játékban van).',
    details: 'A Felfedési fázisban látja Merlin (és ha játékban van, Morgana) hüvelykujját. Feladata Merlin védelme. 5 főnél ajánlott Mordredet vagy Morganát is betenni mellé.',
    balanceWeight: 2,
    tag: 'Opcionális',
  },
  {
    id: 'morgana',
    nameHu: 'Morgana',
    nameEn: 'Morgana',
    alignment: 'evil',
    games: ['avalon'],
    summary: 'Merlinnek álcázza magát Percival előtt.',
    details: 'A Felfedési fázisban Merlinnel együtt nyújtja ki a hüvelykujját Percivalnak. Csak Percivallal együtt játszható. Erősíti a Gonosz oldalt.',
    balanceWeight: -2,
    tag: 'Opcionális',
  },
  {
    id: 'mordred',
    nameHu: 'Mordred',
    nameEn: 'Mordred',
    alignment: 'evil',
    games: ['avalon'],
    summary: 'Kiléte rejtve marad Merlin elől.',
    details: 'A Felfedési fázisban nem nyújtja ki a hüvelykujját Merlinnek, így Merlin nem tudja róla, hogy Gonosz. Erősíti a Gonosz oldalt.',
    balanceWeight: -2,
    tag: 'Opcionális',
  },
  {
    id: 'oberon',
    nameHu: 'Oberon',
    nameEn: 'Oberon',
    alignment: 'evil',
    games: ['avalon'],
    summary: 'Nem ismeri a többi Gonoszt, és ők sem ismerik őt (Merlin viszont látja!).',
    details: 'Nem nyitja ki a szemét a Felfedési fázisban, de Merlinnek kinyújtja a hüvelykujját. A Jók oldalát erősíti.',
    balanceWeight: 2,
    tag: 'Opcionális',
  },
  {
    id: 'lancelot',
    nameHu: 'Lancelot (Jó & Gonosz)',
    nameEn: 'Lancelot',
    alignment: 'good',
    games: ['avalon'],
    summary: 'Két kártya (Jó + Gonosz); alapból ismerik egymást, változatban hűséget cserélhetnek.',
    details: '1 Jó és 1 Gonosz kártya helyére kerül. Alap módban ismerik egymást. 1. és 2. változatban nem ismerik egymást, a Gonosz Lancelot csak hüvelykujjat mutat a többi Gonosznak, és a Hűségváltás-pakli alapján titokban oldalt cserélhetnek (kártyacsere nélkül!). 7+ főnél ajánlott.',
    balanceWeight: 0,
    minRecommendedPlayers: 7,
    tag: 'Modul',
  },
  {
    id: 'lunatic',
    nameHu: 'Őrült',
    nameEn: 'Lunatic',
    alignment: 'evil',
    games: ['avalon', 'quest', 'quest_dc'],
    summary: 'Minden Küldetést el kell buktatnia, amelyen részt vesz.',
    details: 'Kötelező Kudarc kártyát kijátszania minden Küldetésen (Questben kivétel, ha rajta van a Varázsjelző). A Jó oldalt erősíti. 7+ főnél ajánlott.',
    balanceWeight: 1.5,
    minRecommendedPlayers: 7,
    tag: 'Opcionális',
  },
  {
    id: 'brute',
    nameHu: 'Brutális',
    nameEn: 'Brute',
    alignment: 'evil',
    games: ['avalon', 'quest', 'quest_dc'],
    summary: 'Csak az első 3 Küldetésen játszhat ki Kudarcot.',
    details: 'A 4. és 5. Küldetésen már nem játszhat Kudarcot, de bármelyik Küldetésen játszhat Sikert. A Jó oldalt erősíti. 7+ főnél ajánlott.',
    balanceWeight: 1.5,
    minRecommendedPlayers: 7,
    tag: 'Opcionális',
  },
  {
    id: 'revealer',
    nameHu: 'Felfedő',
    nameEn: 'Revealer',
    alignment: 'evil',
    games: ['avalon', 'quest', 'quest_dc'],
    summary: 'Avalonban a 2., Questben a 3. elbukott Küldetés után felfedi magát.',
    details: 'Avalonban a 2. elbukott Küldetés után fel kell fednie kilétét. Questben a 3. elbukott Küldetés után fedi fel magát, és A Jók utolsó esélyében nem kell és nem szabad rá mutatni. A Jó oldalt erősíti. 7+ főnél ajánlott.',
    balanceWeight: 1.5,
    minRecommendedPlayers: 7,
    tag: 'Opcionális',
  },
  {
    id: 'cleric',
    nameHu: 'Pap',
    nameEn: 'Cleric',
    alignment: 'good',
    games: ['avalon', 'quest', 'quest_dc'],
    summary: 'A Felfedési fázisban megtudja, hogy az első Vezető Jó vagy Gonosz.',
    details: 'A Felfedési fázisban meglátja, hogy a kezdő Vezető kinyújtotta-e a hüvelykujját (Gonosz-e). Questben a Vak Vadásznak kötelező őt megneveznie az egyik célpontként! A Jó oldalt erősíti.',
    balanceWeight: 1.5,
    minRecommendedPlayers: 6,
    maxCopies: 2,
    tag: 'Opcionális / DC',
  },
  {
    id: 'trickster',
    nameHu: 'Szélhámos',
    nameEn: 'Trickster',
    alignment: 'evil',
    games: ['avalon', 'quest', 'quest_dc'],
    summary: 'Hazudhat, amikor hűségét ellenőrzik (Pap, Amulett, A Tó Hölgye).',
    details: 'Hűségellenőrzésnél tetszés szerint adhat hamis választ (pl. Jó kártyát adhat át). Csak hűségellenőrző karakter/modul mellé ajánlott. A Gonosz oldalt erősíti.',
    balanceWeight: -1.5,
    minRecommendedPlayers: 6,
    tag: 'Opcionális',
  },
  {
    id: 'troublemaker',
    nameHu: 'Bajkeverő',
    nameEn: 'Troublemaker',
    alignment: 'good',
    games: ['avalon', 'quest', 'quest_dc'],
    summary: 'Jó karakter, de köteles Gonosznak hazudni magát hűségellenőrzésnél!',
    details: 'Ha a Pap, Amulett, A Tó Hölgye vagy bármely képesség megvizsgálja, kötelező Gonoszként jelölnie magát. A Gonosz oldalt erősíti.',
    balanceWeight: -1.5,
    minRecommendedPlayers: 6,
    tag: 'Opcionális / DC',
  },
  {
    id: 'rogue_good',
    nameHu: 'Jó Zsivány',
    nameEn: 'Good Rogue',
    alignment: 'good',
    games: ['avalon'],
    summary: 'Egyéni győzelem: játsszon ki Zsivány Sikert a 3. sikeres és egy korábbi Küldetésen.',
    details: 'Saját feltételekkel nyerhet: ha a 3. sikeres Küldetésen és egy korábbin is kijátszotta a Zsivány Siker kártyát, azonnal nyer (nincs Merénylet!). Ha rajta van az Őrszem-jelző, nem játszhatja ki.',
    balanceWeight: 0.5,
    tag: 'Zsivány modul',
  },
  {
    id: 'rogue_evil',
    nameHu: 'Gonosz Zsivány',
    nameEn: 'Evil Rogue',
    alignment: 'evil',
    games: ['avalon'],
    summary: 'Sem a Gonoszok, sem Merlin nem látja! 2 Zsivány Kudarccal egyénileg nyerhet.',
    details: 'A Felfedési fázisban nem nyit szemet és nem nyújt hüvelykujjat. Ha a 3. elbukott és egy korábbi Küldetésen is kijátszotta a Zsivány Kudarcot, azonnal nyer. Őrszem-jelző blokkolja.',
    balanceWeight: -0.5,
    tag: 'Zsivány modul',
  },
  {
    id: 'sorcerer',
    nameHu: 'Varázslók (Jó & Gonosz)',
    nameEn: 'Good & Evil Sorcerer',
    alignment: 'good',
    games: ['avalon'],
    summary: 'Varázslat kártyával megfordíthatják a Küldetés eredményét.',
    details: 'Mindkettővel egyszerre kell játszani. Páratlan számú Varázslat kártya megfordítja a Küldetés kimenetelét (bukás ↔ siker). A Gonosz Varázsló csak Sikert vagy Varázslatot játszhat – Kudarcot nem!',
    balanceWeight: 0,
    tag: 'Varázsló modul',
  },
  {
    id: 'messengers',
    nameHu: 'Hírnökök (2 Jó + 1 Gonosz)',
    nameEn: 'Senior, Junior & Evil Messenger',
    alignment: 'good',
    games: ['avalon'],
    summary: 'Üzenetkártyákkal erősítést hívhatnak az 5. Küldetésre (3+ Jó: -1 Kudarc, 2+ Gonosz: +1 Kudarc).',
    details: 'Mindhárommal egyszerre játszanak (7+ fő). Minden Jó Hírnök max. 2× játszhat Jó Üzenetet. 3+ Jó Üzenet: 1 Kudarc eltávolítása az 5. Küldetésből; 2+ Gonosz Üzenet: +1 Kudarc (egymást kioltják). Az Orgyilkos Merlint VAGY mindkét Jó Hírnököt célba veheti.',
    balanceWeight: 0,
    minRecommendedPlayers: 7,
    tag: 'Hírnökök modul',
  },
  {
    id: 'untrustworthy_servant',
    nameHu: 'Megbízhatatlan Szolga',
    nameEn: 'Untrustworthy Servant',
    alignment: 'good',
    games: ['avalon'],
    summary: 'Ismeri az Orgyilkost, Merlin Gonosznak látja, és a végén átállhat!',
    details: 'Jó karakter, nem játszhat Kudarcot. Merlin Gonosznak látja. 3 sikeres Küldetés után a Toborzási fázisban az Orgyilkos megpróbálja kitalálni őt: ha eltalálja, átáll a Gonoszokhoz és ő hajtja végre a Merényletet Merlin ellen!',
    balanceWeight: -1.5,
    tag: 'Modul',
  },

  // === QUEST ROLES ===
  {
    id: 'morgan_le_fay',
    nameHu: 'Morgan le Fay',
    nameEn: 'Morgan le Fay',
    alignment: 'evil',
    games: ['quest', 'quest_dc'],
    summary: 'Minden Quest játékban szerepel! Titokban figyelmen kívül hagyhatja a Varázsjelzőt.',
    details: 'Ha a Vezető ráhelyezi a Varázsjelzőt, Morgan le Fay ennek ellenére is szabadon kijátszhat Kudarc vagy Siker kártyát.',
    balanceWeight: 0,
    tag: 'Kötelező',
  },
  {
    id: 'scion',
    nameHu: 'Sarj',
    nameEn: 'Scion',
    alignment: 'evil',
    games: ['quest', 'quest_dc'],
    summary: '4–5 fős alapjátékban szerepel: ő nem ismeri a Gonoszokat, de Morgan le Fay ismeri őt.',
    details: 'A Felfedési fázisban hüvelykujjat nyújt Morgan le Faynak, de maga nem nyitja ki a szemét.',
    balanceWeight: 0.5,
    tag: '4–5 fő alap',
  },
  {
    id: 'changeling',
    nameHu: 'Alakváltó',
    nameEn: 'Changeling',
    alignment: 'evil',
    games: ['quest', 'quest_dc'],
    summary: '6+ fős alapjátékban: sem ő nem ismeri a Gonoszokat, sem ők nem ismerik őt.',
    details: 'Teljesen vak Gonosz (hasonló Oberonhoz), így megnehezíti a Gonoszok összehangolását.',
    balanceWeight: 1.5,
    minRecommendedPlayers: 6,
    tag: '6+ fő alap',
  },
  {
    id: 'duke',
    nameHu: 'Herceg',
    nameEn: 'Duke',
    alignment: 'good',
    games: ['quest', 'quest_dc'],
    summary: 'A Jók utolsó esélyében leengedtetheti bármelyik játékos egyik kezét.',
    details: 'A szerepek felfedése után leengedtetheti valaki egyik mutató kezét. A Vadászatnál Artúr hűséges szolgájaként is megnevezhető. Max. 2 db. Erősíti a Jókat.',
    balanceWeight: 1.5,
    minRecommendedPlayers: 6,
    maxCopies: 2,
    tag: 'Alap / DC',
  },
  {
    id: 'archduke',
    nameHu: 'Főherceg',
    nameEn: 'Archduke',
    alignment: 'good',
    games: ['quest', 'quest_dc'],
    summary: 'A Jók utolsó esélyében átirányíthatja bármelyik játékos egyik kezét másvalakire.',
    details: 'Miután Mordred csatlósai leengedték a kezüket, átirányíthatja egy játékos egyik kezét. A Vadászatnál Artúr hűséges szolgájaként is megnevezhető. Max. 2 db. Erősíti a Jókat.',
    balanceWeight: 2,
    minRecommendedPlayers: 9,
    maxCopies: 2,
    tag: 'Alap / DC',
  },
  {
    id: 'blind_hunter',
    nameHu: 'Vak Vadász',
    nameEn: 'Blind Hunter',
    alignment: 'evil',
    games: ['quest', 'quest_dc'],
    summary: 'Nem ismeri a Gonoszokat. A Végső Küldetésnél megindíthatja a Vadászatot 2 Jó szerepre!',
    details: 'Ha elbukik 3 (4 főnél 2) Küldetés, a vita után megindíthatja a Vadászatot: 2 Jó játékost kell szerep szerint eltalálnia (ha a Pap bent van, ő kötelező!). Alap/Ajánlott módban hüvelykujjat mutat a Gonoszoknak; Director’s Cut 6+ főnél NEM!',
    balanceWeight: -2,
    tag: 'Ajánlott / DC',
  },
  {
    id: 'youth',
    nameHu: 'Ifjú',
    nameEn: 'Youth',
    alignment: 'good',
    games: ['quest', 'quest_dc'],
    summary: 'Jó karakter, de ha rákerül a Varázsjelző, Kudarcot köteles kijátszani!',
    details: 'Ha a Vezető az Ifjúra teszi a Varázsjelzőt, Siker helyett kötelező Kudarc kártyát játszania arra a Küldetésre. Ezzel zavart kelt, mint egy ál-Morgana! A Gonoszokat erősíti.',
    balanceWeight: -1,
    minRecommendedPlayers: 6,
    tag: 'Ajánlott / DC',
  },
  {
    id: 'apprentice',
    nameHu: 'Tanítvány',
    nameEn: 'Apprentice',
    alignment: 'good',
    games: ['quest', 'quest_dc'],
    summary: 'A Jók utolsó esélyében a 2. kezét csak a csatlósok leengedése után emeli fel.',
    details: 'Először csak 1 kézzel mutat, majd miután Mordred csatlósai leengedték a kezüket, felemelheti a második kezét. A Vadászatnál Artúr hűséges szolgájaként is megnevezhető. Max. 2 db.',
    balanceWeight: 1.5,
    maxCopies: 2,
    tag: 'Opcionális',
  },
  {
    id: 'mutineer',
    nameHu: 'Lázadó',
    nameEn: 'Mutineer',
    alignment: 'evil',
    games: ['quest', 'quest_dc'],
    summary: 'Nem ismeri a Gonoszokat; ha a végén fent hagyja kezét és 2 Jóra mutat, átáll a Jókhoz!',
    details: 'A Felfedési fázisban hüvelykujjat nyújt a Gonoszoknak. A Jók utolsó esélyében nem köteles leengedni a kezét: ha a végén 2 Jó játékosra mutat, átáll a Jókhoz (de a Jóknak a Lázadóra is kell mutatniuk a győzelemhez!).',
    balanceWeight: 1,
    tag: 'Opcionális',
  },
  {
    id: 'arthur',
    nameHu: 'Artúr',
    nameEn: 'Arthur',
    alignment: 'good',
    games: ['quest', 'quest_dc'],
    summary: 'A játék elején megismeri Morgan le Fayt, de ha a Vadászat első tippje ő, a Gonoszok azonnal nyernek!',
    details: '7+ főnél ajánlott. Megismeri Morgan le Fayt a Felfedési fázisban. Ha a Vak Vadász elsőként Artúrt nevezi meg a Vadászatban, a Gonoszok azonnal megnyerik a játékot (második tipp nem kell).',
    balanceWeight: 1.5,
    minRecommendedPlayers: 7,
    tag: 'Opcionális',
  },
];

export const PLOT_CARDS: PlotCardDef[] = [
  {
    id: 'are_you_the_one',
    nameHu: 'Te vagy az?',
    nameEn: 'Are You the One?',
    timing: 'immediate',
    timingLabel: 'Azonnali (Korona)',
    minPlayers: 5,
    copies5: 1,
    copies7: 2,
    effect: 'A kártyát kapó játékos a Hűségkártyákkal megvizsgálhatja egyik mellette ülő játékos hűségét.',
  },
  {
    id: 'charge',
    nameHu: 'Roham!',
    nameEn: 'Charge!',
    timing: 'permanent',
    timingLabel: 'Végig játékban (Virág)',
    minPlayers: 7,
    copies5: 0,
    copies7: 2,
    effect: 'A kártya birtokosa minden más játékos előtt köteles kiválasztani és felfedni szavazatjelzőjét a játék végéig. Két Roham! esetén egyszerre fedik fel.',
  },
  {
    id: 'show_strength',
    nameHu: 'Mutasd az erőd!',
    nameEn: 'Show Your Strength',
    timing: 'immediate',
    timingLabel: 'Azonnali (Korona)',
    minPlayers: 5,
    copies5: 1,
    copies7: 1,
    effect: 'A Vezetőnek át kell adnia egy Hűségkártyát egy tetszőleges másik játékosnak megvizsgálásra.',
  },
  {
    id: 'show_true_nature',
    nameHu: 'Mutasd a valódi arcod!',
    nameEn: 'Show Your True Nature',
    timing: 'immediate',
    timingLabel: 'Azonnali (Korona)',
    minPlayers: 7,
    copies5: 0,
    copies7: 1,
    effect: 'A kártyát kapó játékosnak át kell adnia egy Hűségkártyát egy tetszőleges másik játékosnak (akár a Vezetőnek is) megvizsgálásra.',
  },
  {
    id: 'king_returns',
    nameHu: 'A király visszatér',
    nameEn: 'The King Returns',
    timing: 'hold',
    timingLabel: 'Megtartható (Liliom)',
    minPlayers: 5,
    copies5: 1,
    copies7: 2,
    effect: 'Elutasítható vele egy már elfogadott Csapat. Sikertelen szavazásnak számít a körben, és kiválthatja az 5 egymást követő elutasítás szabályát.',
  },
  {
    id: 'ambush',
    nameHu: 'Lesből támadás',
    nameEn: 'Ambush',
    timing: 'hold',
    timingLabel: 'Megtartható (Liliom)',
    minPlayers: 5,
    copies5: 2,
    copies7: 3,
    effect: 'Megvizsgálható vele egy kijátszott küldetéskártya (nem kell előre bejelenteni, és nem változtatja meg a kártyát). Egy játékos lapját legfeljebb egyvalaki nézheti meg.',
  },
  {
    id: 'lead_to_victory',
    nameHu: 'Vezess győzelemre!',
    nameEn: 'Lead to Victory',
    timing: 'hold',
    timingLabel: 'Megtartható (Liliom)',
    minPlayers: 5,
    copies5: 1,
    copies7: 2,
    effect: 'A kártyát kapó játékos átveheti vele a Vezető szerepét, mielőtt a jelenlegi Vezető bármilyen akciót tenne. Újabb csak egy szavazás után játszható ki.',
  },
  {
    id: 'we_found_you',
    nameHu: 'Megtaláltunk!',
    nameEn: 'We Found You!',
    timing: 'hold',
    timingLabel: 'Megtartható (Liliom)',
    minPlayers: 7,
    copies5: 0,
    copies7: 1,
    effect: 'Arra kényszerít egy Csapattagot, hogy küldetéskártyáját képpel felfelé játssza ki. A célpontot még a küldetéskártyák kiválasztása előtt be kell jelenteni. Blokkolja az Excaliburt.',
  },
  {
    id: 'restore_honor',
    nameHu: 'Állítsd helyre a becsületed!',
    nameEn: 'Restore Your Honor',
    timing: 'hold',
    timingLabel: 'Megtartható (Liliom)',
    minPlayers: 5,
    copies5: 1,
    copies7: 1,
    effect: 'A kártyát kapó játékosnak el kell vennie egy Cselszövéskártyát bármely más játékostól.',
  },
];

export function createQuestPreset(
  preset: 'standard' | 'recommended' | 'dc',
  playerCount: number,
  dcChoice: 'youth' | 'troublemaker' = 'youth'
): QuestOptions {
  const base: QuestOptions = {
    preset,
    fourPlayerSide: 'A',
    dcSixPlusChoice: dcChoice,
    scion: 0,
    changeling: 0,
    duke: 0,
    archduke: 0,
    blindHunter: 0,
    cleric: 0,
    troublemaker: 0,
    youth: 0,
    apprentice: 0,
    brute: 0,
    lunatic: 0,
    mutineer: 0,
    arthur: 0,
    trickster: 0,
    revealer: 0,
    unknownRoles: false,
    hunterVariant: false,
  };

  if (preset === 'standard') {
    if (playerCount <= 5) {
      base.scion = 1;
    } else {
      base.changeling = 1;
    }
    if (playerCount >= 7) base.duke = 1;
    if (playerCount >= 9) base.archduke = 1;
    return base;
  }

  if (preset === 'recommended') {
    base.blindHunter = 1;
    if (playerCount >= 6) {
      base.cleric = 1;
      base.duke = 1;
      base.youth = 1;
    }
    if (playerCount >= 7) {
      base.troublemaker = 1;
    }
    if (playerCount >= 9) {
      base.archduke = 1;
    }
    return base;
  }

  // Director's Cut (Page 14 exact chart!)
  base.blindHunter = 1;
  base.cleric = 1;
  if (playerCount <= 5) {
    base.youth = 1;
  } else {
    if (dcChoice === 'youth') base.youth = 1;
    else base.troublemaker = 1;
  }
  if (playerCount >= 6 && playerCount !== 9) {
    base.duke = 1;
  }
  if (playerCount >= 9) {
    base.archduke = 1;
  }
  return base;
}

export const DEFAULT_AVALON_OPTIONS: AvalonOptions = {
  merlin: true,
  assassin: true,
  percival: true,
  morgana: true,
  mordred: false,
  oberon: false,
  lancelot: 'none',
  lunatic: false,
  brute: false,
  revealer: false,
  cleric: false,
  trickster: false,
  troublemaker: false,
  rogue: 'none',
  sorcerer: false,
  sorcererHiddenEvil: false,
  messengers: false,
  messengersSeniorKnowsJunior: false,
  untrustworthyServant: false,
  trapper: false,
  ladyOfTheLake: false,
  excalibur: false,
  plotCards: false,
};

export function createDefaultConfig(mode: GameMode = 'avalon'): GameConfig {
  const playerCount = mode === 'avalon' ? 6 : 6;
  return {
    mode,
    playerCount,
    players: ['Anna', 'Bence', 'Csilla', 'Dávid', 'Eszter', 'Ferenc', 'Gábor', 'Hanna', 'István', 'Júlia'],
    avalon: { ...DEFAULT_AVALON_OPTIONS },
    quest: createQuestPreset(mode === 'quest_dc' ? 'dc' : 'recommended', playerCount),
  };
}

export interface ChecklistVisual {
  img: string;
  label: string;
  count?: string;
  side?: 'good' | 'evil' | 'neutral';
}

export interface ChecklistItem {
  title: string;
  description: string;
  visuals: ChecklistVisual[];
}

export interface SetupAnalysis {
  goodTotal: number;
  evilTotal: number;
  goodSpecialCount: number;
  evilSpecialCount: number;
  loyalServantsNeeded: number;
  minionsNeeded: number;
  /** -5 (very Evil favored) .. 0 (balanced) .. +5 (very Good favored) */
  balanceScore: number;
  balanceLabel: string;
  warnings: string[];
  checklist: ChecklistItem[];
  activeRoleIds: string[];
}

export function getRoleImagePath(roleId: string, mode: GameMode): string | null {
  const isAvalon = mode === 'avalon';
  const av: Record<string, string> = {
    loyal_servant: './components/av_loyal_servant.png',
    minion: './components/av_minion.png',
    merlin: './components/av_merlin.png',
    assassin: './components/av_assassin.png',
    percival: './components/av_percival.png',
    morgana: './components/av_morgana.png',
    mordred: './components/av_mordred.png',
    oberon: './components/av_oberon.png',
    lancelot: './components/av_lancelots.png',
    lunatic: './components/av_lunatic.png',
    brute: './components/av_brute.png',
    revealer: './components/av_revealer.png',
    cleric: './components/av_cleric.png',
    trickster: './components/av_trickster.png',
    troublemaker: './components/av_troublemaker.png',
    rogue_good: './components/av_rogues.png',
    rogue_evil: './components/av_rogues.png',
    sorcerer: './components/av_sorcerers.png',
    messengers: './components/av_messengers.png',
    untrustworthy_servant: './components/av_untrustworthy.png',
  };
  const q: Record<string, string> = {
    loyal_servant: './components/q_loyal_servant.png',
    minion: './components/q_minion.png',
    morgan_le_fay: './components/q_morgan_le_fay.png',
    scion: './components/q_scion.png',
    changeling: './components/q_changeling.png',
    duke: './components/q_duke.png',
    archduke: './components/q_archduke.png',
    blind_hunter: './components/q_blind_hunter.png',
    cleric: './components/q_cleric.png',
    troublemaker: './components/q_troublemaker.png',
    youth: './components/q_youth.png',
    apprentice: './components/q_apprentice.png',
    brute: './components/q_brute.png',
    lunatic: './components/q_lunatic.png',
    mutineer: './components/q_mutineer.png',
    arthur: './components/q_arthur.png',
    trickster: './components/q_trickster.png',
    revealer: './components/q_revealer.png',
  };
  return (isAvalon ? av[roleId] : q[roleId]) ?? null;
}

export function analyzeSetup(config: GameConfig): SetupAnalysis {
  const split = getAlignmentSplit(config);
  const warnings: string[] = [];
  const checklist: ChecklistItem[] = [];
  const activeRoleIds: string[] = [];
  let balanceScore = 0;
  let goodSpecial = 0;
  let evilSpecial = 0;

  if (config.mode === 'avalon') {
    const a = config.avalon;
    const charVisuals: ChecklistVisual[] = [];

    if (a.merlin) { goodSpecial++; activeRoleIds.push('merlin'); balanceScore += 2; charVisuals.push({ img: './components/av_merlin.png', label: 'Merlin', count: '1×', side: 'good' }); }
    if (a.percival) { goodSpecial++; activeRoleIds.push('percival'); balanceScore += 2; charVisuals.push({ img: './components/av_percival.png', label: 'Percival', count: '1×', side: 'good' }); }
    if (a.cleric) { goodSpecial++; activeRoleIds.push('cleric'); balanceScore += 1.5; charVisuals.push({ img: './components/av_cleric.png', label: 'Pap', count: '1×', side: 'good' }); }
    if (a.troublemaker) { goodSpecial++; activeRoleIds.push('troublemaker'); balanceScore -= 1.5; charVisuals.push({ img: './components/av_troublemaker.png', label: 'Bajkeverő', count: '1×', side: 'good' }); }
    if (a.untrustworthyServant) { goodSpecial++; activeRoleIds.push('untrustworthy_servant'); balanceScore -= 1.5; charVisuals.push({ img: './components/av_untrustworthy.png', label: 'Megbízhatatlan Sz.', count: '1×', side: 'good' }); }

    if (a.assassin) { evilSpecial++; activeRoleIds.push('assassin'); balanceScore -= 2; charVisuals.push({ img: './components/av_assassin.png', label: 'Orgyilkos', count: '1×', side: 'evil' }); }
    if (a.morgana) { evilSpecial++; activeRoleIds.push('morgana'); balanceScore -= 2; charVisuals.push({ img: './components/av_morgana.png', label: 'Morgana', count: '1×', side: 'evil' }); }
    if (a.mordred) { evilSpecial++; activeRoleIds.push('mordred'); balanceScore -= 2; charVisuals.push({ img: './components/av_mordred.png', label: 'Mordred', count: '1×', side: 'evil' }); }
    if (a.oberon) { evilSpecial++; activeRoleIds.push('oberon'); balanceScore += 2; charVisuals.push({ img: './components/av_oberon.png', label: 'Oberon', count: '1×', side: 'evil' }); }
    if (a.lunatic) { evilSpecial++; activeRoleIds.push('lunatic'); balanceScore += 1.5; charVisuals.push({ img: './components/av_lunatic.png', label: 'Őrült', count: '1×', side: 'evil' }); }
    if (a.brute) { evilSpecial++; activeRoleIds.push('brute'); balanceScore += 1.5; charVisuals.push({ img: './components/av_brute.png', label: 'Brutális', count: '1×', side: 'evil' }); }
    if (a.revealer) { evilSpecial++; activeRoleIds.push('revealer'); balanceScore += 1.5; charVisuals.push({ img: './components/av_revealer.png', label: 'Felfedő', count: '1×', side: 'evil' }); }
    if (a.trickster) { evilSpecial++; activeRoleIds.push('trickster'); balanceScore -= 1.5; charVisuals.push({ img: './components/av_trickster.png', label: 'Szélhámos', count: '1×', side: 'evil' }); }

    if (a.lancelot !== 'none') { goodSpecial++; evilSpecial++; activeRoleIds.push('lancelot'); charVisuals.push({ img: './components/av_lancelots.png', label: '2 Lancelot', count: '2×', side: 'neutral' }); }
    if (a.rogue === 'good' || a.rogue === 'both') { goodSpecial++; activeRoleIds.push('rogue_good'); balanceScore += 0.5; }
    if (a.rogue === 'evil' || a.rogue === 'both') { evilSpecial++; activeRoleIds.push('rogue_evil'); balanceScore -= 0.5; }
    if (a.rogue !== 'none') {
      charVisuals.push({
        img: './components/av_rogues.png',
        label: a.rogue === 'both' ? '2 Zsivány' : a.rogue === 'good' ? 'Jó Zsivány' : 'Gonosz Zsivány',
        count: a.rogue === 'both' ? '2×' : '1×',
        side: a.rogue === 'both' ? 'neutral' : a.rogue,
      });
    }
    if (a.sorcerer) { goodSpecial++; evilSpecial++; activeRoleIds.push('sorcerer'); charVisuals.push({ img: './components/av_sorcerers.png', label: '2 Varázsló', count: '2×', side: 'neutral' }); }
    if (a.messengers) { goodSpecial += 2; evilSpecial += 1; activeRoleIds.push('messengers'); charVisuals.push({ img: './components/av_messengers.png', label: '3 Hírnök', count: '3×', side: 'neutral' }); }
    if (a.ladyOfTheLake) { balanceScore += 1.5; }

    // Rule validations
    if (a.merlin && !a.assassin && evilSpecial === 0) {
      warnings.push('Ha Merlin játékban van, az Orgyilkosnak (vagy egy kijelölt Gonosz karakternek) szerepelnie kell a Merénylet fázishoz.');
    }
    if (a.morgana && !a.percival) {
      warnings.push('Morganát a szabálykönyv szerint csak Percivallal együtt szabad játszani!');
    }
    if (config.playerCount === 5 && a.percival && !a.mordred && !a.morgana) {
      warnings.push('5 játékos esetén Percival mellé adjátok hozzá Mordredet vagy Morganát az egyensúlyért!');
    }
    if ((a.trickster || a.troublemaker) && !a.cleric && !a.ladyOfTheLake && !a.plotCards) {
      warnings.push('A Szélhámos és a Bajkeverő csak akkor ajánlott, ha van hűségellenőrző elem (Pap, A Tó Hölgye vagy Cselszövéskártyák).');
    }
    if (a.trapper && config.playerCount < 8) {
      warnings.push('A Csapdaállító modul 8 vagy több játékos esetén ajánlott.');
    }
    if (a.ladyOfTheLake && config.playerCount < 7) {
      warnings.push('A Tó Hölgye 7 vagy több játékos esetén ajánlott.');
    }
    if (a.messengers && config.playerCount < 7) {
      warnings.push('A Hírnökök modul 7 vagy több játékos esetén ajánlott.');
    }

    const loyalNeeded = split.good - goodSpecial;
    const minionsNeeded = split.evil - evilSpecial;
    if (loyalNeeded < 0) warnings.push(`Túl sok különleges Jó karakter (${goodSpecial}/${split.good}) ehhez a létszámhoz!`);
    if (minionsNeeded < 0) warnings.push(`Túl sok különleges Gonosz karakter (${evilSpecial}/${split.evil}) ehhez a létszámhoz!`);
    if (loyalNeeded > 0) {
      activeRoleIds.unshift('loyal_servant');
      charVisuals.unshift({ img: './components/av_loyal_servant.png', label: 'Hűséges szolga', count: `${loyalNeeded}×`, side: 'good' });
    }
    if (minionsNeeded > 0) {
      activeRoleIds.push('minion');
      charVisuals.push({ img: './components/av_minion.png', label: 'Mordred csatlósa', count: `${minionsNeeded}×`, side: 'evil' });
    }

    // Visual Box Setup Checklist
    checklist.push({
      title: `Küldetéstábla és alap jelzők (${config.playerCount} fő)`,
      description: `Válasszátok ki a ${config.playerCount} fős táblát; tegyétek a körjelzőt az 1. Küldetésre, a szavazássáv-jelzőt az 1-esre. Minden játékos kap 1-1 Elfogadás és Elutasítás szavazatjelzőt.`,
      visuals: [
        { img: './components/av_tableaus.png', label: `${config.playerCount} fős tábla`, count: '1×' },
        { img: './components/av_score_markers.png', label: 'Pontjelzők', count: '5×' },
        { img: './components/av_team_tokens.png', label: 'Csapatjelző', count: a.trapper ? '6×' : '5×' },
        { img: './components/av_leader_token.png', label: 'Vezetőjelző', count: '1×' },
        { img: './components/av_round_marker.png', label: 'Körjelző', count: '1×' },
        { img: './components/av_vote_track_marker.png', label: 'Szavazássáv', count: '1×' },
        { img: './components/av_vote_approve.png', label: 'Elfogadás', count: `${config.playerCount}×` },
        { img: './components/av_vote_reject.png', label: 'Elutasítás', count: `${config.playerCount}×` },
      ],
    });

    checklist.push({
      title: `Karakterpakli összeállítása (${config.playerCount} lap)`,
      description: `Keverjétek össze ezt a ${Math.max(0, loyalNeeded) + goodSpecial} Jó és ${Math.max(0, minionsNeeded) + evilSpecial} Gonosz karakterkártyát, majd osszatok mindenkinek 1 lapot képpel lefelé.`,
      visuals: charVisuals,
    });

    const questCardVisuals: ChecklistVisual[] = [
      { img: './components/av_quest_succ.png', label: 'Siker', count: a.trapper ? '6×' : '5×', side: 'good' },
      { img: './components/av_quest_fail.png', label: 'Kudarc', count: a.trapper ? '6×' : '5×', side: 'evil' },
    ];
    if (a.sorcerer) questCardVisuals.push({ img: './components/av_q_magic.png', label: 'Varázslat', count: a.trapper ? '6×' : '5×', side: 'neutral' });
    if (a.rogue !== 'none') {
      questCardVisuals.push({ img: './components/av_q_rogue_succ.png', label: 'Zsivány Siker', count: a.trapper ? '6×' : '5×', side: 'good' });
      questCardVisuals.push({ img: './components/av_q_rogue_fail.png', label: 'Zsivány Kudarc', count: a.trapper ? '6×' : '5×', side: 'evil' });
    }
    if (a.messengers) {
      questCardVisuals.push({ img: './components/av_q_msg_succ.png', label: 'Üzenet Siker', count: a.trapper ? '6×' : '5×', side: 'good' });
      questCardVisuals.push({ img: './components/av_q_msg_fail.png', label: 'Üzenet Kudarc', count: a.trapper ? '6×' : '5×', side: 'evil' });
    }

    checklist.push({
      title: 'Küldetéskártyák a tábla mellé',
      description: `${config.playerCount >= 7 ? 'Figyelem: 7+ játékosnál a 4. Küldetés bukásához legalább 2 Kudarc kártya szükséges! ' : ''}Minden Csapattag 1-1 készletet kap belőlük a Küldetési fázisban.`,
      visuals: questCardVisuals,
    });

    // Optional Module Accessories (only shown when active!)
    const extraVisuals: ChecklistVisual[] = [];
    const extraDescs: string[] = [];
    if (a.lancelot === 'v1' || a.lancelot === 'v2') {
      extraVisuals.push({ img: './components/av_alleg_nochange.png', label: 'Nincs vált.', count: a.lancelot === 'v1' ? '4×' : '5×' });
      extraVisuals.push({ img: './components/av_alleg_switch.png', label: 'Hűségváltás', count: '2×' });
      extraDescs.push(
        a.lancelot === 'v1'
          ? 'Lancelot 1. vált.: 6 lapos pakli (4 Nincs vált. + 2 Hűségváltás) a tábla mellé.'
          : 'Lancelot 2. vált.: 7 lapos pakliból 5 lap képpel felfelé a Küldetések fölé.'
      );
    }
    if (a.rogue !== 'none') {
      extraVisuals.push({ img: './components/av_watch_token.png', label: 'Őrszem', count: '1×' });
      extraVisuals.push({ img: './components/av_rog_succ.png', label: 'Zs. Siker jelző', count: '5×' });
      extraVisuals.push({ img: './components/av_rog_fail.png', label: 'Zs. Kudarc jelző', count: '5×' });
      extraDescs.push('Zsivány modul: Őrszem-jelző (5–6 főnél csak a 3. körtől!) + Zsivány-jelzők.');
    }
    if (a.messengers) {
      extraVisuals.push({ img: './components/av_msg_good.png', label: 'Jó Üzenet', count: '4×', side: 'good' });
      extraVisuals.push({ img: './components/av_msg_evil.png', label: 'Gonosz Üzenet', count: '2×', side: 'evil' });
      extraDescs.push('Hírnökök: 4 Jó és 2 Gonosz Üzenetjelző a tábla mellé.');
    }
    if (a.ladyOfTheLake) {
      extraVisuals.push({ img: './components/av_lady_token.png', label: 'Tó Hölgye', count: '1×' });
      extraDescs.push('A Tó Hölgye jelzőt a kezdő Vezetőtől jobbra ülő játékos kapja.');
    }
    if (a.excalibur) {
      extraVisuals.push({ img: './components/av_excalibur.png', label: 'Excalibur', count: '1×' });
      extraDescs.push('Excalibur-jelző a tábla mellé.');
    }
    if (a.plotCards) {
      const deckSize = config.playerCount <= 6 ? '7 lap (5+)' : '15 lap (mind)';
      const perRound = config.playerCount <= 6 ? 1 : config.playerCount <= 8 ? 2 : 3;
      extraVisuals.push({ img: './components/av_plot_cards.png', label: 'Cselszövés', count: deckSize });
      extraDescs.push(`Cselszövéskártyák: ${deckSize} pakli (körönként ${perRound} lapot húz a Vezető).`);
    }
    if (a.ladyOfTheLake || a.plotCards) {
      extraVisuals.push({ img: './components/av_loy_good.png', label: 'Jó Hűség', count: '1×', side: 'good' });
      extraVisuals.push({ img: './components/av_loy_evil.png', label: 'Gonosz Hűség', count: '1×', side: 'evil' });
      extraDescs.push('2 Hűségkártya a hűségvizsgálatokhoz.');
    }

    if (extraVisuals.length > 0) {
      checklist.push({
        title: 'Aktív modulok kiegészítői',
        description: extraDescs.join(' '),
        visuals: extraVisuals,
      });
    }

    return {
      goodTotal: split.good,
      evilTotal: split.evil,
      goodSpecialCount: goodSpecial,
      evilSpecialCount: evilSpecial,
      loyalServantsNeeded: loyalNeeded,
      minionsNeeded,
      balanceScore: Math.max(-5, Math.min(5, balanceScore)),
      balanceLabel: getBalanceLabel(balanceScore),
      warnings,
      checklist,
      activeRoleIds,
    };
  }

  // === QUEST / QUEST DIRECTOR'S CUT ===
  const q = config.quest;
  const charVisuals: ChecklistVisual[] = [];

  evilSpecial += 1;
  activeRoleIds.push('morgan_le_fay');

  const addRole = (
    id: string,
    count: number,
    side: 'good' | 'evil',
    weight: number,
    label: string,
    img: string
  ) => {
    if (count > 0) {
      if (side === 'good') goodSpecial += count;
      else evilSpecial += count;
      activeRoleIds.push(id);
      balanceScore += weight * count;
      charVisuals.push({ img, label, count: `${count}×`, side });
    }
  };

  addRole('cleric', q.cleric, 'good', 1.5, 'Pap', './components/q_cleric.png');
  addRole('duke', q.duke, 'good', 1.5, 'Herceg', './components/q_duke.png');
  addRole('archduke', q.archduke, 'good', 2, 'Főherceg', './components/q_archduke.png');
  addRole('youth', q.youth, 'good', -1, 'Ifjú', './components/q_youth.png');
  addRole('troublemaker', q.troublemaker, 'good', -1.5, 'Bajkeverő', './components/q_troublemaker.png');
  addRole('apprentice', q.apprentice, 'good', 1.5, 'Tanítvány', './components/q_apprentice.png');
  addRole('arthur', q.arthur, 'good', 1.5, 'Artúr', './components/q_arthur.png');

  charVisuals.push({ img: './components/q_morgan_le_fay.png', label: 'Morgan le Fay', count: '1×', side: 'evil' });
  addRole('blind_hunter', q.blindHunter, 'evil', -2, 'Vak Vadász', './components/q_blind_hunter.png');
  addRole('scion', q.scion, 'evil', 0.5, 'Sarj', './components/q_scion.png');
  addRole('changeling', q.changeling, 'evil', 1.5, 'Alakváltó', './components/q_changeling.png');
  addRole('mutineer', q.mutineer, 'evil', 1, 'Lázadó', './components/q_mutineer.png');
  addRole('trickster', q.trickster, 'evil', -1.5, 'Szélhámos', './components/q_trickster.png');
  addRole('brute', q.brute, 'evil', 1.5, 'Brutális', './components/q_brute.png');
  addRole('lunatic', q.lunatic, 'evil', 1.5, 'Őrült', './components/q_lunatic.png');
  addRole('revealer', q.revealer, 'evil', 1.5, 'Felfedő', './components/q_revealer.png');

  const isDC45 = config.mode === 'quest_dc' && config.playerCount <= 5;
  const goodCardsInPool = isDC45 ? 3 : split.good;
  const loyalNeeded = goodCardsInPool - goodSpecial;
  const minionsNeeded = split.evil - evilSpecial;

  if (loyalNeeded < 0) warnings.push(`Túl sok különleges Jó karakter (${goodSpecial}/${goodCardsInPool}) ehhez a létszámhoz!`);
  if (minionsNeeded < 0) warnings.push(`Túl sok különleges Gonosz karakter (${evilSpecial}/${split.evil}) ehhez a létszámhoz!`);
  if (loyalNeeded > 0) {
    activeRoleIds.unshift('loyal_servant');
    charVisuals.unshift({ img: './components/q_loyal_servant.png', label: 'Hűséges szolga', count: `${loyalNeeded}×`, side: 'good' });
  }
  if (minionsNeeded > 0) {
    activeRoleIds.push('minion');
    charVisuals.push({ img: './components/q_minion.png', label: 'Mordred csatlósa', count: `${minionsNeeded}×`, side: 'evil' });
  }

  if (q.hunterVariant && q.blindHunter === 0) {
    warnings.push('A Vadász változat használatához a Vak Vadásznak játékban kell lennie!');
  }
  if ((q.trickster > 0 || q.troublemaker > 0) && q.cleric === 0 && config.playerCount < 6) {
    warnings.push('A Szélhámos / Bajkeverő csak Pap vagy Amulettek (6+ fő) mellett tud érvényesülni.');
  }

  const amulets = getQuestAmuletAfterQuests(config.playerCount);
  const twoFails = getTwoFailQuestIndices(config);

  checklist.push({
    title:
      config.mode === 'quest_dc'
        ? `„Director’s Cut” ${config.playerCount} fős tábla és jelzők`
        : `${config.playerCount} fős Quest tábla és jelzők`,
    description: `${
      config.playerCount === 4 && config.mode === 'quest'
        ? `Használjátok a ${q.fourPlayerSide === 'A' ? '2-3-3-2' : '2-3-2-3'} oldalt. `
        : ''
    }A kezdő Vezető kapja a Vezetőjelzőt és 1 Veteránjelzőt. Mindenki kap 1 játékos-segédletet.${
      twoFails.length > 0
        ? ` Figyelem: a ${twoFails.map((i) => `${i + 1}.`).join(' és ')} Küldetéshez 2 Kudarc kell!`
        : ''
    }`,
    visuals: [
      { img: './components/q_tableaus.png', label: `${config.playerCount} fős tábla`, count: '1×' },
      { img: './components/q_score_markers.png', label: 'Pontjelzők', count: '5×' },
      { img: './components/q_team_tokens.png', label: 'Csapatjelző', count: '5×' },
      { img: './components/q_leader_token.png', label: 'Vezetőjelző', count: '1×' },
      { img: './components/q_veteran_tokens.png', label: 'Veteránjelző', count: '5×' },
      { img: './components/q_magic_token.png', label: 'Varázsjelző', count: '1×' },
      { img: './components/q_player_aids.png', label: 'Segédletek', count: `${config.playerCount}×` },
    ],
  });

  checklist.push({
    title: isDC45
      ? `Karakterpakli – Director’s Cut (${config.playerCount} fő + 1 rejtett)`
      : `Karakterpakli összeállítása (${config.playerCount} lap)`,
    description: isDC45
      ? `Keverjétek meg a 3 Jó kártyát, tegyetek 1-et találomra képpel lefelé a tábla alá (a Vak Vadász ezt is eltalálhatja!), a maradék 2-t keverjétek össze a ${split.evil} Gonosz kártyával.`
      : `${
          q.unknownRoles
            ? 'Ismeretlen szerepek változat: tegyetek félre találomra 1-et (4–5 fő) vagy 2-2-t (6+ fő) képpel lefelé! '
            : ''
        }Keverjétek meg és osszatok mindenkinek 1 karakterkártyát képpel lefelé.`,
    visuals: charVisuals,
  });

  checklist.push({
    title: 'Küldetéskártyák (Siker és Kudarc)',
    description: 'Tegyétek a tábla mellé; minden Küldetés résztvevője 1 Siker és 1 Kudarc lapot kap.',
    visuals: [
      { img: './components/q_quest_succ.png', label: 'Siker', count: '5×', side: 'good' },
      { img: './components/q_quest_fail.png', label: 'Kudarc', count: '5×', side: 'evil' },
    ],
  });

  if (amulets.length > 0) {
    const posText = amulets.map((i) => `${i + 1}. és ${i + 2}.`).join(', ');
    checklist.push({
      title: `Amulettek és Hűségkártyák (${config.playerCount} fő)`,
      description: `Helyezzetek ${amulets.length} Amulettjelzőt a táblára a ${posText} Küldetés közé, és tegyétek mellé az Elhalványult amuletteket és a 2 Hűségkártyát.`,
      visuals: [
        { img: './components/q_amulet_tokens.png', label: 'Amulett', count: `${amulets.length}×` },
        { img: './components/q_faded_amulets.png', label: 'Elhalványult', count: `${amulets.length}×` },
        { img: './components/q_loy_good.png', label: 'Jó Hűség', count: '1×', side: 'good' },
        { img: './components/q_loy_evil.png', label: 'Gonosz Hűség', count: '1×', side: 'evil' },
      ],
    });
  }

  return {
    goodTotal: split.good,
    evilTotal: split.evil,
    goodSpecialCount: goodSpecial,
    evilSpecialCount: evilSpecial,
    loyalServantsNeeded: loyalNeeded,
    minionsNeeded,
    balanceScore: Math.max(-5, Math.min(5, balanceScore)),
    balanceLabel: getBalanceLabel(balanceScore),
    warnings,
    checklist,
    activeRoleIds,
  };
}

function getBalanceLabel(score: number): string {
  if (score >= 3) return 'Erősen a Jóknak kedvez';
  if (score >= 1.2) return 'Enyhén a Jóknak kedvez';
  if (score <= -3) return 'Erősen a Gonoszoknak kedvez';
  if (score <= -1.2) return 'Enyhén a Gonoszoknak kedvez';
  return 'Kiegyensúlyozott összeállítás';
}
