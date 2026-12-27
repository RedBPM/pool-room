# Pool room

A 3D English pool room that runs in the browser. Play 1 v 1, doubles, Killer or practice by International Rules, race the clock in the six red shootout, put the cover on for beer pong, play Split the G at the window, or join the quiz on the TV.

- Friends who type the same password on the start screen end up in the same room. The word never leaves the browser.
- There is no server. Players are introduced through free public Nostr relays (everything sent there is encrypted), then talk directly.
- The code is in the folder named after the version. `physics.js` ball physics, `rules.js` rules, `room.js` the room, `people.js`, `body.js` and `maker.js` characters, `hifi.js` music, `audio.js` sounds, `lights.js` lighting, `net.js` connections, `bots.js` computer opponents, `cues.js` and `cuewin.js` cues, `pong.js` beer pong, `cat.js` the cat, `split.js` Split the G, `tv.js`, `host.js` and `quiz.js` the TV and the quiz, `fx.js` sparks and splashes, `game.js` everything else.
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
- Hand claps and farts: real recordings from Freesound, taken from the FSD50K collection, all CC0 (no credit required). Thanks anyway to anagar, Kreaton, carroll27 and Caitlin_100 for the claps, and to Adam_N, Baturkmez, carlosramon, dleigh, DoubleDeanArt, DSISStudios, efpstudio, fecesmcgee, junkfood2121, KataVlogsYT, KK Slider, klbadn, krwoox, lutello, MacKaffee, maker666, Manicciola, napro_1, oldedgar, penetrermind, Reino93, smokenweewALT, sorce, taliasauce, the_bakerloo_files, Under7dude, Walter_Odington for the rest. Trimmed and levelled; the long ones are extended or joined.
- Pool balls meeting (the two "Real balls" choices): nine hits from "Snooker & pool balls" by Caitlin_100 on Freesound, CC0.
