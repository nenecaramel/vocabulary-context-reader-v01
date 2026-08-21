import type { VocabPack } from '../domain/vocabPack'

export const validPackInput: VocabPack = {
  schemaVersion: 1,
  id: 'pack-school-project',
  name: 'School Project',
  createdAt: '2026-08-21T00:00:00.000Z',
  units: [
    {
      id: 'u-take-part',
      lemma: 'take part',
      kind: 'phrase',
      ipa: { us: '/teɪk pɑrt/', uk: '/teɪk pɑːt/' },
      definitions: {
        contextualZh: '参加',
        commonZh: ['参加', '参与'],
        conciseEn: 'to participate in something',
      },
      collocations: ['take part in'],
    },
    {
      id: 'u-run',
      lemma: 'run',
      kind: 'word',
      ipa: { us: '/rʌn/', uk: '/rʌn/' },
      definitions: {
        contextualZh: '跑步',
        commonZh: ['跑', '奔跑'],
        conciseEn: 'to move quickly on foot',
      },
      morphology: ['running', 'ran'],
    },
  ],
  blocks: [
    {
      id: 'b-school-project',
      type: 'context',
      title: 'A school project',
      english: [
        { type: 'text', text: 'Mia ' },
        { type: 'target', text: 'took part', unitId: 'u-take-part', occurrenceId: 'o-en-1' },
        { type: 'text', text: ' in the race before she ' },
        { type: 'target', text: 'ran', unitId: 'u-run', occurrenceId: 'o-en-2' },
        { type: 'text', text: ' home.' },
      ],
      translation: [
        { type: 'text', text: '米娅' },
        { type: 'target', text: '参加', unitId: 'u-take-part', occurrenceId: 'o-zh-1' },
        { type: 'text', text: '了比赛，然后' },
        { type: 'target', text: '跑', unitId: 'u-run', occurrenceId: 'o-zh-2' },
        { type: 'text', text: '回了家。' },
      ],
    },
  ],
}
