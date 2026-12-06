import { GameConfig, NarrationLine } from '../types/game';

/**
 * Generates the exact Hungarian Reveal Stage narration script AND corresponding
 * offline bundled neural MP3 clip sequences for every role/module combination.
 */
export function buildRevealScript(config: GameConfig): NarrationLine[] {
  const lines: NarrationLine[] = [];
  let seq = 0;
  const add = (
    text: string,
    clips: string[],
    opts?: { note?: string; pauseMultiplier?: number; highlight?: NarrationLine['highlight'] }
  ) => {
    lines.push({ id: `line-${++seq}`, text, clips, ...opts });
  };

  if (config.mode === 'avalon') {
    const a = config.avalon;

    add(
      'Mindenki csukja be a szemét, és nyújtsa maga elé a kezét ökölbe szorítva!',
      ['all_close_fist'],
      { highlight: 'all', pauseMultiplier: 1.3 }
    );

    // 1. Cleric (Avalon p. 11)
    if (a.cleric) {
      add('Vezető, nyújtsd ki a hüvelykujjad, ha Gonosz vagy!', ['leader_thumb_evil'], {
        note: 'Pap (Cleric) fázis',
        highlight: 'special',
      });
      add('Pap, nyisd ki a szemed!', ['cleric_open'], { highlight: 'good', pauseMultiplier: 1.4 });
      add('Pap, csukd be a szemed!', ['cleric_close'], { highlight: 'good' });
      add('Vezető, szorítsd újra ökölbe a kezed!', ['leader_fist'], { highlight: 'special' });
    }

    // 2. Evil Lancelot thumb (Lancelot Variant 1 or 2, Avalon p. 12)
    const isLancelotVariant = a.lancelot === 'v1' || a.lancelot === 'v2';
    if (isLancelotVariant) {
      add(
        'Gonosz Lancelot, nyújtsd ki a hüvelykujjad, hogy a Gonosz többi ügynöke megismerjen!',
        ['evil_lancelot_thumb'],
        { note: 'Lancelot változat (1. vagy 2.)', highlight: 'evil' }
      );
    }

    // 3. Minions of Mordred open eyes
    const evilExceptions: { label: string; clip: string }[] = [];
    if (a.oberon) evilExceptions.push({ label: 'Oberon', clip: 'exc_oberon' });
    if (isLancelotVariant)
      evilExceptions.push({ label: 'a Gonosz Lancelot', clip: 'exc_evil_lancelot' });
    if (a.rogue === 'evil' || a.rogue === 'both')
      evilExceptions.push({ label: 'a Gonosz Zsivány', clip: 'exc_evil_rogue' });
    if (a.sorcerer && a.sorcererHiddenEvil)
      evilExceptions.push({ label: 'a Gonosz Varázsló', clip: 'exc_evil_sorcerer' });

    const excStr =
      evilExceptions.length > 0
        ? ` – ${evilExceptions.map((e) => e.label).join(' és ')} kivételével –`
        : '';
    const evilOpenClips =
      evilExceptions.length === 0
        ? ['evil_open_full']
        : ['evil_intro', ...evilExceptions.map((e) => e.clip), 'evil_open_tail'];

    add(
      `Mordred csatlósai${excStr} nyissátok ki a szemeteket, és nézzetek körbe, hogy megismerjétek a Gonosz minden ügynökét!`,
      evilOpenClips,
      { highlight: 'evil', pauseMultiplier: 1.8 }
    );
    add('Mordred csatlósai, csukjátok be a szemeteket!', ['evil_close'], { highlight: 'evil' });
    if (isLancelotVariant) {
      add('Gonosz Lancelot, szorítsd újra ökölbe a kezed!', ['evil_lancelot_fist'], {
        highlight: 'evil',
      });
    }
    add(
      'Minden játékosnak csukva kell legyen a szeme, és a keze ökölbe szorítva maga előtt.',
      ['all_still_closed'],
      { highlight: 'all', pauseMultiplier: 0.9 }
    );

    // 4. Merlin sees Evil
    if (a.merlin) {
      const merlinExcs: { label: string; clip: string }[] = [];
      if (a.mordred) merlinExcs.push({ label: 'Mordred', clip: 'exc_mordred' });
      if (a.rogue === 'evil' || a.rogue === 'both')
        merlinExcs.push({ label: 'a Gonosz Zsivány', clip: 'exc_evil_rogue' });

      const subject = a.untrustworthyServant
        ? 'Mordred csatlósai és a Megbízhatatlan Szolga'
        : 'Mordred csatlósai';
      const merlinExcStr =
        merlinExcs.length > 0
          ? ` – ${merlinExcs.map((e) => e.label).join(' és ')} kivételével –`
          : '';

      const merlinThumbClips =
        !a.untrustworthyServant && merlinExcs.length === 0
          ? ['merlin_thumb_full']
          : [
              a.untrustworthyServant ? 'merlin_untrust_intro' : 'evil_intro',
              ...merlinExcs.map((e) => e.clip),
              'merlin_thumb_tail',
            ];

      add(
        `${subject}${merlinExcStr} nyújtsátok ki a hüvelykujjatokat, hogy Merlin megismerjen titeket!`,
        merlinThumbClips,
        { highlight: 'evil' }
      );
      add('Merlin, nyisd ki a szemed, és lásd a Gonosz ügynökeit!', ['merlin_open'], {
        highlight: 'good',
        pauseMultiplier: 1.7,
      });
      add(
        `${subject}, szorítsátok újra ökölbe a kezeteket!`,
        [a.untrustworthyServant ? 'evil_untrust_fist' : 'evil_fist'],
        { highlight: 'evil' }
      );
      add('Merlin, csukd be a szemed!', ['merlin_close'], { highlight: 'good' });
      add(
        'Minden játékosnak csukva kell legyen a szeme, és a keze ökölbe szorítva maga előtt.',
        ['all_still_closed'],
        { highlight: 'all', pauseMultiplier: 0.9 }
      );
    }

    // 5. Percival sees Merlin (& Morgana)
    if (a.percival) {
      add(
        a.morgana
          ? 'Merlin és Morgana, nyújtsátok ki a hüvelykujjatokat, hogy Percival megismerjen titeket!'
          : 'Merlin, nyújtsd ki a hüvelykujjad, hogy Percival megismerjen!',
        [a.morgana ? 'merlin_morgana_thumb' : 'merlin_percival_thumb'],
        { note: 'Percival fázis', highlight: 'special' }
      );
      add(
        a.morgana
          ? 'Percival, nyisd ki a szemed, hogy megismerd Merlint és Morganát!'
          : 'Percival, nyisd ki a szemed, hogy megismerd Merlint!',
        [a.morgana ? 'percival_open_both' : 'percival_open_merlin'],
        { highlight: 'good', pauseMultiplier: 1.5 }
      );
      add(
        a.morgana
          ? 'Merlin és Morgana, szorítsátok újra ökölbe a kezeteket!'
          : 'Merlin, szorítsd újra ökölbe a kezed!',
        [a.morgana ? 'merlin_morgana_fist' : 'merlin_percival_fist'],
        { highlight: 'special' }
      );
      add('Percival, csukd be a szemed!', ['percival_close'], { highlight: 'good' });
    }

    // 6. Base Lancelot mutual reveal
    if (a.lancelot === 'base') {
      add(
        'Lancelotok, nyissátok ki a szemeteket, hogy megismerjétek a társatokat!',
        ['lancelot_open'],
        { note: 'Alap Lancelot', highlight: 'special', pauseMultiplier: 1.5 }
      );
      add('Lancelotok, csukjátok be a szemeteket!', ['lancelot_close'], { highlight: 'special' });
    }

    // 7. Messengers optional rule
    if (a.messengers && a.messengersSeniorKnowsJunior) {
      add(
        'Fiatalabb Hírnök, nyújtsd ki a hüvelykujjad, hogy az Idősebb Hírnök megismerjen!',
        ['junior_msg_thumb'],
        { note: 'Hírnökök opcionális szabály', highlight: 'good' }
      );
      add('Idősebb Hírnök, nyisd ki a szemed!', ['senior_msg_open'], {
        highlight: 'good',
        pauseMultiplier: 1.4,
      });
      add('Idősebb Hírnök, csukd be a szemed!', ['senior_msg_close'], { highlight: 'good' });
      add('Fiatalabb Hírnök, szorítsd újra ökölbe a kezed!', ['junior_msg_fist'], {
        highlight: 'good',
      });
    }

    // 8. Untrustworthy Servant sees Assassin
    if (a.untrustworthyServant) {
      add(
        'Orgyilkos, nyújtsd ki a hüvelykujjad, hogy a Megbízhatatlan Szolga megismerjen!',
        ['assassin_untrust_thumb'],
        { note: 'Megbízhatatlan Szolga fázis', highlight: 'special' }
      );
      add('Megbízhatatlan Szolga, nyisd ki a szemed!', ['untrust_open'], {
        highlight: 'good',
        pauseMultiplier: 1.4,
      });
      add('Megbízhatatlan Szolga, csukd be a szemed!', ['untrust_close'], { highlight: 'good' });
      add('Orgyilkos, szorítsd újra ökölbe a kezed!', ['assassin_fist'], { highlight: 'evil' });
    }

    add(
      'Minden játékosnak csukva kell legyen a szeme, és a keze ökölbe szorítva maga előtt.',
      ['all_still_closed'],
      { highlight: 'all', pauseMultiplier: 0.9 }
    );
    add('Mindenki nyissa ki a szemét!', ['all_open'], { highlight: 'all', pauseMultiplier: 0.8 });

    return lines;
  }

  // ==================== QUEST & QUEST DIRECTOR'S CUT ====================
  const q = config.quest;
  const isDC = config.mode === 'quest_dc';

  add(
    'Mindenki csukja be a szemét, és nyújtsa maga elé a kezét ökölbe szorítva!',
    ['all_close_fist'],
    { highlight: 'all', pauseMultiplier: 1.3 }
  );

  // 1. Scion (4–5 players standard)
  if (q.scion > 0) {
    add('Sarj, nyújtsd ki a hüvelykujjad, hogy Morgan le Fay megismerjen!', ['scion_thumb'], {
      note: '4–5 fős alapjáték',
      highlight: 'evil',
    });
    add(
      'Morgan le Fay, nyisd ki a szemed, és nézz körbe, hogy megismerd a Sarjadat!',
      ['morgan_see_scion'],
      { highlight: 'evil', pauseMultiplier: 1.6 }
    );
    add('Sarj, szorítsd újra ökölbe a kezed!', ['scion_fist'], { highlight: 'evil' });
    add('Morgan le Fay, csukd be a szemed!', ['morgan_close'], { highlight: 'evil' });
  } else {
    const blindHunterRaisesThumb = q.blindHunter > 0 && !(isDC && config.playerCount >= 6);
    const mutineerRaisesThumb = q.mutineer > 0;

    if (blindHunterRaisesThumb && mutineerRaisesThumb) {
      add(
        'Vak Vadász és Lázadó, nyújtsátok ki a hüvelykujjatokat, hogy Mordred csatlósai megismerjenek titeket!',
        ['bh_mutineer_thumb'],
        { highlight: 'evil' }
      );
    } else if (blindHunterRaisesThumb) {
      add(
        'Vak Vadász, nyújtsd ki a hüvelykujjad, hogy Mordred csatlósai megismerjenek!',
        ['bh_thumb'],
        { highlight: 'evil' }
      );
    } else if (mutineerRaisesThumb) {
      add(
        'Lázadó, nyújtsd ki a hüvelykujjad, hogy Mordred csatlósai megismerjenek!',
        ['mutineer_thumb'],
        { highlight: 'evil' }
      );
    }

    const evilNotOpening: { label: string; clip: string }[] = [];
    if (q.changeling > 0) evilNotOpening.push({ label: 'az Alakváltó', clip: 'exc_changeling' });
    if (q.blindHunter > 0) evilNotOpening.push({ label: 'a Vak Vadász', clip: 'exc_blind_hunter' });
    if (q.mutineer > 0) evilNotOpening.push({ label: 'a Lázadó', clip: 'exc_mutineer' });

    const excStr =
      evilNotOpening.length > 0
        ? ` – ${evilNotOpening.map((e) => e.label).join(' és ')} kivételével –`
        : '';
    const questEvilOpenClips =
      evilNotOpening.length === 0
        ? ['evil_morgan_open_full']
        : ['evil_morgan_intro', ...evilNotOpening.map((e) => e.clip), 'evil_open_tail'];

    add(
      `Mordred csatlósai és Morgan le Fay${excStr} nyissátok ki a szemeteket, és nézzetek körbe, hogy megismerjétek a Gonosz minden ügynökét!`,
      questEvilOpenClips,
      {
        note:
          isDC && config.playerCount >= 6 && q.blindHunter > 0
            ? 'Director’s Cut (6+ fő): a Vak Vadász nem nyújt hüvelykujjat!'
            : undefined,
        highlight: 'evil',
        pauseMultiplier: 1.8,
      }
    );
    add('Mordred csatlósai és Morgan le Fay, csukjátok be a szemeteket!', ['evil_morgan_close'], {
      highlight: 'evil',
    });

    if (blindHunterRaisesThumb && mutineerRaisesThumb) {
      add('Vak Vadász és Lázadó, szorítsátok újra ökölbe a kezeteket!', ['bh_mutineer_fist'], {
        highlight: 'evil',
      });
    } else if (blindHunterRaisesThumb) {
      add('Vak Vadász, szorítsd újra ökölbe a kezed!', ['bh_fist'], { highlight: 'evil' });
    } else if (mutineerRaisesThumb) {
      add('Lázadó, szorítsd újra ökölbe a kezed!', ['mutineer_fist'], { highlight: 'evil' });
    }
  }

  // 2. Cleric (Quest p. 10)
  if (q.cleric > 0) {
    add('Vezető, nyújtsd ki a hüvelykujjad, ha Gonosz vagy!', ['leader_thumb_evil'], {
      note: 'Pap (Cleric) fázis',
      highlight: 'special',
    });
    add(
      q.cleric > 1 ? 'Papok, nyissátok ki a szemeteket!' : 'Pap, nyisd ki a szemed!',
      [q.cleric > 1 ? 'clerics_open' : 'cleric_open'],
      { highlight: 'good', pauseMultiplier: 1.5 }
    );
    add(
      q.cleric > 1 ? 'Papok, csukjátok be a szemeteket!' : 'Pap, csukd be a szemed!',
      [q.cleric > 1 ? 'clerics_close' : 'cleric_close'],
      { highlight: 'good' }
    );
    add('Vezető, szorítsd újra ökölbe a kezed!', ['leader_fist'], { highlight: 'special' });
  }

  // 3. Arthur sees Morgan le Fay (Quest p. 11)
  if (q.arthur > 0) {
    add(
      'Morgan le Fay, nyújtsd ki a hüvelykujjad, hogy Artúr megismerjen!',
      ['morgan_arthur_thumb'],
      { note: 'Artúr fázis', highlight: 'evil' }
    );
    add(
      'Artúr, nyisd ki a szemed, és nézz körbe, hogy megismerd Morgan le Fayt!',
      ['arthur_open'],
      { highlight: 'good', pauseMultiplier: 1.5 }
    );
    add('Artúr, csukd be a szemed!', ['arthur_close'], { highlight: 'good' });
    add('Morgan le Fay, szorítsd újra ökölbe a kezed!', ['morgan_fist'], { highlight: 'evil' });
  }

  add('Mindenki nyissa ki a szemét!', ['all_open'], { highlight: 'all', pauseMultiplier: 0.8 });

  return lines;
}
