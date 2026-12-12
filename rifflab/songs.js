// Five original guitar studies. The score and accompaniment share a beat clock.
(() => {
  'use strict';

  // Each row is a bar. TAB uses string number (1 = high e) followed by fret.
  // Each cell lasts an eighth, '-' ties into the next cell and '.' is a rest.
  const midnight = {
    id: 'midnight', title: 'Midnight Drive', subtitle: '午夜疾驰',
    genre: 'Melodic Rock', key: 'E minor', level: 1, bpm: 96, tone: 'crunch',
    sections: [[0, '主奏'], [4, '变奏'], [8, '过渡'], [16, '副歌'], [24, '尾奏']],
    score: [
      'Em  42 - 30 32 20 - 23 -',
      'C   10 - 23 - 21 20 30 -',
      'G   20 - 30 32 20 - 13 -',
      'D   12 - 10 23 32 - - .',
      'Em  42 - 30 32 20 - 23 -',
      'C   10 - 13 - 10 23 21 -',
      'G   20 - 30 - 40 42 30 -',
      'D   32 - 23 - 12 - 10 -',

      'Am  32 - 21 - 10 - 21 -',
      'C   30 - 21 23 10 - 13 -',
      'Em  10 - - 23 20 - 30 -',
      'D   32 - 12 - 10 23 32 -',
      'Am  32 - 21 - 10 - 13 -',
      'C   10 - 23 21 30 - 21 -',
      'G   20 - 23 - 13 - 12 -',
      'B7  24 - 20 - 24 - - .',

      'Em  10 - 13 12 10 - 20 -',
      'G   23 - 20 - 30 32 20 -',
      'D   32 - 23 10 12 - 23 -',
      'Em  10 - - - 23 - 20 -',
      'C   21 - 23 10 13 - 10 -',
      'G   23 - 20 - 30 32 20 -',
      'D   32 - 23 - 12 10 23 -',
      'B7  24 - 20 - 24 - - .',

      'C   10 - 23 - 21 20 30 -',
      'D   32 - 10 12 23 - 32 -',
      'Em  42 - 30 32 20 - 23 -',
      'Em  10 - - - - - - -'
    ]
  };
  const tide = {
    id: 'tide', title: 'Glass Tide', subtitle: '玻璃潮汐',
    genre: 'Indie Pop', key: 'G major', level: 2, bpm: 108, tone: 'clean',
    sections: [[0, '前奏'], [4, '主歌'], [12, '副歌'], [20, '间奏'], [24, '尾奏']],
    score: [
      'G   13 - 23 20 . 23 13 -',
      'D   12 - 23 32 . 23 12 -',
      'Em  10 - 20 30 . 20 10 12',
      'C   13 - 10 23 21 - . 23',

      'G   20 23 . 20 30 - 32 20',
      'D   32 - . 23 12 - 10 23',
      'Em  10 - 23 20 . 20 30 32',
      'C   21 - - 20 30 - . 32',
      'G   20 23 . 20 30 - 32 20',
      'Bm  34 - . 23 12 - 10 23',
      'C   21 23 10 - 13 - . 10',
      'D   12 - 10 23 32 - . 12',

      'G   13 - 15 13 . 23 13 15',
      'D   12 - 23 - . 12 10 23',
      'Em  10 13 . 15 17 - 15 13',
      'C   15 13 10 - 21 - 23 10',
      'G   13 - 15 13 . 23 13 15',
      'D   12 - 23 - . 12 13 15',
      'C   13 10 . 23 21 20 21 -',
      'D   23 - 32 23 12 - - .',

      'Am  32 - 21 10 . 21 20 30',
      'Bm  34 - 23 12 . 23 21 20',
      'C   35 - 25 13 . 25 23 25',
      'D   37 - 27 15 27 - . 27',

      'G   13 - 23 20 . 23 13 -',
      'D   12 - 23 32 . 23 12 -',
      'Em  10 - 20 30 . 20 10 12',
      'C   13 - 10 23 21 - . 23',
      'G   20 23 . 20 30 - 32 20',
      'D   32 - . 23 12 - 10 23',
      'C   21 23 10 - 13 10 23 -',
      'G   13 - - - - - - -'
    ]
  };
  const ember = {
    id: 'ember', title: 'Ember Room', subtitle: '余烬酒馆',
    genre: 'Blues', key: 'A major', level: 2, bpm: 84, tone: 'crunch',
    sections: [[0, '主题'], [4, '回应'], [8, '回转'], [12, '独奏'], [20, '收尾']],
    score: [
      'A7  47 - . 35 36 37 25 -',
      'D7  27 28 27 - 37 - . 35',
      'A7  36 37 25 - . 28 25 37',
      'A7  35 - 36 - 47 - . 45',
      'D7  37 - . 25 27 28 27 -',
      'D7  25 37 35 - 37 - . 35',
      'A7  36 37 25 - 28 25 37 35',
      'A7  47 - - . . 45 47 35',
      'E7  25 - . 28 29 - 28 25',
      'D7  27 28 27 - 37 - 35 37',
      'A7  36 - 25 37 35 - 47 -',
      'E7  42 - 46 47 49 - . 25',

      'A7  15 - 18 15 28 25 37 35',
      'D7  37 - . 25 27 28 27 25',
      'A7  28 - 25 37 35 36 47 -',
      'A7  . 35 36 37 25 - 28 15',
      'D7  27 15 18 - 15 27 25 37',
      'D7  35 - 37 25 27 - . 25',
      'A7  28 25 37 35 36 - 47 -',
      'A7  . 45 47 35 37 38 39 -',
      'E7  25 28 29 - 17 - 15 17',
      'D7  15 - 27 25 37 35 37 -',
      'A7  36 37 25 28 15 - 28 25',
      'A7  47 - - - - - - -'
    ]
  };
  const voltage = {
    id: 'voltage', title: 'High Voltage', subtitle: '高压脉冲',
    genre: 'Hard Rock', key: 'E minor', level: 3, bpm: 132, tone: 'drive',
    sections: [[0, '主音型'], [8, '推进'], [16, '独奏'], [24, '再现']],
    score: [
      'E5  60 60 63 60 52 - 60 63',
      'G5  63 63 55 52 63 - 65 63',
      'A5  50 50 53 50 42 40 53 50',
      'E5  60 - 60 63 62 - . 63',
      'E5  60 60 63 60 52 - 60 63',
      'G5  63 63 55 52 63 - 65 63',
      'C5  53 53 42 45 42 53 52 53',
      'D5  55 - 47 45 44 45 47 -',

      'E5  57 - 57 55 57 45 47 49',
      'D5  55 - 55 57 47 45 44 45',
      'C5  53 - 53 55 42 45 42 53',
      'B5  52 - 44 42 52 - 53 52',
      'E5  57 - 57 55 57 45 47 49',
      'D5  55 - 55 57 47 45 44 45',
      'C5  53 42 45 47 35 37 39 37',
      'B5  49 - 39 37 38 - . 49',

      'E5  39 37 39 28 210 28 39 37',
      'G5  28 - 17 110 17 28 210 28',
      'D5  37 39 27 28 210 - 28 27',
      'A5  210 - 28 27 37 39 37 47',
      'E5  39 37 39 28 210 28 39 37',
      'G5  28 - 17 110 112 - 110 17',
      'C5  18 17 18 110 18 17 210 28',
      'B5  17 - 210 28 27 - 38 49',

      'E5  60 60 63 60 52 - 60 63',
      'G5  63 63 55 52 63 - 65 63',
      'A5  50 50 53 50 42 40 53 50',
      'E5  60 - 60 63 62 - . 63',
      'C5  53 53 42 45 42 53 52 53',
      'D5  55 - 47 45 44 45 47 -',
      'E5  57 55 57 45 47 49 37 39',
      'E5  60 - - - - - - -'
    ]
  };
  const paper = {
    id: 'paper', title: 'Paper Moon', subtitle: '纸月亮',
    genre: 'Ballad', key: 'C major', level: 1, bpm: 72, tone: 'clean',
    sections: [[0, '前奏'], [4, '主歌'], [12, '副歌'], [16, '尾奏']],
    score: [
      'C   21 - 10 - 30 - - -',
      'G   20 - 23 - 30 - - -',
      'Am  32 - 21 - 10 - 23 -',
      'F   21 - - - 32 - - -',

      'C   30 - 21 - 10 - - -',
      'G   23 - 20 - 30 - 20 -',
      'Am  21 - 20 - 32 - 30 -',
      'Em  42 - - - 30 - - -',
      'F   43 - 32 - 21 - 32 -',
      'C   30 - 21 - 10 - - -',
      'Dm  11 - 10 - 23 - 21 -',
      'G   20 - - - 23 - - -',

      'C   10 - 13 - 10 - 21 -',
      'G   23 - - - 20 - 30 -',
      'Am  32 - 21 - 10 - 13 -',
      'F   11 - - - 10 - 23 -',

      'C   21 - 10 - 30 - - -',
      'G   20 - 23 - 30 - - -',
      'F   32 - 30 - 43 - 32 -',
      'C   21 - - - - - - -'
    ]
  };

  // Bass root followed by a compact chord shape in the rhythm guitar's range.
  const harmony = {
    Em: [28, 47, 52, 55], G: [31, 47, 50, 55], C: [36, 48, 52, 55],
    D: [38, 50, 54, 57], Am: [33, 45, 48, 52], Bm: [35, 47, 50, 54],
    B7: [35, 45, 51, 54], F: [29, 45, 48, 53], Dm: [38, 50, 53, 57],
    A7: [33, 49, 52, 55], D7: [38, 48, 54, 57], E7: [28, 44, 50, 52],
    E5: [28, 40, 47], G5: [31, 43, 50], A5: [33, 45, 52],
    B5: [35, 47, 54], C5: [36, 48, 55], D5: [38, 50, 57]
  };

  function arrange({score, sections, ...song}) {
    const notes = [], chords = [], backing = [];
    const bars = score.length;
    const blues = song.id === 'ember';
    const rock = song.id === 'voltage';
    const cell = i => Math.floor(i / 2) + (i % 2 ? (blues ? 2 / 3 : .5) : 0);
    const names = score.map(line => line.split(' ')[0]);
    score.forEach((line, bar) => {
      const beat = bar * 4;
      const [name, ...tab] = line.split(/\s+/);
      const [root, ...shape] = harmony[name];
      const next = harmony[names[(bar + 1) % bars]][0];
      const start = sections.some(([b]) => b === bar);
      const lift = sections.some(([b]) => b === bar + 1);
      chords.push({beat, name});
      tab.forEach((token, i) => {
        if (token === '-' || token === '.') return;
        let end = i + 1;
        while (tab[end] === '-') end++;
        const d = (cell(end) - cell(i)) * (rock && end === i + 1 ? .69 : .94);
        const v = i === 0 ? .97 : i === 4 ? .91 : i % 2 ? .79 : .86;
        notes.push({beat: beat + cell(i), s: Number(token[0]) - 1, f: Number(token.slice(1)), d, v});
      });

      const drum = (kind, t, v) => backing.push({kind, beat: beat + t, d: .25, v});
      const bass = (t, midi, d, v = .71) => backing.push({kind: 'bass', beat: beat + t, midi, d, v});
      const pick = (t, midi, d, v) => backing.push({kind: 'guitar', beat: beat + t, midi, d, v});
      const strum = (t, d, v, up = false) => {
        shape.forEach((midi, i) => pick(t + .014 * (up ? shape.length - 1 - i : i), midi, d, v));
      };

      if (bar === bars - 1) {
        if (song.id !== 'paper') {
          drum('kick', 0, .89);
          drum('crash', 0, .58);
        }
        bass(0, root, 3.28, .79);
        strum(0, 3.6, .36);
        return;
      }

      if (song.id === 'paper') {
        bass(0, root, 2.7, .6);
        [0, 1, 2, 1, 0, 1, 2, 1].forEach((j, i) => pick(cell(i), shape[j], .91, i % 2 ? .24 : .31));
        if (bar >= 4 && bar < 18) {
          drum('kick', 0, .62);
          drum('snare', 2, .42);
          for (let i = 0; i < 4; i++) drum('hat', i, i % 2 ? .23 : .29);
          if (bar >= 12) {
            drum('kick', 1.5, .49);
            bass(3, root + 7, .88, .47);
          }
        }
        return;
      }

      if (start && !blues) drum('crash', 0, rock ? .67 : .51);
      for (let i = 0; i < 8; i++) {
        if (i === 0 && start && !blues) continue;
        const open = i === 7 && (lift || (bar % 2 === 1 && !blues));
        drum(open ? 'open' : 'hat', cell(i), open ? .52 : i % 2 ? .28 : .45);
      }
      drum('snare', 1, blues ? .66 : .78);
      drum('snare', 3, rock ? .9 : .8);
      if (lift) {
        drum('snare', cell(7), .68);
        if (rock) drum('snare', 3.25, .5);
      }

      if (blues) {
        const walk = bar % 2 === 0 ? [0, 4, 7, 9] : [10, 9, 7, 4];
        walk.forEach((step, i) => bass(i, root + step, .86, i % 2 ? .62 : .74));
        drum('kick', 0, .78);
        drum('kick', 2, .71);
        if (bar % 2) drum('kick', cell(5), .6);
        strum(cell(1), .24, .25, true);
        strum(1, .41, .33);
        strum(cell(5), .24, .24, true);
        strum(3, .39, .34);
      } else if (rock) {
        const kicks = bar % 2 ? [0, 1.5, 2, 2.5] : [0, .5, 1.5, 2, 3.5];
        kicks.forEach(t => drum('kick', t, t % 1 ? .75 : .94));
        for (let i = 0; i < 8; i++) {
          bass(cell(i), i === 7 && lift ? next : root, .37, i % 2 ? .66 : .82);
        }
        strum(0, 1.16, .36);
        strum(1.5, .26, .24, true);
        strum(2, .66, .32);
        if (bar % 2 === 0) strum(3.5, .3, .29);
      } else if (song.id === 'tide') {
        [0, 1.5, 2.5].forEach(t => drum('kick', t, t ? .71 : .85));
        bass(0, root, .86, .76);
        bass(1.5, root + 12, .44, .58);
        bass(2.5, root + 7, .66);
        bass(3.5, next > 28 ? next - 1 : next + 2, .4, .58);
        strum(.5, .33, .29, true);
        strum(1.5, .24, .25, true);
        strum(2, .35, .31);
        strum(3, .2, .24);
        strum(3.5, .28, .28, true);
      } else {
        const chorus = bar >= 16 && bar < 24;
        const kicks = chorus ? [0, 1, 2, 3] : [0, 1.5, 2];
        kicks.forEach(t => drum('kick', t, t === 0 ? .9 : .77));
        if (bar % 2 === 1) drum('kick', 2.5, .65);
        bass(0, root, 1.36, .78);
        bass(1.5, root + 7, .39, .63);
        bass(2, root, .83, .75);
        bass(3, root + 12, .4, .62);
        if (bar % 2) bass(3.5, root + 7, .38, .59);
        if (chorus) {
          strum(0, 1.35, .31);
          strum(1.5, .32, .24, true);
          strum(2, 1.38, .3);
        } else {
          strum(0, .81, .26);
          [1, 2, 0, 1, 2, 1].forEach((j, i) => pick(1 + cell(i), shape[j], .78, i % 2 ? .22 : .27));
        }
      }
    });
    backing.sort((a, b) => a.beat - b.beat);
    return {...song, sections: sections.map(([bar, name]) => ({bar, name})), bars, notes, chords, backing};
  }

  window.guitarSongs = [midnight, tide, ember, voltage, paper].map(arrange);
})();
