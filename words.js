// Curated practice vocabulary, not a formal grade-level assessment.
// Readers can move freely between levels to find a comfortable challenge.
export const WORD_SETS = {
  K: {
    label: 'Kindergarten',
    words: `cat sun map dog red big
      hat fun tap log bed pig
      bat run cap hop hen sit
      mat cup nap top pen lip
      rat bug jam fox ten zip
      the and can see you we
      me go to is in it
      up on at my no yes
      get wet pet net leg fin
      fan van pan pot hot bus`.split(/\s+/),
  },
  1: {
    label: 'Grade 1',
    words: `cake tree frog ship blue play
      bike rain jump star book fish
      home bird milk snow hand sing
      kite boat moon feet duck park
      make green shop flag smile swing
      like came down look said have
      this that with what when here
      help little happy funny rabbit puppy
      apple water under after sunny morning
      night light beach shell cloud train`.split(/\s+/),
  },
  2: {
    label: 'Grade 2',
    words: `garden brave rainbow wonder gentle story
      forest clever blanket whisper basket sparkle
      kitten window yellow picnic rocket winter
      planet summer family silver dragon flower
      ladder turtle pocket puzzle feather follow
      because before around people together every
      animal began carry could found great
      hungry inside laugh minute never outside
      pretty really school small thank would
      friend birthday children early enough tomorrow`.split(/\s+/),
  },
  3: {
    label: 'Grade 3',
    words: `adventure curious discover journey imagine kindness
      creature mystery courage explore cheerful treasure
      opposite favorite mountain beautiful important remember
      butterfly celebrate different enormous suddenly together
      dangerous question exercise describe example probably
      attention balance capture careful certain complete
      consider continue create decide develop distance
      excited explain famous finally fortunate generous
      history interest island language natural ordinary
      possible protect realize special surprise weather`.split(/\s+/),
  },
  4: {
    label: 'Grade 4',
    words: `accurate achieve ancient approach attempt benefit
      brilliant compare complex conclude confident conflict
      convince curious debate detail device develop
      discover eager effect effort elegant evidence
      flexible frequent generous gradual identify include
      independent influence observe opinion organize patient
      persuade predict prevent purpose recognize reflect
      region reliable require resource respond responsible
      sensible separate solution specific support tradition
      unusual valuable variety volunteer wisdom fortunate`.split(/\s+/),
  },
  5: {
    label: 'Grade 5',
    words: `accomplish adapt ambition analyze appreciate assemble
      atmosphere available calculate challenge character collaborate
      communicate community concentrate consequence construct contribute
      demonstrate determine encourage environment essential estimate
      evaluate expand experiment explanation extraordinary flexible
      friction generate genuine illustrate impact investigate
      logical maintain method necessary obstacle opportunity
      participate perspective preserve priority process propose
      reasonable recommend research strategy sufficient summarize
      technique transform unique variation visible reluctant`.split(/\s+/),
  },
  6: {
    label: 'Grade 6',
    words: `abstract acknowledge adequate adjacent advocate alternative
      apparent appropriate approximate assess assume capacity
      category circumstance coherent complement component comprise
      concept consistent context contrast criteria crucial
      deduce definite derive dimension diverse dominant
      efficient emphasize establish evident exclude expand
      facilitate fundamental hypothesis imply incentive indicate
      interpret justify modify objective perceive potential
      precise relevant significant structure substantial valid
      variable verify perspective sequence consequence summarize`.split(/\s+/),
  },
  7: {
    label: 'Grade 7',
    words: `ambiguous anticipate articulate authentic bias coincide
      compelling comprehensive contradict controversy conventional correlate
      credible cumulative deliberate diminish discriminate distinguish
      elaborate empirical enhance equivalent ethical explicit
      fluctuate formulate hierarchy ideology implicit inevitable
      infer inhibit innovate integrate interact intrinsic
      manipulate mediate mutual nuance phenomenon plausible
      precede predominant preliminary principle proportion rational
      reinforce resolve retain revise rigid simultaneous
      subordinate subsequent synthesize thesis transition undermine`.split(/\s+/),
  },
  8: {
    label: 'Grade 8',
    words: `abundant aesthetic analogy anomaly assertion attribute
      autonomy benevolent catalyst chronological cohesion concession
      concise consensus constraint contemporary credibility cultivate
      deceptive definitive discrepancy disposition dynamic eloquent
      encompass endeavor equilibrium exacerbate exemplify feasible
      impartial implication incongruous indispensable integral integrity
      intuitive irony meticulous mitigate negligible paradigm
      paradox peripheral pragmatic precedent profound reconcile
      resilient scrutiny speculate spontaneous subjective substantiate
      subtle tangible tentative transparent undermine versatile`.split(/\s+/),
  },
  9: {
    label: 'Grade 9',
    words: `aberration alleviate allusion ambivalent analogous antipathy
      apprehensive arbitrary assiduous austere candid catharsis
      conjecture connotation corroborate deference delineate derivative
      diligent discern dissonance dogmatic eclectic elucidate
      emulate enigmatic ephemeral equivocal fastidious fortuitous
      hyperbole immutable inconspicuous indifference juxtapose lucid
      magnanimous malleable mundane nostalgia obdurate ostentatious
      pervasive poignant pretentious propensity prudent rhetoric
      skeptical steadfast stoic superfluous tenacious trivial
      ubiquitous unequivocal vindicate whimsical zealous venerate`.split(/\s+/),
  },
  10: {
    label: 'Grade 10',
    words: `acquiesce acrimony adroit alacrity ameliorate anachronism
      antithesis apathy appease audacious belligerent capricious
      circumspect cogent complacent conciliatory conjectural contentious
      decorum deleterious demagogue denigrate didactic disparate
      edifice effusive elegiac enervate engender erudite
      exacerbate exonerate fallacious gregarious harangue iconoclast
      impetuous intransigent inveterate laconic lethargy meticulous
      nefarious obfuscate onerous opulent pacify pedantic
      perfunctory placate polemic prodigious quixotic recalcitrant
      sagacious surreptitious taciturn verbose vitriolic wistful`.split(/\s+/),
  },
  11: {
    label: 'Grade 11',
    words: `abnegation acerbic admonish anathema apocryphal approbation
      ascetic assuage axiomatic bombastic circumscribe commensurate
      confluence conundrum desultory dichotomy diffident disingenuous
      ebullient egregious enigma epiphany esoteric euphemism
      existential expedient extrapolate fallibility formidable hegemony
      idiosyncrasy implacable incisive ineffable inexorable inscrutable
      invective judicious laudable liminal loquacious misanthrope
      obsequious omniscient panacea perspicacious philanthropy prosaic
      punctilious quotidian recondite reticent sanguine solipsism
      spurious subversive transient veracity vicarious vociferous`.split(/\s+/),
  },
  12: {
    label: 'Grade 12',
    words: `abstruse acumen anachronistic antediluvian apotheosis archetypal
      bellicose beneficence circumlocution cogitate conflagration consilience
      contrapuntal deleterious dialectical disquisition epistemology equivocation
      excoriation exigency explication grandiloquent hermeneutic heterodox
      iconoclastic impecunious indefatigable insouciance intertextuality inure
      legerdemain magniloquent mellifluous metonymy obstreperous ontology
      opprobrium palimpsest parsimonious perspicacity phenomenon platitude
      persiflage profligate promulgate propinquity rapprochement recapitulate
      salubrious sanctimonious serendipity sesquipedalian simulacrum synecdoche
      teleological tendentious trenchant vicissitude vituperative zeitgeist`.split(/\s+/),
  },
};

export const BOARD_SIZE = 30;

export function makeBoard(grade, random = Math.random) {
  const pool = [...(WORD_SETS[grade] ?? WORD_SETS.K).words];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, BOARD_SIZE);
}

export function isValidBoard(grade, board) {
  return Array.isArray(board) && board.length === BOARD_SIZE &&
    new Set(board).size === BOARD_SIZE && board.every(word => WORD_SETS[grade]?.words.includes(word));
}
