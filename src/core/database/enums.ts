export enum Gender {
  male = 'male',
  female = 'female',
}

export enum ThesaurusRelationType {
  synonym = 'synonym',
  antonym = 'antonym',
  hypernym = 'hypernym',
  hyponym = 'hyponym',
  partMeronym = 'partMeronym',
  memberMeronym = 'memberMeronym',
  substanceMeronym = 'substanceMeronym',
  partHolonym = 'partHolonym',
  memberHolonym = 'memberHolonym',
  substanceHolonym = 'substanceHolonym',
  troponym = 'troponym',
  causeOf = 'causeOf',
  entails = 'entails',
  seeAlso = 'seeAlso',
}

export enum CefrLevel {
  a1 = 'a1',
  a2 = 'a2',
  b1 = 'b1',
  b2 = 'b2',
  c1 = 'c1',
  c2 = 'c2',
}

export enum LearningStatus {
  new = 'new',
  learning = 'learning',
  mastered = 'mastered',
}
