# Pool room

A 3D English pool room that runs in the browser. Play 1 v 1, doubles, Killer or practice by International Rules, race the clock in the six red shootout, put the cover on for beer pong, play Split the G at the window, or join the quiz or play Snake on the TV.

- Friends who type the same password on the start screen end up in the same room. The word never leaves the browser.
- There is no server. Players are introduced through free public Nostr relays (everything sent there is encrypted), then talk directly.
- The code is in the folder named after the version. `physics.js` ball physics, `rules.js` rules, `room.js` the room, `people.js` (how the characters stand, walk, sit and play), `wardrobe.js` (everything they can wear or be; never rename an entry, only add) and `maker.js` (the step-by-step creator), with their shapes and pictures in `folk/`, `voice.js` voice chat (straight between browsers, never recorded), `air.js` the same voices in small scrambled packets for people who can't connect straight to each other, `voiceproc.js` takes typing and other noises out of your microphone with RNNoise (`voice/`, licence inside), `hifi.js` music, `audio.js` sounds, `lights.js` lighting, `net.js` connections, `bots.js` computer opponents, `cues.js` and `cuewin.js` cues, `pong.js` beer pong, `splat.js` Splat (one shoots, the rest run about on the table), `cat.js` the cat, `split.js` Split the G, `tv.js`, `host.js`, `quiz.js` and `snake.js` the TV, the quiz and Snake, `fx.js` sparks and splashes, `game.js` everything else.
- `cardgame.js` (zones, turns, mana and combat), `carddecks.js` (reading deck lists), `cardtable.js` (the screen and keeping players in step) and `cardmat.js` (the playmats in the room): the Card Table. A player's hand and library stay on their own device.
- `fvz.js` (rules, levels and the boss), `fvgame.js` (playing it on the TV and showing the others) and `fvzview.js` (all the drawing): Fruits v Zombies. Everything in it was made for this game.
- `yt.js`: YouTube on the TV. It uses YouTube's own player, laid over the screen, with nothing drawn on top of it. Only the links, the titles and the place in the video are shared between players.
- `bricks.js` (rules, walls and showing the others) and `bricksview.js` (the drawing): Block Breaker. Everything in it was made for this game.
- `ceil.js`: drawing on the sloped ceiling. Everybody's lines are kept in the room until somebody rubs them out.
- `sunk.js` (rules, the computer, the table) and `sunkplay.js` (taking turns, telling the room): Sunk!. `sfx.js`: sounds for the newer games.
- `race.js` (cars, tracks and driving) and `raceplay.js` (the race, pick-ups and playing together): Tiny Racers.
- `tvgames.js` looks after the bigger TV games, `stage.js` shows 3D ones on the screen, and `kit3.js` is their shared toy box. `foggy.js`, `foggysim.js` and `foggylevels.js`: Foggy's Nine Lives, made for this game.
- `tape.js`: watching somebody else play. The player's game sends a short recording in bundles, and everybody else's plays it back smoothly a moment later.
- `golf.js`, `golfsim.js` and `golfholes.js`: Crazy Pool Golf, 27 holes made for this game.
- `controls.js`: the menu Escape opens in a game, and how to play each one.
- `wars.js` and `warsim.js`: Bar Wars, a turn-based game with rats, made for this game.
- `cinema.js`: the cinema, a tiny one behind the mouse hole under the Games Won board. Its film uses `yt.js` as well, on its own, and only people inside see and hear it. `cin/` holds the room itself, ready-made, with its light traced.
- `crawl.js`, `crawlsim.js`, `crawlcards.js` and `crawlart.js`: Pub Crawl, a card game with 80 cards made for this game.
- `vendor/` holds three.js and nostr-tools (MIT / public domain) and the fonts (Open Font License).

## Credits

- Characters, hair, clothes and skins: MakeHuman community assets, released as CC0 (public domain).
- Two beards are MakeHuman community assets under CC BY: the long wavy beard by Elvaerwyn and the handlebar moustache by culturalibre. Fitted and re-coloured for this game.
- Music, all levelled and re-encoded for the game:
  - [Hurricane](https://ccmixter.org/files/hansatom/54501) by Hans Atom, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
  - [Imagination Blurs the Lines](https://ccmixter.org/files/scomber/69833) by ScOmBer, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
  - [Black Lullaby](https://ccmixter.org/files/Keytronic/48827) by Keytronic, [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/)
  - [Tears of Technology](https://ccmixter.org/files/coruscate/33502) by Coruscate, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
  - [Echoplex](https://archive.org/details/nine_inch_nails_the_slip) by Nine Inch Nails, [CC BY-NC-SA 3.0 US](https://creativecommons.org/licenses/by-nc-sa/3.0/us/)
  - [Making Me Nervous](https://archive.org/details/bs-i-dont-know-what-im-doing-remastered) by Brad Sucks, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
  - [Sick as a Dog](https://archive.org/details/bs-i-dont-know-what-im-doing-remastered) by Brad Sucks, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
  - [Go](https://archive.org/details/JoshWoodwardSelection) by Josh Woodward, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
  - [Let It In](https://archive.org/details/JoshWoodward-Ashes) by Josh Woodward, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
  - [A Girl Like You](https://ccmixter.org/files/admiralbob77/35195) by Admiral Bob, [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/)
  - [Everything](https://ccmixter.org/files/Doghouse/15044) by Doghouse Riley, [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/)
  - [Soul Walking](https://archive.org/details/Soul_Africa-6615) by Juanitos, [CC BY-SA 2.0 FR](https://creativecommons.org/licenses/by-sa/2.0/fr/)
  - [Open Up Your Eyes](https://ccmixter.org/files/scomber/24536) by ScOmBer, [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/)
  - [Welcome in the House of F.U.N.](https://archive.org/details/Welcome_in_the_House_of_FUN-8917) by Juanitos, [CC BY-SA 2.0 FR](https://creativecommons.org/licenses/by-sa/2.0/fr/)
  - [Hey](https://archive.org/details/Welcome_in_the_House_of_FUN-8917) by Juanitos, [CC BY-SA 2.0 FR](https://creativecommons.org/licenses/by-sa/2.0/fr/)
  - [What the Hell?](https://ccmixter.org/files/texasradiofish/56758) by texasradiofish, [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/)
  - [World Below the Brine](https://ccmixter.org/files/mana_junkie/64408) by Mana Junkie, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
  - Newer Wave, Eighties Action, Voltaic, Who Likes to Party, Miami Nights - Extended Theme and Neon Laser Horizon by Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
  - Some of these licences do not allow commercial use, and nor does this game.
- Quiz questions (`quiz-questions.json`): most are from the [Open Trivia Database](https://opentdb.com), chosen, tidied and put into British spelling, and the rest were written for this game. The file is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Hand claps: real recordings from Freesound, taken from the FSD50K collection, all CC0 (no credit required). Thanks anyway to anagar, Kreaton, carroll27 and Caitlin_100. Trimmed and levelled.
- The tunes for the TV games (`music/fvz*.m4a`, `music/fog*.m4a`, `music/golf*.m4a`, `music/war*.m4a` and `music/crawl*.m4a`) were written for this game and played with [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS) by S. Christian Collins, using [SpessaSynth](https://github.com/spessasus/spessasynth_core).
- The Card Table is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC. No cards or pictures are kept here: each player's browser gets them from [Scryfall](https://scryfall.com), and official deck lists from [MTGJSON](https://mtgjson.com). Neither has endorsed this game.
- `farts/`: private recordings, not free to use. They are encrypted, and only play in the room they belong to.
- Pool balls meeting (the two "Real balls" choices): nine hits from "Snooker & pool balls" by Caitlin_100 on Freesound, CC0.
- The Tab (`tab*.js`): written for this game, sounds and tunes included. `tab.js` the game and who works out what, `tabgen.js` the shuffled levels, `tabstuff.js` what everything is worth and weighs, `tabphys.js` lifting, `tabart.js` and `tabart2.js` how it looks, `tabfoe.js` the monsters, `tabplus.js` weapons, light and the others, `tabhud.js` the lobby and controls, `tabsnd.js` the sound. The weight of things is worked out by [Rapier](https://rapier.rs) 0.14 by Dimforge (`vendor/rapier`), Apache License 2.0.
- The Chandlers (`chandlers/`, on its own page while it is being made): written for this game. The movements are from the Universal Animation Library 1 and 2 by [Quaternius](https://quaternius.com), CC0. The city, the characters, the cloak and the sounds are all made by the code.
