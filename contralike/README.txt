VERDANT BREACH - playable test

To play: double-click play.html. It opens in your browser and needs no internet
connection. It is one file, so you can send play.html on its own.

Controls: A/D move, mouse aims, left click shoots, Space jumps, S lies down,
S + Space drops through a platform, Shift or right click dodges,
Pick a stage and a difficulty under the character cards.
Q swaps weapons, E fuses them, P pauses, M mutes.

The source is in the "source" folder. The easiest files to change are:
  roster.js   the three characters and their speed, jump and aim
  stage.js    stage 1, the Skyway: platforms, enemies, pickups and bosses
  foundry.js  stage 2, the Foundry: the same, plus burners and molten metal
  express.js  stage 3, the Express: the same, plus low beams and tunnels
  canopy.js   stage 4, the Canopy: the same, plus mushrooms and thorn walls
  undercity.js stage 5, the Undercity: the same, plus lamps and live cables
  root.js     stage 6, the Root: the same, plus gravity fields and thorns
  game.js     weapons, enemy behaviour and rules
play.html is built from these files, so changing them does not change play.html
until it is rebuilt.
