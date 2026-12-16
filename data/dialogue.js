(function () {
  'use strict';

  window.T = window.T || {};
  T.data = T.data || {};

  T.data.solis = {
    apartment: {
      intro: [
        'You wake at 6:08, two minutes before the chime.',
        'You lie still. The room is warm. Your left hand is warmer.',
        'The chime will confirm you. It always does.'
      ],
      clockBefore: [
        '6:08. Two minutes. The Registry has not confirmed you yet.'
      ],
      clockAfter: [
        '6:10. The chime found you at 4,112 from the Wall.'
      ],
      window: [
        'Solis wakes in small bells. Brass ears. Gilded knuckles. Amber eyes.',
        'It sounds like rain that never falls.'
      ],
      mirror: [
        'Behind your ear, a small warm point.',
        'You have been a bright dot since you were nine.'
      ],
      coffee: [
        'The coffee is never hotter than the hand holding it.',
        'The gold servo in your wrist is a luxury at 4,112 from the Wall.'
      ],
      doorLocked: [
        'The door will not open until the Registry confirms you.'
      ],
      door: [
        'You step out into the bells.'
      ]
    },

    street: {
      warden: [
        'A Warden salutes with a rounded brass gauntlet, blunt as a spoon.',
        '"Mind the wall," he says. It is not a warning. It is a verbal exercise.'
      ],
      sign: [
        'LINE 9  —  SOLIS  —  THE WALL',
        'Wall was your first word. Addresses are measured from it.'
      ],
      tram: [
        'The tram doors part without a sound.',
        'Line 9 runs east.'
      ],
      wardenAgain: [
        'The Warden watches the tram doors. "Mind the wall," he says again.'
      ]
    },

    tram: {
      sights: [
        'White towers pass.',
        'A library with rolling ladders.',
        'Peaches under glass. A school of skylights.',
        'A research hall hums behind frosted walls.'
      ],
      arrival: 'The Registry of Position.'
    }
  };

  T.data.registry = {
    intro: [
      'Every ear and knuckle in Solis is a bright dot.',
      'The east has no dots. It is entered under Stock, in figures the Wardens send on paper.',
      'The figures never reconcile. You initialize each page in blue ink.'
    ],
    stampHint: 'Initial each page.',
    stock: [
      'Stock did not reconcile.',
      'You initialized it anyway.'
    ],
    eclipse: [
      'At 11:04, the moon covered the sun. Totality.',
      'The light went. The chimes stopped.',
      'The tracker dot went out.'
    ]
  };

  T.data.audit = {
    pages: [
      {
        name: 'NORTH QUARTER',
        rows: [
          ['Brass ears', '4,102'],
          ['Gilded knuckles', '2,088'],
          ['Amber eyes', '1,914']
        ],
        total: '8,104'
      },
      {
        name: 'TERRACE ROW',
        rows: [
          ['Brass ears', '3,771'],
          ['Gilded knuckles', '1,452'],
          ['Amber eyes', '988']
        ],
        total: '6,211'
      },
      {
        name: 'LINE 4',
        rows: [
          ['Brass ears', '2,906'],
          ['Gilded knuckles', '1,114'],
          ['Amber eyes', '704']
        ],
        total: '4,724'
      },
      {
        name: 'PEACH MARKET',
        rows: [
          ['Brass ears', '1,338'],
          ['Gilded knuckles', '640'],
          ['Amber eyes', '391']
        ],
        total: '2,369'
      },
      {
        name: 'SKYLIGHT SCHOOL',
        rows: [
          ['Brass ears', '812'],
          ['Gilded knuckles', '207'],
          ['Amber eyes', '180']
        ],
        total: '1,199'
      },
      {
        name: 'RESEARCH HALL',
        rows: [
          ['Brass ears', '1,006'],
          ['Gilded knuckles', '877'],
          ['Amber eyes', '922']
        ],
        total: '2,805'
      },
      {
        name: 'STOCK',
        rows: [
          ['Received on paper', '3,112'],
          ['Returned on paper', '3,147']
        ],
        total: 'UNRECONCILED',
        mismatch: true
      }
    ]
  };

  T.data.eclipse = {
    intro: [
      'The Registry releases everyone to the terraces.',
      'The moon sits in the sun. Behind smoked glass, faces tilt up.',
      'No one moves. As if the Registry could still see them.'
    ],
    couldNot: 'It could not.',
    chant: 'Under the silence, faint from the east, children are chanting.',
    unknown: 'For the first time in forty-one years, nobody knows where you are.',
    tram: [
      'Line 9 waits at the edge of the terrace. Its doors are open.',
      'You could walk.'
    ],
    walk: 'You walk east.'
  };

  T.data.border = {
    sign: [
      'SOLIS. The letters are round as pebbles.',
      'SILOS. The same five letters, turned around and cut like knives.'
    ],
    crossing: [
      'You step over the stone. Nothing happens.',
      'No gate. No fence. No gas.'
    ],
    westLook: [
      'Its back is all Solis is given.'
    ],
    lookBack: [
      'You look back.',
      'From the front it is a face. Long, smooth. A slit for a mouth.',
      'Two black lenses, polished clean. You see yourself in them, small, in a coat.',
      'Blades as long as children, folded across its chest.',
      'It does not move. It does not hum. It was built to be looked at.'
    ],
    entering: 'Silos lies on the same ground, yet looks lower, drowned in shadow.'
  };

  T.data.silos = {
    arrival: [
      'Silos lies on the same ground, yet looks lower, drowned in shadow.',
      'The air is the yellow of old teeth. It tastes of pennies and struck matches.'
    ],
    library: [
      'The library stands where the library stood.',
      'Three books on its shelves. One holds the door open.'
    ],
    market: [
      'The market stands where the market stood. Small gray things on rusted scales.',
      'You do not look at what is weighed.'
    ],
    cart: [
      '"Excuse me, sir."',
      'The man looks behind him for whoever is meant.',
      'Then he pushes the cart around you.'
    ],
    clinic: [
      'Men sit on the clinic steps with gray tablets under their tongues.',
      'Their eyes are like wet stones.'
    ],
    research: [
      'Where the research hall should stand there is a block with no windows and no name.',
      'Only a drain.'
    ],
    school: [
      'The school has no windows.',
      'Inside, children chant: Down, low, quiet, down, low, quiet.'
    ],
    girl: [
      'A girl of nine stands in the doorway. An empty sleeve is pinned at her shoulder.',
      'She leans on a length of pipe.'
    ],
    chant: 'Down, low, quiet, down, low, quiet.',
    wardens: 'The Wardens come as the children are let out to be counted.'
  };

  T.data.count = {
    intro: 'The Wardens come as the children are let out to be counted.',
    tap: 'They line the children against the school. The sergeant walks the row.',
    short: '"Tally\'s short," he says through the filter.',
    raise: 'Then he raises the blade toward the smallest, as a clerk lifts a stamp.',
    choiceSpeak: 'SPEAK',
    choiceRush: 'RUSH HIM',
    speak: [
      '"There\'s a discrepancy in the count. If I could see the ledger, I\'m certain we can reconcile it."',
      'The sergeant looks at your coat, your blue-inked finger. He laughs.',
      'Not cruelly. The laugh of a man handed a very small dog and told it can talk.',
      'You keep your voice level. Something under it does not.'
    ],
    speakBreak: 'The laugh goes on. You wait for it to end. It does not.',
    speakBreak2: 'Your hands move before your voice does.',
    chaos: [
      'The mask cracks.',
      'One. One. One.',
      'The blade is not loud.'
    ],
    final: 'Loudness is a kind of permission.'
  };

  T.data.ending = {
    dawn: [
      'The sun came back.',
      'In Solis, the chimes came back with it, one by one.'
    ],
    dawnAlone: 'Everyone was confirmed. John was not.',
    bulletin: [
      'EVENING BULLETIN',
      'Auditor J. Smith, 41, lost to a fall from Line 9.',
      'A tragedy of haste.'
    ],
    log: [
      'The Registry\'s log shows Auditor John Smith at his desk for the whole of the eclipse.',
      'It is the only log that day without a gap.'
    ],
    girl: 'When the Wardens had gone, the girl with the empty sleeve walked to the Wall.',
    knock: [
      'She knocks on the Sentinel\'s chest with her pipe.',
      'It rings like an empty barrel.'
    ],
    cross: [
      'She steps over the stone. Nothing happens.',
      'No chime sounds for her.'
    ],
    after: [
      'She stands among the clean benches, looking at its back.',
      'On a passing tram, a child waves at it.'
    ]
  };
})();
