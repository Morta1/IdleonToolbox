import { Link, Typography } from '@mui/material';
import React from 'react';
import { replayWhatsNew } from '@utility/whatsNew';

/* eslint-disable react/jsx-key */
export const patchNotes = [
  {
    'ver': '4.0.43',
    'gameVer': '2.3.564',
    'date': '02/01/2027',
    'features': [
      'Grimoire, Compass and Tesseract: the stats of each form now open a breakdown',
      'Leaderboards: the card of a player you search for now has a link to open their profile'
    ],
    'fixes': [
      'Breakdowns: a base that gets multiplied now shows its share of the total, so small multipliers like Advice Fish in Max Stamina no longer look too big'
    ]
  },
  {
    'ver': '4.0.42',
    'gameVer': '2.3.564',
    'date': '01/01/2027',
    'features': [
      'Spelunking: added a Grand Discovery Chance breakdown to the Lore bosses tab, and corrected the note about which character it uses',
      'Royal Armory: Resources can hide spent nodes, shows how much is left on each node, and marks nodes that will not empty before the daily reset',
      'The Well: added a breakdown for Bucket Fill Rate, with the share of each source',
      'Spelunking: new Characters tab with the stamina, Grand Discovery chance and EXP multi of each character, with breakdowns',
      'Dashboard: added an alert for when the weekly 20x dungeon happy hour run is not done yet'
    ],
    'fixes': [
      'Royal Guardian: resource emptying times on the Resources tab, dashboard alerts and timer now count the time banked since you last opened the kingdom map, and alerts no longer list extra resources as your save gets older',
      'Obols: their class EXP, movement speed and gathering skill power now count in your totals, and trapping and worship obols show the right power',
      'Drop rate: now counts the Drop Chance rolls on gear and obols',
      'Class EXP: now counts the Class EXP Multi card',
      'Damage: luck-based classes now get their stat bubbles',
      'Skill efficiency and food: the Chaotic Troll and Crabcake cards now count, and Well Dressed no longer boosts base stats',
      'Breakdowns now name the MSA Totalizer as the source of its bonuses, with a link to Worship',
      'Damage now counts the MSA Totalizer bonus without needing the MSA Skill EXP superbit'
    ]
  },
  {
    'ver': '4.0.41',
    'gameVer': '2.3.564',
    'date': '31/12/2026',
    'features': [
      'Dashboard: alert for when you can afford a Coral Reef upgrade, with a toggle for each coral'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.40',
    'gameVer': '2.3.564',
    'date': '30/12/2026',
    'features': [
      'Dashboard: alert for when you can afford a Lamp wish, with a toggle for each wish (only Opals is on by default)'
    ],
    'fixes': [
      'Spelunking: Amber on the Rocks now shows its real Amber drop chance',
      'Meals: sorting by time now compares every meal at all your kitchens, and meals being cooked also show the ladles at their current kitchens'
    ]
  },
  {
    'ver': '4.0.39',
    'gameVer': '2.3.564',
    'date': '29/12/2026',
    'features': [
      'Leaderboards: added a Total Monument Hours board under Caverns'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.38',
    'gameVer': '2.3.564',
    'date': '28/12/2026',
    'features': [],
    'fixes': [
      'Characters: Breeding, Sailing, Gaming, Farming and Summoning EXP multi now use the character you are viewing, not the last one played'
    ]
  },
  {
    'ver': '4.0.37',
    'gameVer': '2.3.564',
    'date': '25/12/2026',
    'features': [
      'Character stat breakdowns no longer list talents from classes the character cannot have',
      'Royal Armory: Kingdom Sovereignty now lists which unit each level recruits, by world',
      'Compass: Medallions can be filtered by the Tempest bow or ring they drop'
    ],
    'fixes': [
      'Spelunking: the Power and Efficiency breakdowns list each Chapter bonus on its own line'
    ]
  },
  {
    'ver': '4.0.36',
    'gameVer': '2.3.564',
    'date': '24/12/2026',
    'features': [
      'General: statue details now show which marble the next Statue Flair takes, how many it needs and how many you own'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.35',
    'gameVer': '2.3.564',
    'date': '23/12/2026',
    'features': [],
    'fixes': [
      'A failed save load no longer signs you out'
    ]
  },
  {
    'ver': '4.0.34',
    'gameVer': '2.3.564',
    'date': '20/12/2026',
    'features': [
      'Dashboard: new Bubba timer for when the Frozen Dice price resets (off by default, turn it on in Configure alerts)',
      'Leaderboards: new World 2 boards for the furthest bubble unlocked in one cauldron and total bubbles unlocked',
      'Dashboard: alert for when event plays can be bought with gems (off by default)',
      'Active Stuff Calculator: set a target multiplier for the Arcane Cultist map bonuses and see the time left to reach it',
      'Goals: Resource Fund upgrades can be tracked as goals, by tab, ore or bonus, with the total ores still needed',
      'New leaderboard: Ballot Multi (World 2)'
    ],
    'fixes': [
      'Ore Munchers: Sizzling Sparkie Skewers now shows the real EXP per AFK hour, and Toasted Lunarite Dumplings shows the right cost reduction',
      'Dashboard: the timers "By world" switch is now "By group", since General, Bosses and Clickers are not worlds',
      'Bribes: Purchased marker now sits under the title on every card'
    ]
  },
  {
    'ver': '4.0.33',
    'gameVer': '2.3.564',
    'date': '19/12/2026',
    'features': [
      'Event Shop: the Giftmas Event rotation',
      'Tournament: new Season Rewards tab with every season\'s reward items and the Major, Division and Raid Champions',
      'Ore Munchers: the new Research Grid bonus and the Event Shop feed cost bonus are counted',
      'Event Shop bonuses for Mining efficiency, Golden Vines and nametags are counted',
      'Arcade: Guppy\'s bigger Omega Ball bonus is counted',
      'Pets: the third Pet Token from the 10 day Daily Gifts streak is counted'
    ],
    'fixes': [
      'Updated to game version 2.3.564: Shim Lantern, Dreamcatcher and Obsidian at tier 7, Magenta palette, State-Wide Propaganda, Gud EXP Stamp, Silver Jellyfish obols, Coral Kid hat, Cavern 15 golem respawn, Friend bonus in monster cash and Kruk daily bubble levels now match the game'
    ]
  },
  {
    'ver': '4.0.32',
    'gameVer': '2.3.562',
    'date': '18/12/2026',
    'features': [
      'Goals: Statue flair goals now show how many of each marble you own and need to reach the target level',
      'Dashboard: the Ore Munchers alert lets you pick upgrades to skip, and each line names its muncher',
      'Ore Munchers: locked upgrades show the AFK time until they unlock',
      'Dashboard: alerts for when the Hoops and Darts minigames are ready to play',
      'Dashboard: new alert when Compounding Outposting is not on Research EXP or Minehead while you still have to register for the Pet Tournament'
    ],
    'fixes': [
      'Farming: a plot growing the last crop of its seed shows 0% crop evo, it used to show 100%',
      'Royal Armory: maxed upgrades show their shelf number again',
      'Meals: next level times and ladles now count only the kitchens cooking that meal'
    ]
  },
  {
    'ver': '4.0.31',
    'gameVer': '2.3.562',
    'date': '17/12/2026',
    'features': [
      'Stamps: a Table view shows how many times you can raise each stamp\'s max level and the reduction the next raise needs, and you can pin stamps to keep them at the top',
      'Dashboard: new alert for ribbons on your shelf that can be combined, off by default in the Cooking alerts',
      'Dashboard: the talents below max level alert can wait until a tab has a set number of points to spend',
      'Sushi Station: Bucks per hour now has a breakdown of every bonus behind it',
      'Dashboard: new alert for liquids that can pay for a set number of Cap or Rate levels, off by default in the Alchemy alerts',
      'The Fountain: Coin Fill shows its fill speed with a breakdown',
      'Royal Armory: collection rate and marble chance now show the bonuses behind them',
      'Dashboard: the Familiar upgrade alert now shows only when you have the essence for the next level',
      'Refinery: the Max safe rank breakdown now lists the next ranks and what each one needs from the salt above or your printer',
      'Goals: Death Note rank goals can target the kills each monster needs for its Celestial Skull',
      'Bubbles: the table can be sorted by name, level, target and efficiency',
      'Farming: the Crop tab shows the evo chance for the next crop of each seed',
      'Dashboard: alert when the daily All Quick bonus at the MSA is not used yet'
    ],
    'fixes': [
      'Stamps: the list of next max levels no longer overstates coin costs or stops at three',
      'World 5 Gaming: the King Rat crown chance breakdown shows each bonus share of the total',
      'Dashboard and Refinery: the page no longer freezes when the 3D Printer output is very high',
      'Dashboard: the better tool alert skips tools that cannot be crafted yet, like the Brimstone ones, and says when a recipe or anvil tab is needed first',
      'Dashboard: the idle militia alert no longer counts maps your Royal Guardian has not unlocked yet',
      'Dashboard: the Food rules alert shows an icon for every food that should not be equipped, not just the first one',
      'Weekly Bosses: the Battle solver finds 5 skull routes it used to miss',
      'World 3 Buildings: Build speed opens its full breakdown, and each source now shows its share of the total',
      'The Fountain: Active fill now shows on the Marble and Rubber Ducky bars too',
      'Leaderboards: Total Green Stacks now matches the greenstack count on the Slab page',
      'Dashboard: Poppy alerts and timers now count a free reset point respec by default, and say when you need one. Alerts also no longer go missing when all your fish are still banked'
    ]
  },
  {
    'ver': '4.0.30',
    'gameVer': '2.3.562',
    'date': '16/12/2026',
    'features': [
      'Mining Expansion: new Ore Munchers, Resource Fund and Daily Gifts pages, and Celestial Skulls on the Death Note page',
      'Dashboard: alerts for unclaimed and unopened daily gifts, affordable muncher and fund upgrades, and a Celestial Skull ready to claim',
      'Characters: crit damage stops at 5x and the rest goes into damage, as in the game since this update',
      'Leaderboards: new boards for Ore Muncher ranks, Ore Muncher upgrades and Celestial Skulls',
      'Wiki: muncher upgrades, fund upgrades and plushies'
    ],
    'fixes': [
      'Mining EXP uses the Mining vote bonus instead of the Cooking one',
      'Arcade Shop, golden food and construction EXP match what the game really gives for an upgraded Spirit Reindeer, two golden foods with the same bonus, and Sawsaw Salala on logged-out characters'
    ]
  },
  {
    'ver': '4.0.29',
    'gameVer': '2.3.561',
    'date': '11/12/2026',
    'features': [
      'Settings: back up all your site settings to one file and restore them on another device or browser, choosing which groups to restore',
      'Glimbo: each trade shows how many trades your items can pay for and the max LV they add',
      'Weekly Bosses: the Battle solver can play any coming week, using your characters as they are today, and each turn on the Weeks tab shows its strength'
    ],
    'fixes': [
      'Arcade Shop: upgrades at Lv 100 show the Cosmic balls cost to Super again'
    ]
  },
  {
    'ver': '4.0.28',
    'gameVer': '2.3.561',
    'date': '09/12/2026',
    'features': [
      'Bubbles and Stamps: Prisma only and Exalted only filters'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.27',
    'gameVer': '2.3.561',
    'date': '08/12/2026',
    'features': [],
    'fixes': [
      'Dashboard: countdowns no longer fall behind after the tab sits in the background (the free companion timer could show time left while its alert said ready)',
      'Royal Guardian: Resources that will not empty in time (renamed from Resources that miss the reset) now also lists resources that need several outposts to retrain together, and ones that cannot empty in time even with every unit retrained, with a Savage Stronghold hint. When it follows your Spare Workers hours, it now says so',
      'Notes no longer flicker between two spots when opened near the top of the screen'
    ]
  },
  {
    'ver': '4.0.26',
    'gameVer': '2.3.561',
    'date': '07/12/2026',
    'features': [],
    'fixes': [
      'Royal Guardian alerts no longer ask you to move a connection to a resource your other outposts will empty before the daily reset anyway'
    ]
  },
  {
    'ver': '4.0.25',
    'gameVer': '2.3.561',
    'date': '06/12/2026',
    'features': [
      'Construction: Build rate, Player XP rate, Flaggy rate and Player XP bonus open a breakdown with every character and where their rate comes from',
      'Sailing: new Optimizer tab suggests island and captain changes, in order, for boat levels, artifacts, captain EXP, clouds or one treasure. Boat cards now say when more speed gives nothing at the current island.',
      'Menagerie: Boosts and Unlocks show how long until each one is affordable',
      'Dashboard: new Food rules alert, pick characters and the foods they should have, and get alerted when one has something else equipped'
    ],
    'fixes': [
      'Active Stuff Calculator: the Territory clear details and goal text no longer overlap or get cut off with Before and now on',
      'Slab: Original Gamer, Anvil Tab 7, Steam Cap and the Easter and Summer event boxes are no longer marked as unobtainable',
      'Sailing: the Optimizer keeps your goal and settings when your data updates, and now puts captains from the shelf on boats that have none'
    ]
  },
  {
    'ver': '4.0.24',
    'gameVer': '2.3.561',
    'date': '04/12/2026',
    'features': [],
    'fixes': [
      'Alchemy: liquid per hour now counts each brewing character at the in-game liquid rate instead of their full brew speed',
      'General: Giant mob chance now shows every Giant killed this week, and its breakdown shows how many made spawns rarer'
    ]
  },
  {
    'ver': '4.0.23',
    'gameVer': '2.3.561',
    'date': '03/12/2026',
    'features': [
      'Bubba: the Megaflesh card shows its cost with Rizz emulsified, and the Megaflesh Restart timer can count it. The Poppy respec cost gets its own section'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.22',
    'gameVer': '2.3.561',
    'date': '02/12/2026',
    'features': [
      'Poppy: Greatest Catch and Fisheroo Reset show their cost after a respec that puts every reset point into All upgrades cheaper and Other reset bonuses, and the dashboard alert and timers can count it',
      'Exotic Market: each upgrade shows your crops and the levels a purchase gives now, with a breakdown, also on the Exotic Rotation tab'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.21',
    'gameVer': '2.3.561',
    'date': '01/12/2026',
    'features': [
      'Active Stuff Calculator: redesigned around runs. Rates now count from your last cloud save, gains include the storage chest and kills on every map, each item can have its own goal, and past runs are kept so you can compare against your best',
      'Traps: each character shows the total EXP of its traps'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.20',
    'gameVer': '2.3.561',
    'date': '30/11/2026',
    'features': [
      'Dashboard: the unspent Land Rank points alert now has a minimum points setting',
      'Weekly Bosses: each shop item shows when it is next back in the shop',
      'Dashboard: alert when your particles can upgrade an Atom Collider atom, with a pick of which atoms to watch'
    ],
    'fixes': [
      'Equinox: finished challenges now show on the dashboard without opening the Equinox in game first'
    ]
  },
  {
    'ver': '4.0.19',
    'gameVer': '2.3.561',
    'date': '28/11/2026',
    'features': [
      'Dashboard: shipments, Hole studies and dungeon traits now show one alert each with a count, instead of one icon per item',
      'Sneaking: each ninja card shows its Jade coins per action, with a breakdown',
      'Stamps: Page settings can price max level materials as if the Meritocracy stamp or sigil bonus were active'
    ],
    'fixes': [
      'Farming Rank Optimizer: clearer message when Product Doubler already puts every plot at the crop value cap, and Double Petal now counts toward crop value',
      'Printer: an info icon explains that slot values include the multi, while the game shows them without it',
      'Laboratory: Purple Tube now uses the same player as the game, so players linked through it and their bonuses show correctly',
      'Refinery: souls and bars show "-" for printing per hour, like critters, since they cannot be printed',
      'Fixed talents picked as super talents on your other talent preset not counting toward account-wide bonuses (e.g. Spelunking upgrade costs, lab connection range)'
    ]
  },
  {
    'ver': '4.0.18',
    'gameVer': '2.3.561',
    'date': '27/11/2026',
    'features': [
      'Research: the Grid tab shows how many grid points you have left to spend, and a new dashboard alert tells you when some are unspent',
      'Statistics: filter every chart by total level and by class, with a page for each class, icons on every row, and new charts for linked gods, super talents, 3D printer samples, meditation styles, meals cooking and black stars',
      'Dashboard: two new character alerts: your Maestro isn\'t the highest in a Right Hand of Action skill, and a character isn\'t linked to a god',
      'Slab: a new "Owned, not in Slab" view lists the missing items you already have, and where each one is',
      'Dashboard: new alerts for a built shrine no character is levelling, and unspent Land Rank points',
      'Dashboard: new alert when a statue stack is big enough for the Statue Man to make it Onyx or Zenith',
      'Dashboard: new alert for Summoning upgrade doublers you haven\'t placed yet'
    ],
    'fixes': [
      'Research: the Optimizer suggested moving lenses onto observations your Research level can\'t study yet'
    ]
  },
  {
    'ver': '4.0.17',
    'gameVer': '2.3.561',
    'date': '26/11/2026',
    'features': [
      'Breakdowns: new Fixed order sort that stays the same for every account, so two accounts are easier to compare',
      'Royal Armory: upgrades show their own in-game icons on the cards, in the optimizer and in goals',
      'Orblet Market: upgrades show their cost to max, and Glorification shows the outposts left and the average cost to glorify them',
      'Breakdowns: bonus lines now link to the page and tab where that bonus comes from',
      'Research: new Optimizer tab that finds where to put your grid shapes and observation lenses for Research EXP or Insight EXP, with each move to make in the game, step by step',
      'Research: each of the 10 grid shapes now has its own colour on the Grid tab',
      'Research: the Observations tab tells you when moving your lenses would give more Research EXP'
    ],
    'fixes': [
      'Farming: the crop evo breakdown of a locked plot now shows its total and each bonus share',
      'Research: the Optimizer suggested moving lenses onto observations you haven\'t discovered yet'
    ]
  },
  {
    'ver': '4.0.16',
    'gameVer': '2.3.561',
    'date': '24/11/2026',
    'features': [
      'Refinery: each salt card shows its power per cycle, with a breakdown',
      'Random Events: the running event now shows at the top of the page, and the dashboard timer shows where it is and how long it has left',
      'Royal Armory: outposts tied on a rank are now sorted by the EXP of that rank',
      'Dashboard: Bravery, Justice and Wisdom alerts use a % of their max linear reward multi instead of a fixed number. Custom numbers were reset',
      'Gallery: the two developer-only items, I Made This Game and Lavas Awesome Nametag, are hidden unless you own them',
      'Bubba: the page now shows your happiness, dice rolls, smoked meats, spare coins, charisma attributes and gifts, with their multipliers'
    ],
    'fixes': [
      'Beanstalk: the next rank of Golden Nomwich and Butter Bar no longer shows a percent sign, and the Butter Bar note shows its real bonus',
      'Refinery: rank up material costs now count the Panda companion, and the next rank cost counts the full power it needs',
      'Refinery: salt cards show short once per material, beside what you own or print',
      'Monuments: Justice and Wisdom no longer say Next fight, and all three countdowns count your reward multi bonuses',
      'Minehead, Jelly Operator and Sushi Station: doubled upgrades now have a border, and the ones you can still double say Can be doubled'
    ]
  },
  {
    'ver': '4.0.15',
    'gameVer': '2.3.561',
    'date': '22/11/2026',
    'features': [
      'Leaderboards: your overview now shows your progress: which boards moved since your last upload, or over the last 7, 30 or 90 days. This replaces "since your last visit" and now follows your account on any device',
      'Leaderboards: the progress panel now charts your global rank over time, one point per day you uploaded. It appears once you have 3 points',
      'Leaderboards: open any board to see your own rank on it over time, and step to the next board with the new arrows in its header'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.14',
    'gameVer': '2.3.561',
    'date': '21/11/2026',
    'features': [
      'Automatic profile upload: turn it on in Settings and your profile re-uploads every 6 hours while you use the site, so your leaderboard ranks stay up to date',
      'Settings: you can now delete your uploaded profile. The Off option for Profile access was removed: pick Public or Anonymous, or delete the profile'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.13',
    'gameVer': '2.3.561',
    'date': '20/11/2026',
    'features': [
      'Royal Guardian Outposts map: shows the game world map with the game outpost markers, and on phones the details sit under the map'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.12',
    'gameVer': '2.3.561',
    'date': '19/11/2026',
    'features': [
      'Dashboard: new Royal Guardian alert when you can afford a ticked Orblet Market upgrade'
    ],
    'fixes': [
      'Vote Ballot and other weekly server bonuses now update after the reset without reloading the page',
      'New or renamed characters now show their names without reloading the page',
      'Dashboard: the refinery materials alert no longer fires for a material the 3D Printer prints faster than the salt uses it',
      'Weekly Bosses: the Battle solver no longer runs out of memory on some weeks'
    ]
  },
  {
    'ver': '4.0.11',
    'gameVer': '2.3.561',
    'date': '18/11/2026',
    'features': [
      'Gaming Palette: Creamy Orange and Light Cyan now show their 100% cap, Magenta says the game does not use it yet, Peachy Pink notes it also raises Flaggy and Construction EXP'
    ],
    'fixes': []
  },
  {
    'ver': '4.0.10',
    'gameVer': '2.3.561',
    'date': '17/11/2026',
    'features': [
      'Spelunking and Farming Land Rank upgrade optimizers: new Game order group lists each upgrade once in the upgrade menu order',
      'Prayers: each card shows how much its bonus and curse grow per level',
      'Dashboard: The Hole alerts include Gambit attempt ready, when the daily Gambit challenge is available',
      'Leaderboards: Since your last visit now shows how much your value on each board changed, under its rank move',
      'Sailing: each boat upgrade shows the level where its value jumps, what the boat reaches there, how many levels are left and what they cost'
    ],
    'fixes': [
      'Acorn Shop: fixed a typo in the Palette Luck upgrade',
      'Dashboard: the refinery materials alert counts 3D Printer output, so printed materials only alert when the printer cannot keep up',
      'Slab: Nomwich and the Valentine chocolates now count as Unrealistic greenstacks',
      'Settings: uploading your profile right after signing in with Google or Apple no longer fails',
      'Gaming Imports: the Elegant Seashell shell rank now matches the rank shown in game'
    ]
  },
  {
    'ver': '4.0.9',
    'gameVer': '2.3.561',
    'date': '15/11/2026',
    'features': [
      'Stamps: the hover note on a max level stamp now shows the character with the best carry capacity',
      'Traps: each critter in In your traps and in every character panel now shows how many shinies it will give on collect, and the Shiny chance breakdown shows what sets the shinies per drop',
      'New breakdowns: crown chance and nugget rolls in Gaming, pearl value and black pearl value in Clam Work, and non consume chance on Characters',
      'Star Signs: a Hide unlocked filter shows only the signs left to unlock',
      'Breeding: shiny pets on the fence show the time to max level, with a sort for it',
      'Spelunking: a Missing only filter on Lore bosses shows only the discoveries you still need',
      'Compass, Grimoire, Tesseract and Royal Armory: the Daily Shopping Spree setting shows how many discounted purchases are left today',
      'Characters: divinity shows EXP per hour instead of a multiplier',
      'Library: a Book level range row shows the min and max book level with their sources',
      'Sneaking: a new Hats tab lists every hat, found or missing, with the floor it drops on',
      'Bubbles: the Prisma bubbles tile counts your prisma bubbles, with your fragments under it'
    ],
    'fixes': [
      'Traps: each trap now shows its real shiny chance, using the chance saved when it was placed',
      'Dashboard: the daily W2 boss fight alert opens the Battle solver tab',
      'Refinery: Count squire cycles no longer speeds up Polymerize salts, since Refinery Throttle only fills the Combustion and Synthesis tabs',
      'Traps: shiny rows now show the chance and the amount per drop for traps under 100% instead of an average no collect can give, and EXP traps no longer add a critter to the In your traps totals',
      'Sigils: the TRUE DMG multi tile caps at x2 like the game and no longer says the bonus is unused'
    ]
  },
  {
    'ver': '4.0.8',
    'gameVer': '2.3.561',
    'date': '14/11/2026',
    'features': [
      'Stamps: a Page setting shows the material you own and need under each stamp at its max level',
      'Gaming Imports: the Elegant Seashell card shows your shell rank and plants evolved, and the Bog Log card shows your best round and its bit multiplier once Pro Log Flipper is unlocked',
      'Characters: the Skills panel shows an AFK rate breakdown for every AFK skill, not only the one the character is doing',
      'Royal Armory: outpost cards line up their rates and ranks side by side for easy comparing, and long rates show short (331M/hr) with the exact number on hover',
      'Leaderboards: 42 new boards across every tab, from Achievements to Crop Evolution. Upload your profile again to appear on all of them.',
      'Characters: STR, AGI, WIS and LUK show where each stat comes from',
      'Dashboard: the Spelunking stamina % alert is now separate from the full stamina alert, with its own characters threshold and a grey icon',
      'Leaderboards: your card shows how your ranks moved since your last visit, and you can now upload your profile once an hour instead of every 4 hours'
    ],
    'fixes': [
      'Breakdowns: base lines on Damage, HP, MP, Accuracy and AFK Gains now show their share of the base, and no share goes past 100%'
    ]
  },
  {
    'ver': '4.0.7',
    'gameVer': '2.3.561',
    'date': '13/11/2026',
    'features': [
      'Classes: Compass lists Tempest Form stats in the game\'s order, says what unlocks each locked upgrade and how many abominations open the next town, fills in your Tempest element and weapon multiplier, and gets search on Portals and Medallions; Tesseract maps get search, show tachyons per drop with Extra tachyon and each bonus\'s kills, drop tiles count today\'s drops against the daily cap, and a Next upgrade tile shows while upgrades are locked; Royal Armory names statues by their marble with how many you have, shows flair tier names, a Next level row on shelves and when the next shelf opens; Speedrun shows each portal\'s kills and clear time on its card, gets portal search, shows bosses as small tiles with their portal total, and says which map its kill tiles are for',
      'Misc: Friends Stats shows filled slots out of your total, each friend\'s level against the 30,000 cap, and dims bonuses no friend gives; Random Events lists every event with its rare drops and the worlds it spawns in (also signed out), and the schedule counts down to each event and marks the one running now; Event Shop calls its currency Event Points as the game does, names the current event, gets bonus search, and off-rotation bonuses show just their price; My guild shows the guild level and unspent GP, members\' rank and class, a Next level on each bonus, and the full Guild Gifts and small-guild sentences; Tournament shows your rank points toward the next division and counts down to the season\'s end',
      'Task Board: Achievements gets a search across all worlds, a table view with each task and its rewards, and marks Steam exclusive achievements',
      'Clickers: Owl shows shiny feathers per hour and Megafeather names; Poppy shows unspent reset points, what the next reset gives, Megafish names and the shiny rate per hour; Bubba shows each upgrade\'s level cap, a breakdown of the slice rate, the next Chromatic Megaflesh, Megaflesh names and how long the Smoker has been smoking; locked bonuses on all three say what unlocks them',
      'Premium: Gem Shop follows the game\'s category order, shows how many permanent upgrades you bought and the gems left to max them, says when a restocking item is sold out today or this week, shows New Meal\'s meals left to unlock, and always shows the cost to max; Pets shows your pet storage, the daily free gems amount once claimed and on older saves, marks Pet Mart offers you can\'t afford yet, and shows the pet pack on sale in the Pet Mart; Bundles shows the gem shop\'s current offers in its order, renames Pet Mart packs to Pet Packs with their crystals, gems and pet bonus, says when the Starter Pack is no longer offered, and gets search',
      'Dashboard: hover or tap the time on a timer to see when it ends, as a date or how many years away it is for the longest ones like Feather Restart'
    ],
    'fixes': [
      'Compass and Tesseract: Mastery read 0.7% and 0.25% instead of 70% and 25%',
      'Compass: the upgrade optimizer skipped Mastery Destruction and the Tempest Health upgrades, and the Extra dust breakdown called Spire of Dust "Per solardust"',
      'Tesseract: Total tachyons collected counted held tachyons twice, Prisma chance showed before its upgrade was bought, and the optimizer skipped Bludon Hoarding and Fractal Tesseract',
      'Royal Armory: Marble chance showed before the Royal Marble shelf was bought, when no marbles drop',
      'Speedrun: Void talent points read as earned per run (they come from your highscore), and Void radius showed a bonus before Void Trial Rerun was learned',
      'Skill EXP: the Skill EXP friend bonus was left out of all-skill EXP',
      'Event Shop: the Forbidden Aisle could read locked after its Blackmarket bonuses were owned',
      'My guild: locked bonuses looked buyable, and the King\'s wanted bonus read Guild Gifts instead of N/A',
      'Tournament: the leaderboard showed Diamond and Master divisions the game doesn\'t have, and Matches called your last day\'s matches today\'s',
      'Achievements: Steam achievements hid their progress, and Big Mobs Eek counted the wrong number',
      'Owl: Feather Generation read as locked after a restart, the first upgrade goal read 100 instead of 1,000, and the Feather Restart alerts could miss',
      'Poppy: upgrades read as locked until the fish waiting to be added were counted, and the average reset points left out unspent points',
      'Bubba: upgrade levels left out their bonus levels, and capped upgrades still showed a cost',
      'Gem Shop: unlimited and restocking items read as maxed or showed a cost to max',
      'Palette board: a colour level and odds stay centred on its hex after a live level up',
      'Dashboard: the Double Clusters alert counts the Zenith Clusters still in your inventories',
      'Buildings: towers outside a build slot show their real progress and time left instead of a huge number and Ready',
      'Dashboard: the Sailing chest alert now fires when your banked sailing time fills every chest slot',
      'Dashboard: the Ender captain alert in Sailing now works without the Better captain alert',
      'Apocalypses: boss maps no longer show up as monsters left to kill'
    ]
  },
  {
    'ver': '4.0.6',
    'gameVer': '2.3.561',
    'date': '12/11/2026',
    'features': [
      'World 2: Bubbles show their bonus with the class bubbles; Cauldrons show liquid per hour and when it fills; Vials get search and a table view; Sigils show their next tier; Arcade Shop counts down to a full shop; Islands, Killroy and Weekly Bosses show their next steps, and Weekly Bosses gets a Battle solver tab',
      'World 3: Construction gets a Cog makers tab; Printer flags a bigger sample; Atom Collider, Equinox, Buildings, Death Note, Worship, Prayers, Traps and Salt Lick show what is next and where their numbers come from; Armor Smithy and Hat Rack count what you own',
      'World 4: Cooking shows each new meal chance and the next kitchen; Breeding, Laboratory, Rift and Tome show what is next; Cape Vine shows where its multi comes from',
      'World 5: Sailing artifacts get search and filters; Divinity shows the next god offerings; Gaming superbits get search; Hole caverns and the Slab show more breakdowns',
      'World 6: Farming stickers, crops and the Exotic Market show more; Sneaking knockout chance opens to how it is made; Summoning gets upgrade search; Beanstalk shows golden food ranks; Emperor totals open to their base and multi',
      'World 7: Legend Talents, Zenith Market and Advice Fish show next level values; Research marks Active observations; Coral Reef shows shrine targets; Clam Work shows unlock levels; Minehead gets upgrade search, a next opponent and Not beaten view, and doublers show as an icon; Glimbo trades show how many items you own against the next trade cost; Sushi Station shows knowledge levels waiting to be collected, slots out of those unlocked and icons on its tiles; Jelly Operator gets upgrade and obstruction search, the next obstruction, and the game icons on its tiles; Menagerie missions can show only the claimable ones and say how far since the last claim, and boosts get search; The Button lists its tasks by the game cycle they fall in; upgrade optimizers group repeated steps',
      'Misc: Quests get search by NPC, quest or reward, mark quests not started, and filter faster; Dungeon traits show sections with no pick and the rank a locked one needs, and RNG items can hide maxed ones; Constellations show points ready to claim, and Star Signs get a search across all three trees',
      'Classes: Apocalypses gets a summary of Zow, Chow, Super Chow and Wow, shows Super Chow and Wow only on the character the game counts them on, and says when a talent level caps the count; Grimoire shows Knockout, Elimination and Annihilation stacks, monster maps and bones per drop after Extra bones, gets a monster search, and uncapped Grimoire, Compass and Tesseract upgrades no longer show a 999,999 max'
    ],
    'fixes': [
      'Spelunking: Overstim showed an old level and its progress as a huge percent',
      'Farming: unlocked land rank upgrades read as locked',
      'Cooking: the possible meals for a recipe did not match the game',
      'Hole caverns: The Well ignored buckets in its sediment times, and The Bell counted every bell as filling',
      'Coral Reef: Dancing Coral bonuses had no unit, and Char Coral read 172 instead of its 2.72x Class EXP',
      'Sushi Station: fuel could read above its cap, the part that goes to Overtuned now shows on its own',
      'Star Signs: the infinite icon could sit on the wrong signs when only some of them are infinite',
      'Apocalypses: boss, dungeon and arena maps were left out of the Zow, Chow and Wow counts, and the Zow damage and Chow cooking bonuses ignored the talent level cap'
    ]
  },
  {
    'ver': '4.0.5',
    'gameVer': '2.3.561',
    'date': '11/11/2026',
    'features': [
      'Death Note: kill counts show in short form again (K, B, T, Q, QQ)',
      'Farming: pressing Bean Trade shows the full bean amount',
      'Upgrade optimizers: how many times to buy shows on every card and table row, and the line under an upgrade name is shorter',
      'Cooking: each meal card shows its ladles with the ladle icon again',
      'Compass Medallions: each medallion shows its dust, weakness and drops',
      'Grimoire, Compass and Tesseract: form stats as compact tiles',
      'Goals: filter by several systems at once, shown as buttons when you track 5 systems or fewer',
      'Goals: Menagerie totals track Jellyfish progress: ladles, chapters and pages tracked, Silver, Pink and Yellow Jellyfish levels',
      'The Well: Full in breakdown lists the times without golden buckets and with each golden bucket',
      'Dashboard: character cards stop at 6 to a row, like the character select in game',
      'Goals: bubble % of max goals show the level that reaches the target beside your current level',
      'Card search: presets can preview on a character, showing its drop rate, damage, AFK gains, kill rates and cash multi now and with the preset',
      'Stamps: Save levels snapshot sits on the No Stamp Left Behind tile, so the stamp it levelled is easy to spot',
      'Anvil: speed breakdown on each character, Smithing EXP per hour, next point costs, EXP waiting since your save and items made all time',
      'Bribes: grouped into their sets, with locked bribes, what unlocks the Bail and Grail sets, and the coins to buy the ones for sale',
      'Forge: forge stats with a speed breakdown, bars per hour, barrel effects and how long they last, each upgrade\'s current bonus and the cost to max all'
    ],
    'fixes': [
      'Tournament: opponent and leaderboard team power and win chances show as a range, since Pet Mart+ upgrades of other players are not in the game data',
      'Fishing Efficiency breakdown: the Strength bonus now lists each source, Skelefish Stamp included',
      'Anvil: points include Acme Anvil, and EXP per craft includes your EXP bonus',
      'Leaderboards: Sprout Speed shows times in seconds again',
      'Forge: Empty in counts the ore your storage refill will load, and locked slots show as Locked'
    ]
  },
  {
    'ver': '4.0.4',
    'gameVer': '2.3.561',
    'date': '10/11/2026',
    'features': [
      'Worlds, Account and Tools menus: bigger page names and icons on larger screens, so every icon can be made out',
      'Characters: each character shows what it\'s doing, how long it\'s been AFK and its map under its name, even with no section on',
      'Breakdowns: Copy as text and Copy as image are buttons next to the search again, no menu to open',
      'Farming: the Bean Trade tile\'s i shows the exact amount once it passes a billion',
      'Library: set your own book counts for the First N books take times in the General page settings (default 20 to 100)',
      'Active Stuff Calculator: Obols now shows Obol Fragments gained per hour and per day',
      'Goals: percent of max goals show two decimals and the level, so close entries read apart',
      'Slab: clicking an item now offers a link to its wiki page',
      'Dashboard: the Jelly operator operations alert has a minimum, so it only shows once that many operations are unused',
      'Levels ahead setting on Coral Reef, Coral Kid, Minehead, Sushi Station, Jelly Operator and Sneaking upgrades shows the total cost of several levels',
      'Equinox can show the bar requirement a few upgrade levels ahead and how long it takes to fill',
      'Tome: entries with in-game help text now show it behind an info button',
      'Dashboard: the Spelunking stamina alert can count characters from a stamina percent, so it fires before they are full',
      'Goals: Dancing coral can now track unlocking each coral, with a bar for coral owned vs cost',
      'Characters: the Alchemy skill shows the character brew speed with a breakdown',
      'Gallery: the Bonus multi now shows a breakdown of its sources',
      'Breakdowns: stamp and bubble lines now show which stamp or bubble they come from',
      'Goals: new Tome rank goal, pick a tier like Top 1% from a list',
      'Goals: Sushi knowledge goals can track Perfecto, for one sushi or all of them',
      'Goals: Pets can be grouped by shiny passive, so each passive gets its own target',
      'Dashboard: hole layer alerts are now one alert for the 6 shared daily breaks, showing which caverns are ready and how many breaks are left',
      'Wiki: Arcade Upgrades show Super and Omega values, and the Effect note now says it is the max level value',
      'Bundles: see the bundles in the gem shop right now, in the order the shop shows them',
      'Goals: Spelunking gets Biggest haul per cave, Amber gain, and Power against each discovery and lore boss requirement',
      'Goals: All characters goals can now track every entry, like all bags or all talents, on each character',
      'Summoning: army damage, army health and winner bonuses show a breakdown; army health now counts Glombolic Units',
      'Characters: HP, MP, accuracy, movement speed, crit chance, crit damage and weapon power open a breakdown',
      'Breeding: the Total chance breakdown of each mob now lists every factor, and the Arena tab shows the Mob damage multi with its breakdown',
      'Research: grid squares show their in-game coordinate tile (like M9) on the cards and the grid details',
      'Goals: Death Note rank goals show your kills toward the target rank, and the bar follows them',
      'Exotic Market: Off rotation can now be sorted in game order as well as by soonest return',
      'Leaderboards: new Sprout Speed board under World 5 (fastest growth cycle first, fills as players re-upload)',
      'Dashboard: new World 7 timer for the next Yellow jelly construction purchase, also shown on the Jellies card',
      'Farming: every sticker chance now has a breakdown of its sources',
      'Divinity: Divinity PTS per hour with a breakdown of every source, and the rate of each character on the Styles tab',
      'Dashboard: the World 7 Spare Workers alert now also lists Workers on empty resources, replacing their separate alert',
      'Quests: pick characters with the Characters page\'s switcher, one or several at once. With more than one, each quest shows who is on it again, and In progress is blue so it stands apart from Done',
      'Goals: Outposts can track Expanded Barracks, Advanced Logistics and Greater Education levels, and the outpost list shows the monster of each map',
      'Research Grid, Hole Study, Summoning and Spelunking Upgrades: the Details pill is gone, the rows it hid now always show on the cards',
      'Tesseract: the weapon and ring quality tiles show their best base stat roll',
      'Minehead: Base damage now shows a breakdown of its sources'
    ],
    'fixes': [
      'Class EXP: now includes the Gud EXP Stamp bonus',
      'Farming: a crop family\'s max time under a second shows in milliseconds again instead of "<1s"',
      'Sneaking upgrades were missing their Jade coin cost',
      'Sneaking: the Detection tab explains that target detection is the chance to get caught, lower is better',
      'Hole: Lamp wishes show how many times each wish was made',
      'Goals: Research is now marked Global and its goals are for the whole account',
      'Goals: Character level goals skip the extra pick, there is only one entry',
      'Arcade Shop: Cosmic balls now use their game name instead of Royal balls',
      'World 5 Gaming: King Rat shows the crown chance the way the game does (1 in N), instead of a capped 100%',
      'Laboratory: characters past the 10th now show in Players in the lab',
      'Search: about 30 more stat breakdowns now show up in search results, including Monument AFK gain and Extra Bones',
      'Dashboard: the talents the Library can raise alert now shows the Library icon, so it no longer looks like the talents below max level alert',
      'Slab: Funny 2hr Feather, Funny 2hr Slice and the Easter and Summer stones no longer count as missing greenstacks',
      'Breakdowns name each companion, and companions that showed the wrong name now read correctly',
      'Gaming: Sprout Speed now matches the game (adds the palette, crop depot and bits toggle bonuses)',
      'Sailing: Ashen Urn bonus now follows the game level cap for each artifact tier',
      'Dashboard: sharper icon on the Royal Guardian unspent PTS alert'
    ]
  },
  {
    'ver': '4.0.3',
    'gameVer': '2.3.561',
    'date': '09/11/2026',
    'features': [
      'Bubbles: the "Dim past level" setting explains that leaving it empty turns it off',
      'Farming: Exotic Rotation has a Table view, one line per upgrade, so about twice the weeks fit a screen; Cards keeps the old look',
      'Top bar: the line under your name shows how long ago the game last saved (e.g. "Updated 12 min ago"); the exact time is in the account menu',
      'Refinery: a paused salt shows how long its rank-up would take once it runs again',
      'Page bar: the button with the world\'s name (e.g. "World 6") lists the worlds, each opening its first page; the Worlds menu still lists every page',
      'Tournament: teams show their pets as icons, the name on hover or tap and a "+" on Pet Mart+ pets, so a match card is much shorter',
      'Exotic Market: each card shows its share of the hard cap beside the effect, with no Details pill to press',
      'Gem Shop: each item says what it does on its card, no Details pill needed'
    ],
    'fixes': [
      'Death Note: each world\'s table title is in its world\'s colour again',
      'Royal Armory: upgrade costs show how much you have again for very large stored resources',
      'Upgrade Optimizers: the Table view\'s rows are one line again, so more of the plan fits on screen'
    ]
  },
  {
    'ver': '4.0.2',
    'gameVer': '2.3.561',
    'date': '08/11/2026',
    'features': [
      'Dashboard: the reset tiles share one width, and "Hide characters without alerts" moved to the top bar',
      'Characters: bigger icons for obols, equipment, bags, prayers, bubbles, post office and chips; re-rolled obols glow; skill ranks 1 to 3 are gold, silver and bronze',
      'More compact pages: Bubbles, Construction, Anvil, Kitchens, Slab, Hole, Spelunking Lore, Tournament and General; Shrines and Statues show their EXP bars again, and the Account and Tools menus open under their buttons',
      'Bubbles: each bubble shows a bar toward its cap with a tick at your efficiency threshold, a setting shows the % and target level under each one, and the dim setting fades much more',
      'Characters: switch characters from the pinned bar, step by step or from a list of all of them, and Sections is a two-column checklist',
      'Stamps: each category follows the game\'s 4-column book (or one row each with Rows), colours show which stamps can level up or are short on coins or materials, each state is a one-click filter again, and hovering a stamp previews it',
      'Pets: each pet shows its bonus again, with Details for tradable copies, the Pet Mart+ price and when it was last in the Pet Mart',
      'Pets: Tradable and Missing are one-click filters again',
      'Vote Ballot: this week\'s bonus stands out with a green border',
      'Killroy: this week\'s schedule sits apart from the coming weeks',
      'Tournament: a notice when you\'re not registered for the Pet Tournament or the Raid',
      'Dashboard: the Vote and Meritocracy names link to their Vote Ballot tab',
      'Dashboard: on a narrow window, each Account alerts group starts on its name\'s line, so the list is shorter',
      'Refinery: each salt\'s power, rank up timer and fuel sit side by side in the salt table, and the squires sit beside the cycle times again',
      'Tables on a phone: an opened row has more room, its numbers under the row\'s own',
      'Bubbles: the target setting no longer adds a % under each bubble; the % is in its note and the table'
    ],
    'fixes': [
      'Dashboard: two World 7 alerts no longer sit out of line with the rest',
      'Stamps: stamps you can level with coins no longer read as levelling at the previous reducer',
      'Outposts: with Details on, the five ranks keep the game\'s order on every card',
      'Sailing: artifact forms show in their colours again',
      'Tournament: companion power shows its icon, and the champions\' names show in full',
      'Refinery: salt tables no longer scroll sideways at some window widths, and a salt card no longer says "Rank up" while the table says to wait'
    ]
  },
  {
    'ver': '4.0.1',
    'gameVer': '2.3.561',
    'date': '08/11/2026',
    'features': [
      'Pages use more of a wide screen, and Page settings open in a panel under the page title',
      'Dashboard: shorter character cards with their stats in a note; timers grouped by time or by world, two or three to a row; Vote and Meritocracy beside the resets; Later timers always shown',
      'Compact cards with a Details switch on many pages, including Meals, Sailing, Summoning, Spelunking, Gem Shop and Exotic Market',
      'Death Note: one table per world, with the multikill bonuses at the top',
      'Characters: skills grouped by world with every rank, bigger talent and skill icons, and a green dot on the preset in use',
      'Tome, Refinery and Sushi Station bonuses take much less room, and Pets, Bundles and Gallery tiles show their names'
    ],
    'fixes': [
      'Super talents show their border again, and a talent with no max level reads 0 / 0 instead of blank',
      'Owned and finished items no longer get a green border, and Menagerie\'s border is no longer cut off'
    ]
  },
  {
    'ver': '4.0.0',
    'gameVer': '2.3.561',
    'date': '07/11/2026',
    'features': [
      'The whole site is rebuilt, every page: new cards, tables and dialogs, and it all fits a phone',
      <>The first visit after this update opens a short story of what changed, with your own characters, and a tour of the new layout. <Link component={'button'} type={'button'} onClick={replayWhatsNew} sx={{ verticalAlign: 'baseline' }}>Watch the story again</Link></>,
      'The left menu is gone: Worlds, Account and Tools in the top bar open every page',
      'A theme switch: Dark, Light or System, in the user menu, Settings and the footer',
      'Dashboard: timers are one table from Ready now to Later, and tapping an alert or timer shows its meaning and settings',
      'Characters opens on your first character, and two or more line up section by section',
      'Settings that change a page\'s numbers moved behind one button beside the page title',
      'Long lists have a toolbar to search, filter, sort and switch views',
      'Numbers follow one rule: below 1M they show their decimals, from 1M up the game\'s short form',
      'Sign in and Search are rebuilt: pick how you sign in and follow short steps; Search shows pinned and recent pages, and finds the closest match for a typo'
    ],
    'fixes': [
      'Part of your save failing to load now shows that page at zero with one note, and numbers that rely on it show - instead of a wrong number',
      'Signed-out pages no longer show NaN, undefined or repeated weeks',
      'Game text and numbers now read as in the game on many pages, including Gaming, Sailing, Compass, Tesseract and Minehead',
      'Dashboard timers no longer count the save\'s age twice, and a goal just short of its target no longer reads as reached'
    ]
  },
  {
    'ver': '3.3.107',
    'gameVer': '2.3.561',
    'date': '03/11/2026',
    'features': [
      'Cape Vine: new World 4 page with your capes, Golden Vines and bonuses, and its bonuses now count in your stats',
      'Rift: Research Skill Mastery',
      'Dashboard: alerts for capes missing from the Cape Vine and a Golden Vine ready to unlock'
    ],
    'fixes': [
      'Printer: Yet Another Printer Multi now counts',
      'Masterclass drops: Killroy now gives its full bonus',
      'Spelunking: the Pit O Pages talent now counts for every character',
      'Farming: Land Rank EXP now includes the Exotic Market, Menagerie and talent bonuses',
      'Damage: Eclectic Sigils now add their Research Grid damage bonus',
      'Royal Guardian: Expanded Barracks gives unit slots up to Lv 6',
      'Hole: the Temple shows large torch counts and costs in M and B',
      'Dashboard: Daily and Weekly reset timers no longer run late on older saves'
    ]
  },
  {
    'ver': '3.3.106',
    'gameVer': '2.3.550',
    'date': '02/11/2026',
    'features': [],
    'fixes': [
      'Guild History: a guild page keeps its own title instead of switching back to the generic one',
      'Login: email and Apple sign-ins are tracked correctly, and closing the login dialog cancels a Google sign-in in progress',
      'Login: the numpad Enter key submits the email form, and password managers can fill it',
      'Pinned pages: unpinning a page no longer removes other pins',
      'Hole, Royal Armory and Highscores: descriptions no longer show raw @, $ or } symbols',
      'Worship: the Spelunking POW and Research EXP totalizer stats show icons',
      'Summoning: the Total bonus of Red Essence Ragin\', Teal Tirade, Teal Knowledge, Sharpened Spikes and Cost Laundering now matches the game',
      'Summoning: army damage now counts Unit Obliteration'
    ]
  },
  {
    'ver': '3.3.105',
    'gameVer': '2.3.550',
    'date': '01/11/2026',
    'features': [],
    'fixes': [
      'Dungeons: RNG item upgrade costs now match each item rarity',
      'Summoning: the Familiar upgrade shows when its cost resets instead of a | symbol',
      'Spelunking: Min-Maxed Nova Blasts names your best tool and its damage, and the Manic upgrades show your Manic Depths',
      'Equinox: Equinox Dreams no longer shows a level above its max',
      'Dashboard: clicking an Etc timer keeps the demo or profile you are viewing',
      'Traps: characters without a trap box no longer show a broken image'
    ]
  },
  {
    'ver': '3.3.104',
    'gameVer': '2.3.550',
    'date': '28/10/2026',
    'features': [
      'Dashboard: hide chosen talents from the talents below max level and library alerts',
      'Dashboard: Goals list shows a Show fewer link at the top when expanded'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.103',
    'gameVer': '2.3.550',
    'date': '27/10/2026',
    'features': [
      'Sneaking: Items max level breakdown now shows each source per item',
      'Palette: colors now show when their bonus stops counting past a limit, and Fastest to level skips colors that are already maxed',
      'Exotic Market and Research grid: upgrades now show when their bonus stops counting past a limit',
      'Research: added a toggle to hide found Observations',
      'Goals: item and greenstack names link to their wiki page, showing where each item drops',
      'Cooking: meal cards also show the ladles needed when cooking in a single kitchen, from your fastest to your slowest kitchen',
      'Card Search: plan card presets, import them from your characters, and see each card value now and at max stars'
    ],
    'fixes': [
      'Slab: Average Mana Potion no longer counts as a missing greenstack',
      'Dashboard: the unmaxed talents alert now ignores talent tabs with no talent points left to spend',
      'Characters: each character name now sits in its own header bar, with more spacing between characters'
    ]
  },
  {
    'ver': '3.3.102',
    'gameVer': '2.3.550',
    'date': '26/10/2026',
    'features': [],
    'fixes': [
      'Farming and 3D Printer breakdowns: clearer note that the game itself ignores the listed bonuses (game bug)'
    ]
  },
  {
    'ver': '3.3.101',
    'gameVer': '2.3.550',
    'date': '25/10/2026',
    'features': [
      'Dashboard: choose which bosses and minibosses the Bosses timer shows'
    ],
    'fixes': [
      'Goals: Breeding pets now show their own icon instead of a placeholder',
      'Construction optimizer: steps now finish one inventory page before moving to the next, so no more flipping back and forth'
    ]
  },
  {
    'ver': '3.3.100',
    'gameVer': '2.3.550',
    'date': '24/10/2026',
    'features': [
      'Dashboard: new Goals section. Track stamps, meals, skills, page totals and much more, with progress, pins and "All characters" goals; add one from any page with "Add goal"',
      'Dashboard: drag the Goals, Account, Characters and Timers buttons to reorder the sections',
      'Material tracker: tracked materials are now item goals and show up in your dashboard goals',
      'The Jars: shows total jars destroyed',
      'Quick search: typing a page name also lists its breakdowns, and words can be typed in any order',
      'Minehead: Crown Craze now shows your current Blue Crown chance and when it hits the 10% cap',
      'Summoning: shows unclaimed familiar EXP, time since last claim and the Summoning levels claiming it gives, plus dashboard alerts when it piles up or would give a level',
      'Dashboard: the Silver jelly alert can now be turned off for each upgrade separately',
      'Dashboard: new Worship alert for AFK characters with the Ruck Sack prayer equipped',
      'Event Shop: the current rotation is split into its three tiers with lock state and stars left, and off-rotation bonuses show the event they were last sold in',
      'Dashboard: optional Crystal Island timer in General timers (off by default), counts down to 13 days and turns green on the last day before it caps'
    ],
    'fixes': [
      'Dashboard: the card set alert no longer fires for characters meditating at the Divinity altar',
      'Tournament: pets active only through a Pet Bonus Token are no longer listed as owned',
      'Upgrade optimizers: a large custom Max Upgrades no longer freezes the page (capped at 500), and optimizers calculate about 5x faster',
      'Dashboard: Dr Defecaus no longer resets to unkilled when the page loads an older save',
      'Breeding: removed the inaccurate With kills times, the pet pages now show what Whale Wallop adds per kill',
      'Slab: Gem to W7 no longer counts as a missing greenstack',
      'Breakdowns: Copy as Image and Copy as Text now include the % of total column when it is shown'
    ]
  },
  {
    'ver': '3.3.99',
    'gameVer': '2.3.550',
    'date': '22/10/2026',
    'features': [
      'Halloween update: the 12 new event shop bonuses now count in Jelly Operator, Menagerie, Research, Bubba, Sushi Station, Upgrade Vault and friend bonus slots, and the new hats, nametag, card, companions and Halloween Pack are on the wiki',
      'Sneaking: shows how many levels each placed Omnijade adds per day',
      'Dashboard: the Blue jelly alert has a minimum ladle count setting',
      'Clam Work: new Scurge Optimizer tab that ranks where to spend Scurge points for Scurge EXP, pearl gain or pearl cost reduction',
      'Quick search (Ctrl+K): finds stat breakdowns like Drop rate or Crop value and opens them on their page',
      'Breakdowns: a breakdown that is one bonus group now shows what +10% adds to the total'
    ],
    'fixes': [
      'Updated for game version 2.3.550: class EXP (Crucible), Research EXP (Killroy, Neonscale, Spooky Scary Nametag), Prisma cap (now 5x), Menagerie doublers, Nightmariner, Jelly Operator fever and the Halloween Grave card damage now follow the new formulas',
      'Spelunking: the Overstim Stack card is now named Stamina Trackometer and shows progress to the next level',
      'Dashboard: Dr Defecaus no longer shows as up again after using Silver Watches',
      'Characters: Spelunking and Research skills now show their EXP multi breakdown, with Spelunking Efficiency still one tab away',
      'Menagerie missions: progress bars now show progress toward the next claim instead of the total requirement',
      'Upgrade optimizers: no farming time is shown outside resource per hour mode, and the Jelly Operator and Royal Guardian currency icons are no longer cut off',
      'Breakdowns: share % now shows on cycle times, respawn and checkout breakdowns, impact on time breakdowns reads as speed, and penalties no longer flip the other shares negative'
    ]
  },
  {
    'ver': '3.3.98',
    'gameVer': '2.3.540',
    'date': '20/10/2026',
    'features': [
      'Minehead, Sushi Station and Jelly Operator upgrades show which ones can take a Menagerie doubler and their doubled value; palette colours show their value with one or two Black Stars',
      'Dashboard: new World 5 Gaming alerts for the Bog Log minigame being ready, and for the snail upgrade success chance reaching a set percent',
      'Pets: see when each pet and Pet Mart+ upgrade was last in the Pet Mart, sort by it, and browse past Pet Mart rotations',
      'Breeding: Shinies tab now shows your Shiny OverLVs and their multiplier; pick a Beast Master or Wind Walker to see how much faster shiny and breedability levels come from their kills (needs the enhanced Whale Wallop talent), with a tidier header',
      'Characters: new Divinity section showing each character linked god(s) and divinity style',
      'Breakdowns: each source now shows how much of your total it makes up, and the top groups show what +10% more bonus there would add, with the best one highlighted. Toggle with the pie icon',
      'Sigils: show Total Sigil LV, the Prisma bonus from Ethereal sigils, and the Eclectic sigil TRUE DMG bonus (with a note that the game does not apply it yet)',
      'Menagerie Boosts: a Levels ahead picker shows the total Lumi cost for the next N levels of each boost',
      'Royal Armory outposts: filter by rank (Trade, Intel, Command, Military, Purity) with a min and max level. Filtering and search on the outposts tab are faster'
    ],
    'fixes': [
      'Gem Shop: fixed the Time Skips and Premium Stones headings being swapped'
    ]
  },
  {
    'ver': '3.3.97',
    'gameVer': '2.3.540',
    'date': '19/10/2026',
    'features': [
      'Pets: new Pet Mart+ view showing owned, buyable and missing upgrades with their bonuses, and the Pet Mart moved from Tournament into the Pets page with a restock timer and your daily free gems',
      'Menagerie: Hide purchased unlocks toggle on the Unlocks tab',
      'Sneaking Detection: each ninja card now shows its stealth, and the info icon lists every stealth source',
      'Sailing: redesigned boat and captain cards with next chest treasure and artifact chance per rarity, upgrade breakpoints, captain EXP progress and time to clear a cloud; minimum travel time now has a full breakdown',
      'Dashboard: Royal Guardian Guards that only reach an empty resource now have their own alert, off by default, so the unneeded range alert only lists Guards you can swap for good',
      'Item Planner: redesigned with per-plan progress, always-visible count controls that work on phones, upgrade chains for gear, and materials that stay correct after game updates'
    ],
    'fixes': [
      'Refinery: Max rank (no deficit) no longer shows 0 when the previous salt is turned off',
      'Spelunking: max stamina now matches the game, so the characters at full stamina alert and time to full work again',
      'Statues: Statue Flair banners show again (including the new Elegant tier), and Royal Statues prices marble up to Flair Lv 4 even before the Menagerie unlock',
      'Menagerie: Yellow Jellyfish bonuses now show how much each level adds',
      'Jelly Operator doublers now use their in-game icon on the Menagerie, Jelly Operator and dashboard',
      'Material Tracker: trackers no longer disappear after a reload when an Active Stuff Calculator snapshot had filled the browser storage, and a full storage now shows an error instead of failing silently'
    ]
  },
  {
    'ver': '3.3.96',
    'gameVer': '2.3.540',
    'date': '17/10/2026',
    'features': [
      'Luminous Menagerie: new World 7 page with missions, unlocks, boosts and jellyfish, plus dashboard alerts for claimable missions, affordable unlocks, the Lumi/hr and Mission boosts, each jellyfish, and unused doublers (each doubler can be turned off on its own). Missions also show how many shells you could claim right now and how much the requirement rises per claim',
      'Clam Work: new Scurge tab; Coral Kid: second upgrade page (Singularity); Breeding: Crucible arena bonuses',
      'Arcade: Omega tier (6x) with Omega Balls, and an optional Omega cap for the arcade alert',
      'Sailing: Verisimilitude artifact tier and chance, the new boat frame, and a loot multiplier breakdown',
      'Wiki: new pages for Menagerie missions, unlocks, boosts and jellyfish, Clam Work upgrades, and the Crucible bonuses',
      'Royal Guardian: new dashboard alert when an outpost needs more Workers to empty its resource before the daily reset, and the Resources tab now shows each resource in storage with its expected income over the next 24 hours',
      'Legend Talents: each talent shows where its max level comes from (base, Fever squares and the Luminous Menagerie unlock), with a Menagerie filter, and the Menagerie unlock lists the talents it raises'
    ],
    'fixes': [
      'Updated for game version 2.3.540: Sailing loot, damage, drop rate, class EXP, research EXP, Minehead, Jelly Operator, cooking, construction, palette, exotic market, Emporium costs and more now follow the new formulas',
      'Sailing page no longer crashes on the new artifact tier; arcade bonuses, Sneaking EXP and Equinox fill rate were reading 0 or too low after the update',
      'Wardrobe: Tome Immortal and the Tournament Border nametags can now be picked'
    ]
  },
  {
    'ver': '3.3.95',
    'gameVer': '2.3.531',
    'date': '16/10/2026',
    'features': [
      'Leaderboards: boards are now grouped into Account, Character, Skills, Combat and Worlds, with a section per world. Old links still open the right board',
      'Royal Armory outposts: each card now shows the map monster, and search also matches monster names'
    ],
    'fixes': [
      'Smaller fixes: several numbers now match the game (prayer 9 and Bits bubble costs, Tome thresholds, Nobisect, Emperor HP, breeding territories, Ninja Knowledge unlocks, market and Summoning costs, fountain levels, Engineer schematics), and the Formulas page works logged out'
    ]
  },
  {
    'ver': '3.3.94',
    'gameVer': '2.3.531',
    'date': '15/10/2026',
    'features': [
      'Spelunking Lore Chapters: an info icon next to each decaying chapter level shows the level needed for 50/75/90/95/99% of its cap',
      'Bravery: the Enemy HP list now starts at the first level your min damage can not one-shot and shows the next 20 levels'
    ],
    'fixes': [
      'Spelunking Lore Chapters: the progress bar on the Total POW and Total Amber Found chapters now shows the real progress to the cap',
      'Upgrade Optimizers: in All with resource per hour, Compass, Grimoire and Tesseract now count farming time as shared between resources, totals show ready now instead of 0, and locked upgrades no longer show as ready before the purchase that unlocks them'
    ]
  },
  {
    'ver': '3.3.93',
    'gameVer': '2.3.531',
    'date': '14/10/2026',
    'features': [],
    'fixes': [
      'Compass: upgrades with small bonuses (like Moon of Print) now show decimals instead of rounding down to 0'
    ]
  },
  {
    'ver': '3.3.92',
    'gameVer': '2.3.531',
    'date': '13/10/2026',
    'features': [
      'Cauldrons: each cauldron shows its brew speed per hour with a breakdown',
      'Forge shows your max ore capacity, and Arcade Shop shows your gold ball multi',
      'Research: shows your Research AFK Gains rate and the research EXP per hour you earn while away',
      'Summoning: every essence colour shows its gain per hour with a breakdown',
      'Upgrade optimizers (All + resource per hour): upgrades are now ordered by when you can afford them, counting what you hold and all resources filling at once, with a ready in time on each row',
      'Masterclass upgrade pages: Levels ahead now accepts any number up to 1000, not just the preset steps',
      'Pages now show the account-wide totals the leaderboards rank (meals, vials, buildings, boats, divinity, equinox, farming market, Hole caverns, spelunking, sushi, jelly, royal statues, bones, tachyons and more)',
      'Damage breakdown: the damage scaling tier now lists where each tier starts and where you are'
    ],
    'fixes': [
      'Worship totems: EXP per wave now includes the Worship EXP multi of the worshipping character, with a character select',
      'Summoning: the upgrade total bonus for victories now counts endless wins and the right world'
    ]
  },
  {
    'ver': '3.3.91',
    'gameVer': '2.3.531',
    'date': '12/10/2026',
    'features': [
      'Bundles: new Starter Pack tab and wiki category with the Baby Troll, Balloonfish and Bubba offer cards',
      'Damage breakdown: multis are split by whether damage scaling affects them, with your scaling tier and what a ×2 multi is really worth. Nested breakdown groups are numbered 1.1, 1.2',
      'Formulas: added Double Statue and Golden Food Drop Size (Grey Hardhat, Double Aint Enough), and the double drop chances now show as %',
      'Quests: new Missable greenstacks filter, flags quests whose item drops stop once the quest is finished and that item is not greenstacked yet',
      'Bone Joe Calculator: added Verminous, priced with your Royal Guardian rat damage'
    ],
    'fixes': [
      'Sneaking: slab Jade and Essence bonuses, door HP, floor loot and solo charm bonuses now match the game',
      'Hole: fixed the Fountain stack size, currency values and marble gain, harp notes and EXP, the jar collectible chance, Hive and Evertree requirements and Trench efficiency',
      'Rift and Atom Collider: Construct Mastery, atom bonuses and costs, the alchemy liquid cap mastery and bubble particle costs now match the game',
      'Armor Smithy, Salt Lick and Hat Rack: a fully worn set gives its bonus before you hand it in, salt counts include salt in the refinery, locked salt upgrades are dimmed, and the hat rack bonus list shows the game values',
      'Weekly Bosses: HP, MP, accuracy, defence, speed and bag size task numbers now show the right values',
      'Tournament: correct round names, match results and tournament day, and the Pet Mart gems alert follows the game claim rule',
      'Killroy: Permanent Upgrades now round like the game does and show the bonus the game really applies to Research, Spelunking and Masterclass drops',
      'Emperor: Next level bonus now shows the right bonus (it was one level ahead and disappeared after level 48), with an info icon listing the next 10 bonuses. Summary cards now wrap on small screens',
      'Anvil and carry capacities now include the +1000 base capacity from the Starter Pack offer, so anvils no longer show Full too early',
      'Sigils: charge timers and progress use the right next tier cost, Eclectic only counts once unlocked, and the dashboard alert no longer flags maxed sigils',
      'Respawn rates now match the game for Dig Doug, the Hole caves, Verminous and monsters outside the world lists, and the Task Unlocks page shows the 7th tab',
      'Speedrun: run cooldown includes cooldown reduction, and an unlearned Void Trial Rerun no longer shows points, boss portals or Void Radius times',
      'Talents a character has not learned no longer count, which fixes printer samples, Acme Anvil points and a few damage talents',
      'Smaller fixes: Justice coins, Wisdom opal chance, Killroy kills, Den and cove texts, grand discovery chance follows your logged-in character, trophies and nametags count as gear until map 250 unlocks the gallery, and the lowest-level class EXP merit no longer applies on a level tie'
    ]
  },
  {
    'ver': '3.3.90',
    'gameVer': '2.3.531',
    'date': '11/10/2026',
    'features': [
      'Leaderboards: new Masterclass tab with Death Bringer, Wind Walker, Arcane Cultist and Royal Guardian boards, plus new boards for medallions, outposts, best outpost rate and best arcane map multi',
      'Dashboard: new alerts for Dr Defecaus and Baba Yaga when they are up, based on the Bosses timer. Each boss can be turned off on its own',
      'Breakdowns: every stat breakdown now opens the drawer (character stats, world pages and the old hover lists), and sources at 0 stay listed so you can see what is left to improve',
      'Account-wide values now follow the character you were logged in with, like the game: sneaking, farming, gaming, sailing, summoning and breeding EXP, star sign bonuses, The Button skill tasks, summoning upgrades and more',
      'Material Tracker: the greenstack button is now Track my greenstacks, and a new Track missing greenstacks button tracks the ones you have not stacked yet, alerting until they reach 10M'
    ],
    'fixes': [
      'Class EXP now includes the Arcane Cultist map EXP bonus for the map each character is on',
      'Character stats: damage now matches the game (Looty McShooty, Dreamer Damage, Total Damage Multi cards now multiply instead of adding), Kills per hour shows 0 when a character cannot hit, and Movement Speed shows a percent sign',
      'Printer multiplier now matches the game: the Legend talent bonus on the printer screen is not actually applied',
      'Masterclass drops: Extra Dust, Bones and Tachyon now include their lab jewels, Death Bringer talents and the right Killroy upgrade',
      'Hole: Villager EXP no longer runs 1% low, The Bell rates are fixed, and Monument AFK now includes the Minehead multiplier',
      'Sailing: artifact find chance, boat loot and boat speed now match the game, and Fun Hippoete no longer shows 20 percent too high',
      'Construction: player build speed and construction EXP now match the game for every character',
      'Shrines: shrine EXP is no longer 5x low with an upgraded Moai Head, World Tour now applies across the whole world, and the Crystal Shrine bonus uses the right map',
      'Post Office: unspent box points no longer show an outdated value, and Box of Gosh now gives the right divinity EXP',
      'Skill cooldowns no longer apply the Magician Starterpack reduction twice',
      'Worship: totem souls are no longer about 49x low, and characters without a skull no longer show 5x too little charge rate',
      'Lab: jewel set bonuses, No Bubble Left Behind and Depot Studies now include their jewels like the game',
      'Forge: slot speed now includes the Godshard card, and speed barrels no longer show a much shorter time till empty',
      'Bubba: upgrade costs are no longer 2x high and meat slices per minute are no longer 100x low, which also fixes the Megaflesh dashboard timer',
      'Tesseract: kills needed and time left to charge each map now follow the game',
      'Tome: the STR, AGI and WIS bonuses now match the game',
      'Fixed crop evolution chance for accounts below the 100 percent cap',
      'Star signs: the Silkrode Nanochip, negative bonuses, Major sign level requirements, Chronus sign costs and three sign values now follow the game',
      'Wiki: accuracy needed for ores, trees, fish and bugs now uses their own hit chance curve, and monster accuracy is no longer one point short',
      'Fixed Gaming EXP multi and several breakdowns that were missing sources or showing wrong values',
      'Smaller fixes: shiny critter chance for archers, shiny pet level speed, upgradeable bubbles, Tesseract crystal charge, Blood Marrow meal speed, King Doot god bonuses, divinity style alerts, printer Wired In, superbit descriptions, obol totals with negative rolls, class bubble bonuses on Carpenter and the first bubble of each color, class EXP prayers, the arcade ball alert cap, Knockout and Grimoire monster targets, Steam achievement completion, Eclipse Skulls bonus, Death Note legend, gilded build slots, anvil time to full dungeon rank at an exact requirement, Gambit summoning doublers, Grimoire wraith crit, sushi and jelly multipliers, and the Legend talent 39 description'
    ]
  },
  {
    'ver': '3.3.89',
    'gameVer': '2.3.531',
    'date': '10/10/2026',
    'features': [
      'Grimoire, Tesseract, Royal Armory and Upgrade Vault upgrades now show the in-game (?) help text in an info tooltip',
      'Construction: each step in Steps to apply now shows the selected stat on its cogs, matching the numbers on the board',
      'New dashboard alert for Cooking: count meals whose next level costs fewer ladles than your threshold, with an option to include Overflowing Ladle',
      'Leaderboards: redesigned page with an Overview tab (global podium, your rank, highlights and boards within reach), boards grouped into sections, and a Top 100 drawer that shows the players around you',
      'Leaderboards: search any player or Anon# id to see their ranks, and jump to any board with the / key',
      'Leaderboards: tied players now share a rank, and maxed boards show how many players hold the max',
      'Characters: click a skill to see its full EXP multiplier breakdown, split into multiplicative and additive bonuses, including every All skill EXP source',
      'Characters: AFK Gains now opens a full breakdown, split into base, additive and multiplicative bonuses',
      'Breakdowns: redesigned drawer with nested groups that show their total, clear % and x values, and inactive bonuses hidden behind a toggle',
      'Characters: click a skill to see its efficiency breakdown next to its EXP multi, for Mining, Choppin, Fishing, Catching, Trapping, Worship, Cooking, Laboratory and Spelunking',
      'Spelunking: the efficiency card now opens a breakdown',
      'Characters: removed the inaccurate warning on Sneaking EXP',
      'Statues on the General page now show their Statue Flair banner'
    ],
    'fixes': [
      'Leaderboards: top 3 names in the Global ranking podium now link to their profiles',
      'Alert settings: options that depend on another option now sit indented right under it',
      'Leaderboards: salt rank boards no longer count salts that are not unlocked yet',
      'Fixed Crystal Glunko Cove upgrade costs missing the 15% study discount, and Coral Reef daily gains counting the Demonblub card bonus when the card is not owned',
      'Monster cash multiplier now includes the Molti passive card and the first Cash from Mobs arcade upgrade',
      'Class EXP multiplier now includes the full Omniphau divinity bonus (it was about 20x too low)',
      'Cash multiplier on the dashboard, Formulas page and leaderboards now counts Coins for Charon like the character page',
      'Divinity bonuses now follow the game rules for Coral Kid, King Doot and linked gods, fixing defence, damage, skill and class EXP, cash, AFK gains, printer, sailing speed and statue drop values on affected accounts',
      'AFK gain rates now match the game: all activities were slightly too low and Spelunking far too high',
      'Lab mainframe, printer, divinity style alert, Kattlekruk bubbles, AFK gains and Divinity EXP now count King Doot, pocket divinities and the god chosen by Coral Kid for major divinity bonuses',
      'Summoning: upgrade bonuses now include Absolute Stardom, Allstar and stone trial multipliers, and upgrade costs now match the game (Essential Essence, Sell Sell Sell and Cost Laundering included, Upgrade Vault sushi discounts no longer applied)',
      'Sailing: Sushi Station now shows in the artifact find breakdown',
      'Skill EXP multipliers now match the game: they include the account-wide skill EXP bonus, and Farming (far too high), Cooking, Laboratory, Sneaking, Divinity and Construction EXP were corrected',
      'Mining efficiency, skill efficiency, MSA farming/jade/essence bonuses and worship charge syphon now match the game',
      'Fixed Cooking efficiency using the wrong skill mastery bonus'
    ]
  },
  {
    'ver': '3.3.88',
    'gameVer': '2.3.531',
    'date': '09/10/2026',
    'features': [
      'Material Tracker: added a Clear all button',
      'Material Tracker: Add tracker for all greenstacks now only adds missing greenstacks, including past ones below 10M, and keeps your existing bounds',
      'Royal Armory Outposts: sort by Trade, Intel, Command, Military or Purity rank, and filter glorified or unglorified outposts',
      'Bone Joe Calculator: prayer levels now prefill from your account (still editable for what-if), each prayer can be toggled on or off, and a new Target hits option sizes the pickle cap for killing in N hits',
      'Merged the Active Exp Calculator into the Active Stuff Calculator (Exp section), old link redirects',
      'Bubbles: Future Bubbles can now list from your least or most progressed cauldron',
      'Dashboard: the alert quick edit now has a button to that alert page, and Ctrl or middle click on an alert opens its page in a new tab',
      'Cooking Ribbons: shows your daily ribbon count, the chance for each ribbon rank and where they come from, with a slider to preview different Smoky points'
    ],
    'fixes': [
      'Dashboard: Egg rarity alert now supports tiers up to Godshard (11) and shows your highest egg tier',
      'Premium Pets: Glowfish no longer listed as not yet released',
      'Stamps: the Max capacity tooltip now lists the top 3 characters, not just the best one',
      'Material Tracker: importing an invalid file no longer adds broken entries that cannot be removed',
      'Item Planner: importing an invalid file now shows an error instead of breaking the page',
      'Royal Guardian: Territory clear in the Active Stuff Calculator and the clearing ETA in Outposts now account for Militia progress that only lands when the map is opened',
      'Dashboard: Royal Guardian rank cap inputs now say Rank instead of the holder names',
      'Divinity: Kattlekruk now shows the daily bubble levels and which bubbles they apply to',
      'Dashboard: the companions timer no longer links to a missing page',
      'Active Stuff Calculator and Royal Armory: clear and ready timers now show hours up to 5 days instead of rounding to days'
    ]
  },
  {
    'ver': '3.3.87',
    'gameVer': '2.3.531',
    'date': '08/10/2026',
    'features': [
      'Dashboard: redesigned alert settings with search, filters, clearer names and descriptions for every alert, and Undo. Click any alert icon to edit that alert right there'
    ],
    'fixes': [
      'Dashboard: unticked picker items (tasks, shops, printer atoms, talents, Crystal Countdown skills), switched-off character alerts and the Sneaking loot checkbox now hide their alerts',
      'Dashboard: the ribbon alert now shows when your ribbon shelf is full, and a sediment threshold can now be 0 to alert at its max'
    ]
  },
  {
    'ver': '3.3.86',
    'gameVer': '2.3.531',
    'date': '06/10/2026',
    'features': [
      'Dashboard: the Hole Bell alert is now split per bell (Ring, Ping, Clean, Renew), each with its own ready uses threshold',
      'Dashboard: added a Bubba Smoker timer to Clickers, counting down to max smoked meat quality',
      'Royal Guardian kingdom map: an inner ring shows each outpost reach without its slot Guards, the range Guards add is striped, rings are labelled, nodes are marked by whether they need Guards or are taken, and wide screens show the details in a side panel'
    ],
    'fixes': [
      'Dashboard: the Hole Bell alert now shows when a cavern bell is ready',
      'Dashboard: the Egg nest full alert now fires when every unlocked egg slot is filled, not only once all 15 slots are unlocked',
      'Dashboard: the boss gems alert now only shows once you bought the World 2 merit that lets world bosses drop gems',
      'Masterclass upgrade cards: long upgrade names now wrap beside the icon instead of below it'
    ]
  },
  {
    'ver': '3.3.85',
    'gameVer': '2.3.531',
    'date': '05/10/2026',
    'features': [
      'Research: added a timer until the next Posty Note unlock',
      'Vote Ballot: added a toggle to show only the current bonus and the choices for next week',
      'Dashboard: Royal Guardian rank alerts can now take a different rank per world'
    ],
    'fixes': [
      'Meritocracy: bonuses (incl. Palette Luck) are no longer too high before the Demonflesh is handed in, and are 0 before reaching World 6',
      'Palette Luck: Colourful Luck and Gamer Luck now use the gaming level of your last played character, like the game does',
      'Grimoire, Compass, Tesseract and Royal Armory upgrade search now works with multiple words',
      'Sailing and Amber breakdowns: the Tome bonus is now labeled Tome',
      'Dashboard: Royal Guardian Command and Military rank alerts now show the Commander and Knight sprites, and a new Purity rank alert was added'
    ]
  },
  {
    'ver': '3.3.84',
    'gameVer': '2.3.531',
    'date': '04/10/2026',
    'features': [
      'Traps: separated the Shiny Chance line from Collect Rates, and added a breakdown for collect rates',
      'Masterclass upgrade pages: added a Daily Shopping Spree toggle and a Levels ahead selector to preview future upgrade costs',
      'Bubbles: the Future Bubbles tooltip now always shows the next 15 bubbles after your least progressed cauldron',
      'Dashboard: new Sailing option to alert on every Ender captain in the shop, even when its stats are not higher than your current captains'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.83',
    'gameVer': '2.3.531',
    'date': '03/10/2026',
    'features': [
      'Dashboard: the Bosses card now tracks Dr Defecaus (up after every daily reset) and Baba Yaga (22h 20m respawn timer), with a Killed button and an undo',
      'Royal Guardian: the kingdom map now marks nodes that are only in reach thanks to Guards, and shows the Military rank (and ETA) needed to reach each node without Guards',
      'Dashboard: the Zenith Cluster Farming alert icon is now greyed out when farming is OFF',
      'Spelunking: Lore Bosses now show the best Manic depth for each boss',
      'Refinery: max rank (no deficit) now also accounts for what your 3D printer produces, with a breakdown tooltip',
      'Quests: new Completed at least once option to find quests none of your characters have done yet'
    ],
    'fixes': [
      'Leaderboards: fixed leaderboards not updating since October 1, and the new Day/Night Market, Jelly and Best Sushi Combo leaderboards not showing',
      'Legend Talents: the Obsidian artifact now counts its 6th point at Transcendent tier',
      'Spelunking: fixed a Meritocracy typo in the Stamina Regen Rate breakdown',
      'Refinery: fixed max rank (no deficit) sometimes showing one rank lower than it should'
    ]
  },
  {
    'ver': '3.3.82',
    'gameVer': '2.3.531',
    'date': '01/10/2026',
    'features': [
      'Dashboard: the Arcanist weapon and ring daily drop alerts can now be turned off separately',
      'Leaderboards: added Day Market Levels and Night Market Levels',
      'Dashboard: Royal Guardian Worker alerts now suggest Surveyors too, a new alert for Guards whose range is not needed, and optional alerts for when an outpost reaches a chosen Trade, Intel, Command or Military rank',
      'Sneaking: new Detection tab showing the detection % of every ninja, plus a calculator for any mastery, floor and Funeral Flower count',
      'Storage: your storage coins are now shown at the top of the page, with the exact amount and your account total in the tooltip',
      'General: the Giant Mob chance now shows how many Giant Mobs spawned this week',
      'Royal Armory: added a Marble Chance card showing your drop chance per world, including the early marble boost',
      'Upgrade Optimizers (Grimoire, Compass, Tesseract, Royal Armory, Clam Work, Jelly): new Game order group mode that lists upgrades in the same order as the in-game menu',
      'Wiki: new pages for game systems, grouped by world: Upgrade Vault, Star Signs, Constellations, Sigils, Post Office Boxes, Arcade Upgrades, Buildings, Prayers, Equinox Upgrades, Lab Chips, Lab Jewels, Meals, Divinity Gods, Sailing Artifacts, Gaming Superbits and the Jade Emporium',
      'Wiki: items now show more of their uses: Glimbo trades and the vault upgrade they raise, Refinery salts and their ingredients, lab chip and jewel recipes, building and prayer costs, and the Beanstalk',
      'Wiki: new Anvil page listing everything it produces, and anvil materials now show which anvil upgrade points they pay for',
      'Wiki: more items now say where to get them: skilling spots, random event bosses, Mob Cosplay Craze hats, the Talent Book Library, and Dungeon, Event, Spelunking, Royal Guardian and Compass items',
      'Wiki: the menu and home page are now grouped into Encyclopedia, Account and World 1 to 6',
      'Constellations: each constellation now shows its in-game shape'
    ],
    'fixes': [
      'Family bonuses now match the game when several characters share a class or have The Family Guy: drop rate, damage, HP, kill per kill, efficiency, AFK gains, golden food, star talent points, added talent levels, printer sample size, refinery speed and boat travel time',
      'Gaming: Sprout Capacity upgrade cost now matches the game at higher levels',
      'Slab: greenstack total now matches the game (Zenith Cluster now counts)',
      'Cauldrons: liquid cauldrons no longer all show as Dragonic, and the max liquid tooltip now shows the correct Bleach / Dragonic bonus',
      'Wiki: test and placeholder items no longer have pages, and sailing treasure costs no longer show up as Strung Jewels',
      'Tournament: upgraded (Pet Mart+) companions now show their upgraded power and a + next to their name'
    ]
  },
  {
    'ver': '3.3.81',
    'gameVer': '2.3.531',
    'date': '30/09/2026',
    'features': [
      'New Jelly Operator page (World 7): your cell board with each cell DPS, passives and neighbour boosts, all obstructions and their bonuses, upgrades with costs, cells, and an Upgrade Optimizer',
      'Jelly Operator obstruction bonuses are now counted everywhere they apply',
      'Dashboard: new Jelly Operator alerts for operations left, slots to unlock, empty slots and Viruses left to place',
      'Tome: added Successful Jelly Operations',
      'Pets: upgraded pets now show how many of their Pet Mart+ copies are tradable',
      'Leaderboards: added Best Jelly DPS, Total Jelly Cell Levels, Total Jelly Upgrades and Best Sushi Combo',
      'Islands: Crystal Island now shows how many giant crystal mobs are waiting, with a dashboard alert before the 14 day cap',
      'Cauldrons: exact new bubble chance per cauldron (no more 0.01% rounding), attempts ready, expected bubbles from stored brew, and the next bubbles with their chance',
      'Royal Armory: see the cost and time to afford an upgrade several levels ahead, maps being cleared now show in the outposts list with their progress and clear time, and resource nodes show when they will run empty',
      'Active Calculator: Royal Guardians now see territory clear rate and time left',
      'Royal Statues: Statue Flair shows how much of each marble you need to bring all statues to each flair level, compared with what you own',
      'Upgrade optimizers now show what building your stash is worth, per hour of farming or per 10x stash, next to the best buy'
    ],
    'fixes': [
      'Royal Guardian: Commander Rank EXP and passive units updated for the new game patch',
      'Crystal spawn chance: the card bonus is now its own multiplier, matching the game fix',
      'Compass: Tempest multishot is now capped at 800%',
      'Atom Collider: available atoms count corrected',
      'Sneaking: the sushi Stealth bonus no longer boosts Jade gain',
      'Class EXP now counts the Eggroll pet',
      'Upgrade optimizers no longer show a -80% discount where the Masterclass allowance does not apply',
      'Cauldrons: brew needed per new bubble attempt and the Future Bubbles tooltip showed the wrong amounts',
      'Dashboard: the W3 closest salt timer now skips salts waiting for a manual rank up and shows the next one'
    ]
  },
  {
    'ver': '3.3.80',
    'gameVer': '2.3.530',
    'date': '11/09/2026',
    'features': [
      'Hole: new "Show only scaling schematics" filter on the Engineer tab, isolating the schematics whose bonus grows with other hole stats along with their current total bonus',
      'Leaderboards: added Total Button Presses, Total Fountain Upgrades, Total Sushi Perfectos, Total Spelunking Depths, Total Manic Spelunking Depths, Cooking Mastery Level, Total Advice Fish Upgrades, Total Equinox Upgrades, Total Royal Armory Upgrades, Total Royal Resource Grades and Total Royal Statue Levels',
      'Exotic Market: every upgrade card now shows when it next returns to rotation, and Off Rotation is sorted by soonest return',
      'Pet Mart+ upgrade cost (Pet Crystals) is now shown on the Pets page, on wiki pet pages, and in a new Pet Mart tab on the Tournament page showing the current rotation and every other pet off rotation'
    ],
    'fixes': [
      'Active Stuff Calculator and Royal Armory now count Orblets still in character inventories, not just the Storage Chest',
      'Royal Guardian dashboard alerts: outpost lists no longer overflow the tooltip, and worker/PTS counts sit in their own aligned column'
    ]
  },
  {
    'ver': '3.3.79',
    'gameVer': '2.3.530',
    'date': '10/09/2026',
    'features': [
      'Pages should now load faster both for desktop and mobile'
    ],
    'fixes': [
      'Extra Dust, Extra Bones and Extra Tachyons: the alchemy bubble bonus now uses the Windwalker, Deathbringer and Arcane Cultist bubbles instead of the talent point bubbles, which inflated the numbers'
    ]
  },
  {
    'ver': '3.3.78',
    'gameVer': '2.3.530',
    'date': '09/09/2026',
    'features': [],
    'fixes': [
      'Spelunking: the upgrade optimizer never offered Manic POW or Amber-Track, so its plans left out two real upgrades',
      'Slab: Unrealistic greenstacks now also covers items reported by players: Crude and Eco Friendly Oil, Dense Water, Cranberry Jam, Small and Decent EXP Potion, pearls, Gems, time candies, Giftmas foods, Sub Class Swap Token, Post Office Box Reseto, Googley Eyes, Dootjat Eye, Anvil Tabs 4 to 6, Smolderin Card Pack and the other event boxes'
    ]
  },
  {
    'ver': '3.3.77',
    'gameVer': '2.3.530',
    'date': '08/09/2026',
    'features': [
      'Dashboard: the Finished Plots threshold is now set in hours instead of days. Your current setting carries over',
      'Dashboard: World 7 timers now include an Overstim level up countdown. The tooltip shows the meter, plus any levels waiting to apply the next time you open Spelunking',
      'Slab: new Unrealistic greenstacks tab for items nobody can reasonably reach 10M of: one off quest items, shop items with a stock of 1 to 30 a day, gem shop only items, event boxes, and boss key drops. The list was checked against 3,600 uploaded profiles, so anything real players have actually greenstacked stays in the count'
    ],
    'fixes': [
      'Dashboard: unchecking Stamp Reducer now hides its alert, without having to turn off Atom Collider',
      'Pets: Tokens Available now counts both Pet Bonus Tokens instead of capping at one',
      'Dashboard: Finished Plots skipped locked plots. Locking only freezes a plot\'s crop type, so those plots stall like any other',
      'Farming: a locked plot no longer shows a crop evolution chance, since locking stops evolution',
      'Farming: the Land Rank optimizer found nothing for the All category while no crop was growing. Land ranks are permanent, so the plan no longer depends on what is planted right now',
      'Free pet: the claim timer read a timestamp the game deliberately stores days behind the real claim, so it was stuck on "Go claim!" or showed a date months in the past. It now counts down the real 23 hour window',
      'Talent bonuses taken from the best character on your account now follow the 2.3.530 rules for bonus talent levels. Most visible in the Spelunking shop, where upgrade costs read a few percent under the real price',
      'Slab: Missing greenstacks and the greenstack total no longer include items you can never greenstack, such as NPC tokens, talent point tabs and unobtainable items, so 100% is reachable',
      'Spelunking: the Full Stamina alert never fired on some accounts, and the same count made Overstim Rate say nobody was at max. The game tops characters up to a cap it takes from its own cached bonuses, which lags behind an overstim stack or artifact upgrade, so idle characters sat a point or two under the real max forever',
      'Dashboard: the Royal Guardian shared resource alert no longer flags an outpost with no other resource in range, since there is nowhere to move the spare connection to'
    ]
  },
  {
    'ver': '3.3.76',
    'gameVer': '2.3.530',
    'date': '07/09/2026',
    'features': [
      'World 7 tasks and merits: the task board now covers Wavey Wayne\'s tasks and the five World 7 merit upgrades',
      'Sushi Station: new Combo Meter card showing your best combo and the permanent Bucks multiplier it earns',
      'Bundles: new Pet Mart tab with all 18 pet packs, each showing the pet it grants, its price, gems and pet crystals',
      'Wiki: Pet Mart packs now have their own pages, listed apart from the gem shop bundles, each showing the version it arrived in'
    ],
    'fixes': [
      'World 7 merits now count toward Spelunking power and stamina, research points, Minehead currency and Shimmerfin mob respawn',
      'Royal Guardian: Greater Education now boosts outpost rank EXP, and Glorified outposts double the boosted rate',
      'Spelunking: Amber Supply Swap now reads 15x amber and 10x fewer drops, matching this patch\'s rebalance',
      'Spelunking: the Glowfish companion now adds its max stamina',
      'Royal Guardian: maxed armory and orblet market upgrades now say "Maxed" in place of the cost, matching the other class specific pages',
      'Royal Guardian\'s page is now called Royal Armory, matching the skill name like the other class specific pages. Old links still work',
      'Lab: souped up tubes went to the wrong characters. The bonus follows the order of who is idling in the lab, so characters could show a shorter line than they have in game and leave connected nodes looking inactive',
      'Spelunking: Overstim Rate showed 0 whenever your max stamina had gone up, like from the new World 7 merit. It now counts every character, since a character below max only has to fill that stamina before it feeds overstim again',
    ]
  },
  {
    'ver': '3.3.75',
    'gameVer': '2.3.527',
    'date': '06/09/2026',
    'features': [
      'Construction: Optimize now comes back with several plans instead of one - a handful of swaps up to the full board - and shows what each is worth, so you can take most of the gain without dragging cogs around all day',
      <Typography component={'span'}>New tool: <Link href={'/tools/wardrobe'}>Wardrobe</Link>. Dress a character in any hat, weapon, cape, costume, trophy, nametag or companion and watch it move the way the game draws it, with shareable links and PNG download</Typography>,
      'Cooking: new Ribbons tab with your total, highest and lowest ribbon ranks, the contents of your ribbon shelf, and what every rank from 1 to 25 is worth as a meal multiplier',
      'Cooking Mastery: added a time until next level',
      'Royal Guardian: armory upgrades now show their shelf number and the total armory levels that unlock that shelf',
      'Royal Guardian: Glorified outposts are marked with a green border, and grouping by world shows how many outposts you own in each world (21 / 22), so a map you never claimed stands out'
    ],
    'fixes': [
      'Royal Guardian: picking a world on the Outposts tab changed the Support Camp and Savage Stronghold counts above it, which read like account totals. Those now always show the allowance, and per world usage stays in the world headers',
      'With an ad blocker on, leaving the home page left a blank screen until you refreshed',
      'Slab: the four dungeon tier 4 armor pieces were listed as unobtainable, so they never showed up as missing',
      'Lab: jewel tooltips showed a broken multiplier once Spelunker Obol boosted them, like a 1.25.6x meal bonus instead of 1.256x'
    ]
  },
  {
    'ver': '3.3.74',
    'gameVer': '2.3.527',
    'date': '04/09/2026',
    'features': [
      'Dashboard: new option in Configure alerts (Character tab) to hide characters that have no alerts, leaving only the ones that need attention'
    ],
    'fixes': [
      'Royal Guardian talents showed the account-wide added levels on top of every talent, which the game only grants up to your Talent Reattainment armory upgrade - so talents you put a single point into read as if they had hundreds, and every bonus they feed was too high',
      'Characters: "Total Points Spent" on the talents tab counted added levels as points you had invested'
    ]
  },
  {
    'ver': '3.3.73',
    'gameVer': '2.3.527',
    'date': '02/09/2026',
    'features': [
      'Dashboard: Royal Guardian alerts now name each map\'s world and the monster or resource found there, so you can place a map without knowing its name by heart',
      'Dashboard: three new Royal Guardian alerts for units doing nothing - Workers an outpost no longer needs to empty its resource in time, Workers left on an outpost whose resources are all spent, and two outposts sharing a resource only one of them needs. Traders in those slots earn Trade rank EXP instead'
    ],
    'fixes': [
      'Royal Guardian: outpost rank bars showed a time to next rank that ignored how many units feed the bar, so it was several times too long with a full outpost, and showed a countdown at all for a bar with no unit on it',
      'Dashboard: the three new Royal Guardian unit alerts did not name the world of each map or show its monster icon, unlike every other Royal Guardian alert'
    ]
  },
  {
    'ver': '3.3.72',
    'gameVer': '2.3.527',
    'date': '01/09/2026',
    'features': [
      'Royal Guardian: the armory Upgrade Optimizer can now work out your resource per hour from your outposts and the nodes it collects from, instead of asking you to type it in',
      'Dashboard: new alert for when you have not registered for the current Raid, next to the existing Pet Tournament one'
    ],
    'fixes': [
      'Royal Guardian: outpost node fill times ignored node levels, so a node looked like it would last up to 2.5x longer than it does, and support camps showed a fill time even though they never drain their node',
      'Royal Guardian: the Set RPH dialog listed a resource the armory never charges, and showed the wrong icon next to every resource',
      'Dashboard: the better class-specific ring alert scored a ring on both its stats at once, so an Arcane Cultist ring could win on accuracy alone. You can now pick which stats count, and ring and weapon alerts say which bag the item is in',
      'Upgrade Optimizer: the recommended sequence priced purchases with Masterclass cost reductions you had already used up, showing Royal Guardian armory and Clam Work upgrades as much as 5x cheaper than the game charges',
      'Pets: upgraded pets were still counted at their base bonus in a few places. Rift Hivemind+ now gives its full 75% prisma multi, which was holding back Cooking Speed and Fire Speed on every prisma bubble, plus Rift Spooker+ its 4x Cooking Mastery EXP and Bloque+ its 30% Skill EXP',
      'Dashboard: the Royal Guardian idle units alert counted towns, minigame screens and other maps that can never hold an outpost as maps left to clear, so it kept firing for worlds you had fully claimed',
      'Free pet: the claim timer was reading the wrong timestamp, so it was stuck on "Go claim!" and its dashboard alert never cleared. It now counts down the real 23 hour window',
      'Upgrade Optimizer: steps past your daily Masterclass discount were priced up to 5x too high with nothing saying why. Discounted steps are now marked, and the reductions field tracks your live count. Royal Guardian gets the field too'
    ]
  },
  {
    'ver': '3.3.71',
    'gameVer': '2.3.527',
    'date': '31/08/2026',
    'features': [],
    'fixes': [
      'Cooking: the NMLB Proc Queue ignored the Sacred Methods bundle - it now shows up for bundle owners without the jade upgrade, and counts the extra levels it grants, which all land on the same meal',
      'Cooking: No Meal Left Behind skipped meals below level 6, hiding the low meals it actually targets first'
    ]
  },
  {
    'ver': '3.3.70',
    'gameVer': '2.3.527',
    'date': '30/08/2026',
    'features': [
      'Event Shop: the five new Cropfall collection items are in, and their bonuses now apply across the site. Fishmaxxing boosts Poppy\'s fish and cuts her upgrade costs, Dough Roller doubles meal speed, Bejeweled Ladle adds Cooking Mastery PTS and Boat Discount cuts sailing upgrade costs',
      'Coral Reef: the new Aegean Coral tier is in, and its bonus now feeds Minehead damage and Minehead currency per hour',
      'Pets: Verminous is in, with its Gold Food bonus applied to every character',
      'Royal Guardian: armory upgrade costs follow this patch\'s 10-30% reduction, and the Upgrade Optimizer prices against the new costs'
    ],
    'fixes': [
      'Dashboard: the Royal Guardian unspent PTS alert now counts each outpost on its own instead of the account total, and names the outposts that have enough to spend',
      'Dashboard: outposts with no resource in range are no longer reported as unwired',
      'Dashboard: the idle units alert now shows a militia icon, and stays quiet when their world has no map left to clear',
      'Dashboard: the Restock Locked alert now explains that it goes away once you buy Resource Replenish',
      'Royal Guardian: Resource Replenish was missing its collection rate bonus to every outpost, matching the game fix',
      'Royal Guardian: Outpost Glorification now doubles rank EXP as intended, matching the game fix',
      'Summoning: the Verminous bundle was not counted in winner bonuses',
      'Coral Reef: the Aegean Coral tier listed the wrong monster as its source, and its bonus text showed a stray character'
    ]
  },
  {
    'ver': '3.3.69',
    'gameVer': '2.3.525',
    'date': '29/08/2026',
    'features': [
      'Royal Guardian: a new page for the masterclass, with tabs for Armory, Outposts, Resources, Upgrade Optimizer, Royal Statues and Orblet Market',
      'Royal Guardian: outposts can be viewed as a kingdom map showing which resource each one is connected to, or as cards. Empty resources are dimmed so you can see at a glance which outposts are collecting nothing',
      'Royal Guardian is now a full class on the site, with its own characters, talents and build pages',
      'Dashboard: new Royal Guardian alerts for outposts on an empty resource, outposts with nothing connected, idle support camps, unspent PTS, maps ready to claim, idle units and the daily resource refill, plus a timer for when your connected resources run out',
      'Wiki: a new section covering everything in the game. Search or browse items, monsters, NPCs, worlds, classes, talents, achievements, pets, bundles, bubbles and vials, and each page shows what drops it, what it crafts into, who wants it and where to find it',
      'Pets: companions upgraded at Pet Mart+ now show their upgraded bonus and a Pet Mart+ tag, and every bonus on the site uses the upgraded value',
      'Spelunking: the Exiled Throne chapter, Manic Mode, Overstim stacks and the new shop upgrades are in. The page now also shows your spelunking efficiency, overstim stack and whether Manic Mode is on',
      'Research: the third grid is now shown',
      'Research: added your research level with EXP progress, and how long until the next level, both normally and with Research Registrant',
      'Statues: each statue tooltip now shows its Statue Flair multiplier to statue EXP',
      'Tome: added Total Royal Statue LV, Royal Guardian Outposts Built and Total Resource Grade',
      'Killroy: the schedule now highlights monsters with under 100 kills, so you can spot equinox challenge opportunities months ahead',
      'Active Stuff Calculator: new Orblets section for Royal Guardians, showing how many orblets you gained and your rate per hour and per day',
      'Divinity: new Styles tab showing which characters use each meditation style, without hovering every god card',
      'Task Board: Merits, Tasks, Task Unlocks and Achievements can now hide completed entries. Achievements also shows how many you have per world and overall, and Tasks shows your total task levels',
      'Legend Talents: talents affected by the Legendary Yellow, Red, Brown and Green Fever now show which fever raises their max level and by how much, and can be filtered by colour',
      'Dashboard: clicking an alert now opens the alert configuration on that alert\'s own setting, instead of having to find it in the list'
    ],
    'fixes': [
      'Royal Guardian: the Royal Marble armory upgrade showed a placeholder instead of its drop chance. It now shows the real 1 in N chance to drop Marble',
      'Damage and drop rate now include the Royal Statue bonuses, the Graded Rate talent, the Royal Guardian family bonus, the new Magician Grub pet and the Fire Hardhat spelunking upgrade',
      'Kangaroo: Poppy\'s fish gain was missing its Meritocracy vote bonus, so it read lower than in game',
      'Equinox: the bar fill requirement is no longer rounded, and now includes the Farmer Joe armory upgrade',
      'Pets: the free pet claim timer is now daily instead of weekly',
      'Minehead: Glimbo trade costs used the wrong discount floor once trades got expensive',
      'Gallery and Sailing: RIP Tide and Glimbo were not counting their Pet Mart+ upgrade',
      'Arcade: the two upgrades added this patch now show the correct cost',
      'Sushi: the tier list comes from game data instead of a fixed cap, so new tiers show up on their own',
      'Game images no longer use pixelated rendering, which was distorting some sprites',
      'Tome: the score now matches the game exactly. Star talent points and statue levels are read from your active character, locked talents no longer subtract from talent max levels, and delivery boxes are rounded the way the game rounds them',
      'Dashboard: Clickers timers now share one cutoff. Anything over a year away shows "A long time" with the exact date on hover, instead of some timers counting down for thousands of days',
      'Stamps: the Out of reach filter now covers equipment stamps too, so gear stamps you can\'t afford even at max reduction hide with it. The Equipments filter keeps showing the ones you can still reach'
    ]
  },
  {
    'ver': '3.3.68',
    'gameVer': '2.3.523',
    'date': '28/08/2026',
    'features': [],
    'fixes': [
      'Stamps: Potion Stamp is no longer treated as an equipment stamp, so the Equipments filter stops hiding it. Its cost is now checked against your stored food instead of that food\'s craft materials'
    ]
  },
  {
    'ver': '3.3.67',
    'gameVer': '2.3.523',
    'date': '25/08/2026',
    'features': [
      'Quests: a new Hide completed toggle hides every NPC whose quests you have already finished',
      'Dashboard: refinery salt alerts now carry an icon showing which one fired: rank up, room to rank up, salt deficit, or missing materials'
    ],
    'fixes': [
      'Speedrun: the portal list counted maps that have no portal, portals that cost no kills, and two unreleased maps. All of them are gone, so the totals now match what a run can actually score',
      'Speedrun: the Emperor\'s portal payout follows Kattlekruk\'s difficulty rather than its own, which is what the game does',
      'Dashboard: the W2 weekly boss alert is now two separate alerts, one for the daily fight and one for the weekly trophy that stops once you\'ve beaten 5 skulls'
    ]
  },
  {
    'ver': '3.3.66',
    'gameVer': '2.3.523',
    'date': '24/08/2026',
    'features': [
      'Dashboard: a new character alert lists carry capacity bags that aren\'t at their max tier yet'
    ],
    'fixes': [
      'The Jars: rupie value was missing the Cavernicus upgrade from Crystal Glunko Cove, so it read lower than in game'
    ]
  },
  {
    'ver': '3.3.65',
    'gameVer': '2.3.523',
    'date': '23/08/2026',
    'features': [
      'Dashboard: a new alert tells you when you can afford the Minehead mine currency upgrades - Miney Farmey I, Miney Farmey II and Miney Damagey Synergy',
      "Dashboard: a new character alert reminds you which characters haven't done the Picnic Stowaway daily quest today",
      'Dashboard: the refinery materials alert can now warn you a set number of hours before a salt runs out, instead of only once it has already stalled. Set the lead time in the alert settings',
      'Killroy: permanent upgrades now show the next level worth stopping at and the bonus it gives, with an info icon listing every breakpoint up to 99% of the cap',
      'Dashboard: a new alert reminds you to wish on the Glimmerwick Candle each day, and shows how many wishes are left until the Top 0.1% Nametag is guaranteed',
      'Dashboard: a new alert lists the alchemy p2w cauldron and liquid upgrades you can afford, with the level and coin cost of each',
      "Dashboard: new alerts for the Arcanist weapon and ring drops left today, and for the Top of the Mornin' kills left today",
      'Dashboard: the Printer atoms alert can now exclude every refinery salt material, so the mats you park in the printer for the refinery stop setting it off',
      'Refinery: a new salt chain table shows what each salt produces and consumes per hour, its balance, and the highest rank it can reach without starving the salt before it',
      'Dashboard: a new alert warns when a salt is at or past the rank the previous salt can keep fuelled. It can also tell you which salts still have room to rank up',
      'Dashboard: a new timer counts down to the server weekly reset, the one that rolls the weekly bosses, jewel spinner, chip repo and exotic market',
      'Dashboard: the daily and weekly reset timers now show the exact reset date and time in their tooltip',
      'Worship: a new Total Max Waves card on the Totems tab sums your best wave across every totem',
      'Dashboard: a new alert shows how many Blinding Lanterns you can still use today, out of the daily cap of 12',
      'Dashboard: a new alert tells you when you have enough pearls for a Clamworks worker class promotion',
      'Spelunking: upgrades with a level cap now show the total amber needed to max them, along with a total for each section',
      'Dashboard: a new World 3 timer counts down to the next construction flag finishing',
      'Dashboard: new alerts for talents that still have points to spend, and for maxed talents a Talent Book Library book can raise further. Each lists the talents and the level they can reach, so you no longer have to open every character tab to find them',
      'Dashboard: a new alert tells you when you own enough of a golden food to rank it up on the beanstalk',
      'Islands: the trash island page now shows how much garbage is waiting to be collected, and a new dashboard alert warns you before it reaches the 100 cap where the rest is lost',
      'Pets: tick pets you do not own yet and the whole site counts them as owned, so you can see what their bonuses would be worth before farming for them. A banner shows while the simulation is on',
      'Farming: a new Rank Optimizer tab plans how to spend your unspent land rank points, with a category for each thing the ranks boost. It tells you when a category is already at its in game cap and the points would buy nothing',
      'Dashboard: the Equinox Food Lust alert now takes a stacks threshold, so it can remind you at any number of stacks instead of only once it is maxed',
      'Tools: a new Bone Joe Calculator shows what Bone Joe Pickles and the three monster HP prayers do to each miniboss, and how many pickles every character can carry and still one shot them. Flip Apply to characters to price them off your own setup instead',
      'Pinned pages: export your pins to a file and import them on another device or after clearing your browser data, so you no longer have to pin everything again from scratch',
      'God Planner: a new Bonus Calculator shows what a Minor Link Bonus is worth on any character, and how many Divinity, BIG P or Coral Kid levels a target still needs',
      'God Planner: planned links now show the bonus each god gives, whether it is already linked, and which link a swap would spend. An Elemental Sorcerer holds two gods'
    ],
    'fixes': [
      'God Planner: the minor link bonuses left out the Coral Kid divinity upgrade, so every number on the page was too low',
      'Refinery: auto refine was shown as a percentage, so it read 0% or 0.01%. It is an on/off toggle in game and now says On or Off',
      'Bubba: upgrade descriptions showed a stray "@" where the game puts a line break',
      'Clamworks: the 9th promotion compensation showed a raw placeholder instead of its Class EXP multiplier',
      'Quests: quests you re-opened to reclaim their reward, and the Promotheus class quest after a Complete Class Redo, no longer show as unfinished on the quest tracker'
    ]
  },
  {
    'ver': '3.3.64',
    'gameVer': '2.3.523',
    'date': '22/08/2026',
    'features': [
      'Clam Work: a new Upgrade Optimizer tab picks the next upgrades to buy, either for pearl gain or for cost reduction. The page also shows pearl value, black pearl value, clam mobs and clam HP for a chosen character, with a multikill you can override',
      'Active Stuff Calculator: the pets section now tracks breedability progress alongside shiny progress, with gain per minute and per hour',
      'Dashboard: the closest salt timer can now be narrowed to specific salts, so you can track only the ones you care about',
      'Cooking: the NMLB sort now lists the upcoming No Meal Left Behind procs in order, showing which meal each free level lands on and the ladles it saves. A meal that lags behind takes several procs in a row before anything else is touched',
      'Speedrun page for Voidwalkers: portal highscore and the bonuses it feeds, every portal grouped by world with kill costs and your clear times, and a breakdown of what drives your portal progress.',
      'Sushi Station: new Spark Multi and Overtuned Multi cards, each with a breakdown of how fast it grows and the next three breakpoints with time estimates',
      'Traps: a new Shiny line shows your shiny critter multiplier and how many shinies land per drop, with a breakdown of every source feeding it and the resulting chance for each critter. The Collect as picker now lists your characters instead of Hunter and Non Hunter, and it drives both the collect rates and the shiny numbers',
      'Dashboard: a new alert shows whether Zenith Cluster Farming is on or off. Pick the state you want to be told about, or both to always see the current one'
    ],
    'fixes': [
      'Cooking: the meal filter showed a "max each" ladle figure and told you to withdraw that much per meal. A ladle stack is spent in full when you use it, so that over-pulled on every meal except the priciest. Removed: use the figure on each meal card',
      'Prayers: for characters with no prayers equipped, only the first of the three "no prayers equipped" superbits was counted, so every prayer bonus they grant was paid at a fifth instead of up to three fifths. This fed through to Accuracy, Defence and Damage',
      'Equipment: keychains with an upgrade stone lost their own Defence and Weapon Power, counting for less than they do in game',
      'Equipment: the Silkrode chips were doubling the base stats of an item as well as its extra bonus. In game they only double the extra bonus',
      'Defence was rounded at the wrong point in the calculation, landing a few hundred above the in-game value',
      "Talents: account-wide talent bonuses were read from the highest-level character of that talent's own class. The game checks every character regardless of class, so a talent that appears on several class pages, like The Family Guy, could be read off the wrong one. This affects skill EXP, class EXP, drop rate, cash multiplier and AFK gains",
      'Talents: added levels were counted in two places the game leaves them out: talents whose level sits in a range the game excludes, and the second bonus line of a talent. Both read higher than in game',
      'Dashboard: the syphon charge timer now turns red when the charge is full, instead of quietly showing "Full" in plain text',
      'Multikill: the base rate left out onyx statues and read the wrong stamp, and the per tier rate left out the sneaking mini boss deathnote page, measurements, cards, star signs and the card set. From World 6 onwards the game also runs both through a diminishing curve and counts overkill tiers in steps of 5 instead of 2, so multikill totals there read around ten times too high',
      'Kill Per Kill read far above the in-game value. The three skull talents stop counting from World 6, the world bonus for World 5 and up was missing, and the family, voting, lab, companion and equipment multipliers, along with several flat sources, were never added',
      'Damage: the +% Total Damage Multiplier family bonus was read from your highest level Elemental Sorcerer instead of your highest level Arcane Cultist',
      'Kill Per Kill: Nobisect doubling every kill now also counts when that god comes from a pocket divinity, from the World 7 chosen god, or from an Elemental Sorcerer second link',
      'Stamps: material costs now round the same way the game does, so cheap stamps no longer read one material above the in-game price',
      'Sigils: every sigil bonus now includes the meritocracy multiplier, which the game applies and the site was leaving out',
      'Worship: the "First to full" card skipped characters that were already fully charged, naming someone still charging instead',
      'Gaming: the Palette final bonus was multiplied by the painter legend talent, which the game only applies to each colour, level up chances were capped at "1 in 1", and locked colours showed an unlock chance even when they were nowhere near a colour you own',
      'Library: the Library Checkouts superbit was read from your best gamer, while the game uses the character you last played, so books arrived early and the book count could read one ahead. The 16, 18 and 20 book breakpoints also subtracted time that had already been turned into books, which hid them',
      'Bubbles: the efficiency threshold never showed a target level for hard capped bubbles like Roid Ragin and Big Meaty Claws. They now show your current level next to the level that reaches your chosen threshold, the same as every other bubble'
    ]
  },
  {
    'ver': '3.3.63',
    'gameVer': '2.3.523',
    'date': '20/08/2026',
    'features': [
      'Cooking: the meal list can now be narrowed down to the cheapest meals to upgrade, with a readout of how many ladles that takes per meal and in total. A new Book Order toggle lists the filtered meals in cooking book order',
      'Construction: hovering a slot with a flag in it now shows how long until that flag unlocks, following along as you step through an optimized board'
    ],
    'fixes': [
      'Dashboard & Dungeons: the Happy Hour timer was off by your timezone offset every Thursday, and stopped counting down after the last Happy Hour of the week',
      'Coral Reef: each Dancing Coral now shows which shrine it raises the max level of and what that shrine does, plus its bonus per shrine level. Corals 4 through 9 were also named wrong',
      "Tesseract: the Rollin' Tundra map showed the wrong tachyon type and a far higher amount per drop than it actually gives",
      'Rift: Skill Mastery listed the Smithing, Alchemy and Construction bonuses on the wrong tier, left out the Lv. 150 and Lv. 200 tiers, and showed bonuses for Research, which has none. Locked bonuses now show the level they unlock at',
      'Card Search: Chopping, Fishing, Catching, Trapping and Worship cards were not counted as passive from Skill Mastery, so they never got the (P) mark and Hide Passive Cards left them on screen',
      '3D Printer: the Skill Mastery printer bonus was dropped entirely at rift 15 and below',
      'Bubbles: prisma bubble bonuses were rounded before the prisma multiplier was applied, showing slightly less than the real in-game value',
      'AFK Gains showed a flat 1% for characters parked at a monument or with no AFK target. The game has no AFK rate for those, so it now shows N/A with the reason, and Kills Per Hour no longer scales by that fake 1%',
      'Material Tracker: an imported list was lost on refresh, since the import was never saved',
      'Research: the "Magnifiers" count actually included your Optical Monocles and Kaleidoscopes, since that\'s how the game stores it. It\'s now labelled "Total Lenses", with separate counts for Magnifying Glasses, Optical Monocles and Kaleidoscopes',
      'Dashboard: while a random event was running, the tile showed that event\'s icon and name next to a countdown to the following event. Both now refer to the same upcoming event',
      'Refinery: the cycle time breakdown showed the Polymer Refinery bonus 100x too large and listed a Companion bonus that is not part of cycle speed',
      'Copy buttons could silently copy nothing, and some still reported success. They now fall back to a second copy method when the browser blocks clipboard access, and show an error when the copy really fails',
      'Star Signs: bonuses with a decimal value showed a stray ".{" after the number, such as Blue Hedgehog\'s Ring Drop',
      'Sneaking: the max level shown for Charms left out the +100 from the Equinox challenge reward',
      'Cash Multiplier left out both Sushi Station extra coin bonuses, showing 1.68x lower than the real value',
      'Drop Rate was missing Mama Troll, Crystal Glunko and several other bonuses',
      'Drop Rate: passive card bonuses ignored their in-game caps',
      'Class EXP multi was missing the Tobiko Temaki sushi bonus, showing 1.25x lower than the real value',
      'Spelunking: Amber gain counted the Litterfish card once instead of twice, missing most of its bonus',
      'Star Talent Points: passive card bonuses ignored their in-game caps',
      'Coral Reef: the Coral Kid Divinity upgrade showed a hugely inflated Minor Link multiplier, such as 6.65x instead of 2.08x',
      'Divinity: an Elemental Sorcerer\'s second linked deity left out the Coral Kid upgrade, showing a lower minor bonus than the real value',
      'Stamps: turning off the Equipments legend toggle only hid stamps whose equipment you could already afford to craft. It now hides every stamp that needs a crafted equipment',
      'Compass: Knockoff Compass and the dust Hoarding upgrades showed a blank number instead of their total bonus. Knockoff Compass now shows the real discount, which is lower than its raw bonus',
      'Killroy: the weekly schedule showed World 5 monsters for accounts that have not reached World 5 yet'
    ]
  },
  {
    'ver': '3.3.62',
    'gameVer': '2.3.523',
    'date': '19/08/2026',
    'features': [
      'The Jars: each jar now shows how many you are holding and of which tiers, plus a Total quantity card counting every jar as its tier 1 equivalent',
      'Upgrade Optimizer: new "Split by resource" option groups the recommended sequence by tachyon, dust or bone type, so you can work through one material at a time',
      'Builds: authors can now mark which talents to spend Super Talent points on, shown with the in-game golden border'
    ],
    'fixes': [
      'Upgrade Optimizer: the recommended sequence only considered upgrades that were already unlocked when it started, so it kept buying more of a weak upgrade while a stronger one came into range along the way. Upgrades that unlock as you buy now appear, marked with how many purchases they need first',
      'Upgrade Optimizer: Tesseract, Compass and Grimoire now account for Hoarding upgrades, which scale with how much of a resource you are holding. Spending lowers that bonus, so the optimizer no longer recommends purchases that would drop your stats',
      'Upgrade Optimizer: upgrades now show the gross gain, what Hoarding takes off it and the net result, plus how long the stash takes to farm back. When holding beats every purchase you can afford, the page says to build your stash up instead of showing an empty list',
      'Traps: collect rates were rounded down to a whole multiplier, so anything under 200% showed as 100% and every critter total was under-counted',
      'Characters: star sign panels were sized to their own text, so a character with shorter bonuses got a narrower panel than the rest. They are all the same width now'
    ]
  },
  {
    'ver': '3.3.61',
    'gameVer': '2.3.523',
    'date': '18/08/2026',
    'features': [
      'Dashboard: new World 6 timer counting down to the next fully grown crop',
      'Dashboard: new alert when a character has an empty gear slot. Weapon and armor are checked by default, amulet and rings are optional',
      'Dashboard: new alert when you have exalted stamps from the compass that you have not applied yet',
      'Leaderboards: new Total Villager Exp/hr board, adding up every villager instead of only your best one',
      'Stamps: stamp tooltips now show the minimum stamp reducer % needed to afford the next upgrade',
      'Stamps: new "Out of reach" legend filter to hide stamps that no reduction can unlock',
      'Quests: the page now shows how many unique quests you have completed across the account, the number QUEST KAPOW! and QUEST CHUNGUS scale off'
    ],
    'fixes': [
      'Item Planner: materials you are still short on vanished from the missing list when "Include Equipped Items" was on and you already owned one of the crafted parts',
      'Weekly Bosses: the quest task showed each character\'s own quest count instead of the account-wide unique total the game uses',
      "Dashboard: Poppy's Fisheroo Reset and Greatest Catch timers could sit on the same value for days. They now count the fish banked up since your last visit, so they match what you actually have when you open her",
      'Poppy: the Fish and Tars counters left out everything banked up since your last visit, so both read low',
      'Gem Shop: items without a priority tier vanished when filtering by S/A/B/C. They now show under a new "Unranked" filter',
      'Breeding: a pet at Breedability level 9 kept counting down to a level 10 that does not exist in game. It now shows Maxed!',
      'Breeding: the "To level X" estimate on pet cards was too high, and the level box accepted levels above the max',
      'Stamps: a stamp could ignore the legend filters and stay on screen even with every type switched off'
    ]
  },
  {
    'ver': '3.3.60',
    'gameVer': '2.3.523',
    'date': '16/08/2026',
    'features': [],
    'fixes': [
      "Compass: two upgrades were missing from the Upgrades page - Stop Drop and Roll and Grumblo's Guarantee",
      'Farming: Night Market future requirements showed several levels added together instead of the next one, making the bean cost look like a huge jump'
    ]
  },
  {
    'ver': '3.3.59',
    'gameVer': '2.3.523',
    'date': '14/08/2026',
    'features': [
      'Farming: each plot now shows roughly how long its next OG will take, so a tiny percentage like 0.002% tells you something',
      'Dashboard: new optional alert for plots that will not double again any time soon - they earn nothing until you collect them'
    ],
    'fixes': [
      'Breeding: the egg power range was too high - the Curviture of the Paw bonus was counted twice over, and it is now taken from your best Wind Walker for that talent, as the game does',
      'Sneaking: Pristine Charms sitting in your inventory showed a broken image with no name or description',
      'Sneaking: a weapon past level 110 showed an Infinity stat instead of its real value',
      'Quests: five NPCs were missing from the page entirely - Obol Altar, Nebula Neddy, Lava Larry, Spirit Sungmin and Zenelith',
      'Quests: a quest you are still on lost its character marker if you had already finished a later quest from the same NPC',
      "Quests: Scripticus was missing his first quest, so his list showed 12 of 13",
      'Quests: an NPC now turns green once every selected character has finished its final quest, instead of staying orange forever over an early quest that can no longer be started',
      'Monuments: the AFK hours breakdown stopped at 10 characters',
      'Weekly Boss: the action list fell back to 10 characters when no save was loaded'
    ]
  },
  {
    'ver': '3.3.58',
    'gameVer': '2.3.523',
    'date': '12/08/2026',
    'features': [
      'Every page is now viewable without signing in, showing the full game data with your progress at zero. Getting there meant reworking how the site reads your save, which also fixed values that were missing or wrong while signed in'
    ],
    'fixes': [
      'Logging out no longer sends you back to the homepage - you stay on the page you were on, with your numbers at zero',
      'Colosseum: the table listed nothing until you had a score - it now shows all six arenas',
      'Shrines: a shrine you have not built yet showed a bonus it does not give, and an unbuilt Crystal Shrine inflated the shrine EXP bonus on every other shrine'
    ]
  },
  {
    'ver': '3.3.57',
    'gameVer': '2.3.523',
    'date': '05/08/2026',
    'features': [
      'Pinned Pages: each entry now shows the icon of the page it links to',
      'Pinned Pages: entries are real links, so middle click or right click opens them in a new tab or window',
      'Buildings: new "Hide maxed buildings" toggle',
      'Vials: the vial bonus now has a breakdown showing every source that feeds into it',
      'Dashboard: the shimmer trial alert now shows this week\'s challenge in its tooltip',
      'Dashboard: new alert for stamps you can level with the coins you already have, with a setting for how much of your coins you are willing to spend',
      'Every page now has a proper browser tab title and description straight away, instead of only after the page finishes loading'
    ],
    'fixes': [
      'Vials: the vial bonus shown on the page was missing the Meritocracy vote bonus',
      'Research: placeholder observations that show up as "Name" / "desc" are no longer listed',
      'Statistics: the 11th character is now counted in the leaderboards and shown in the class distribution chart, and the total levels chart goes up to 18k'
    ]
  },
  {
    'ver': '3.3.56',
    'gameVer': '2.3.523',
    'date': '04/08/2026',
    'features': [
      'Construction: the page has been rebuilt around the optimizer. It is faster, finds better boards, can pull cogs and characters in from your inventory, and has a new Balanced mode that weighs build rate, player XP and flaggy rate together. Results come back as a numbered list of swaps you can step through one at a time with the board following along, cogs are named the way the game names them, off-board steps say exactly which inventory or character slot to look in, a Max chars setting caps how many characters the optimizer is allowed to put on the board, defaulting to 2 so it no longer sends your whole roster out and leaves nobody making cogs, and a new Small cogs panel points out stronger small cogs sitting unused'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.55',
    'gameVer': '2.3.523',
    'date': '02/08/2026',
    'features': [
      'Dashboard: new alert for unspent yellow and/or purple Cooking Mastery points',
      'Dashboard: new alert for unclaimed Tome ranking nametags, which reset monthly',
      'Dashboard: World 7 timers now show an insight level-up countdown per observation',
      'Dashboard: Material Tracker alerts now link to the Material Tracker page, and its config toggle points you there to set thresholds',
      'Sneaking: gemstones moved to their own tab, with a progress bar showing how close each gem is to its 10M gem cap and a tooltip with the exact current and capped bonus'
    ],
    'fixes': [
      'Material Tracker: items split across multiple stacks in the same storage or inventory now count every stack instead of only the first',
      'Golden Food: the companion source in the breakdown is now correctly named Vanillie instead of Potluck'
    ]
  },
  {
    'ver': '3.3.54',
    'gameVer': '2.3.523',
    'date': '17/07/2026',
    'features': [
      'Talents: level numbers now show 3 states — orange for points still available, default once fully maxed, and a new blue when maxed but the passive Library will still raise the cap further',
      'Minehead: Currency/hr now has a full breakdown tooltip',
      'Dashboard: the Weekly Vote and Meritocracy Vote timers now show as an error when you haven\'t voted yet',
      'Farming Market: maxed markets that can still grow via research now show a preview of their next upgrade requirements'
    ],
    'fixes': [
      'Farming Market: fixed the max level for hard-capped upgrades (Land Plots, Night Market slot 5) being extended by research bonuses they don\'t actually benefit from'
    ]
  },
  {
    'ver': '3.3.53',
    'gameVer': '2.3.523',
    'date': '03/07/2026',
    'features': [
      'Upgrade Vault: new "Vault cost reduction" card showing the total cheaper multiplier, with a source breakdown',
      'Hole Fountain: the fountain bars now show the Rubber Ducky chance and the active coin-fill multiplier',
      'Dashboard: the better class-specific weapon alert now names the exact item and its stats',
      'Dashboard: new alert for a better class-specific ring in your inventory',
      'Dashboard: new Arcade alert for unmaxed upgrades in the current shop rotation, with an optional Super (Lv 101) check',
      'Dashboard: new Pet Tournament registration reminder',
      'Pinned pages: drag to reorder them'
    ]
  },
  {
    'ver': '3.3.52',
    'gameVer': '2.3.523',
    'date': '23/06/2026',
    'features': [
      'Updated the website with version 2.3.523 (Summer Event) data and assets',
      'Pets: Pet Bonus Token support — token-applied pets give their bonus everywhere, even without owning the pet',
      'New Glowfish card and the Glowing Underbelly map'
    ],
    'fixes': [
      'Friend Bonus rescaled to the new cap, plus the new "Extra Kills" bonus type',
      'Updated Research EXP, Hat Rack, Artifact Find, Sticker odds, and Glimbo costs with the new bonuses'
    ]
  },
  {
    'ver': '3.3.51',
    'gameVer': '2.3.522',
    'date': '17/06/2026',
    'features': [
      'Updated the website with version 2.3.522 data and assets',
      'Caverns: new Cavern 18 "Crystal Glunko Cove" — gooey shapes, the Crystal & Jeweled upgrade tabs (with per-upgrade unlock requirements), and the Cove\'s Drop Rate / AFK Gains / Multikill stats'
    ],
    'fixes': [
      'Damage now includes the Crystal Glunko Cove damage upgrade',
      'Cooking Mastery EXP rate now includes the Green Water bonus'
    ]
  },
  {
    'ver': '3.3.50',
    'gameVer': '2.3.509',
    'date': '11/06/2026',
    'features': [
      'Slab: new "Greenstackable" filter showing every item that can be greenstacked, plus a "Greenstacks" card tracking stacked vs greenstackable (e.g. 189 / 769)',
      'Dashboard: the Villagers timer now lets you pick which villagers\' level-up timers to show',
      'Arcade Shop: new filters to hide maxed and super upgrades',
      'Islands: the Rando shop\'s star book now shows Acquired / Not acquired, like the Trash shop'
    ],
    'fixes': [
      'Dashboard: the World 5 statue level-up timer now shows the correct "Bravery" name'
    ]
  },
  {
    'ver': '3.3.49',
    'gameVer': '2.3.509',
    'date': '08/06/2026',
    'features': [
      'Updated the website with version 2.3.509 data and assets',
      'Cooking: new Mastery tab showing your mastery level, EXP rate (with a full breakdown), rank, purple/yellow points, and the 6 category bonuses',
      'Cooking: meals now show their Cooking Mastery node level and how much it boosts the meal\'s bonus'
    ],
    'fixes': [
      'Library: meal bonus now applies again to checkout speed/time (the meal\'s effect text changed in 2.3.509, which made the bonus read as 0)'
    ]
  },
  {
    'ver': '3.3.48',
    'gameVer': '2.3.508',
    'date': '03/06/2026',
    'features': [
      'Updated the website with version 2.3.508 data and assets',
      'Greenstacks are now permanent: the Slab and Storage pages mark greenstacked items with an indicator, and the Slab adds a "Greenstacked" count and display filter'
    ],
    'fixes': [
      'Lab "Banker Fury" bonus now counts the permanent greenstack registry instead of the live 10M+ storage count',
      'Research EXP multiplier now includes the Sharp Eye research grid bonus',
      'Stamps: "subtract green stacks" now checks affordability against materials left after the 10M reserve, not just having over 10M'
    ]
  },
  {
    'ver': '3.3.47',
    'gameVer': '2.3.507',
    'date': '29/05/2026',
    'features': [
      'Updated the website with version 2.3.507 data and assets',
      '11th character: the new character slot (unlocks at 5000 total levels) now appears in the "new character available" dashboard alert',
      'World 6 Dreadnaught Chamber: new map with the Dreadnaught Captain boss and the Abacus Frog, now tracked in the Death Note and Grimoire',
      'Alchemy: new Ship in a Bottle vial',
      'Tournament: new Nametag Replicas'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.46',
    'gameVer': '2.3.505',
    'date': '29/05/2026',
    'features': [
      <Typography>Guild Tracking is now live — I started tracking the top Legends of Idleon guilds, with snapshots taken
        every hour. Check it out under <Link
          href={'https://idleontoolbox.com/guilds'}>Guilds</Link></Typography>,
      'Browse guilds: search and sort the top guilds by rank, GP, level, or member count; pin your favorites (and your own guild) to keep them at the top',
      'Guild detail pages: this week\'s GP progress charted, with a comparison to the same point last week',
      'Guild detail pages: 30-day guild rank history',
      'Guild detail pages: a contributor leaderboard showing weekly GP, share of guild total, and lifetime GP',
      'Guild detail pages: a "Last contributed" column so guild leaders can spot inactive members at a glance',
      'Guild detail pages: roster changes — who joined and who left this week',
      'Guild Ecosystem: a zoomed-out view of the whole ecosystem — total and active guilds, weekly GP output, and member health across all of Idleon, tracked week over week',
      'Weekly GP resets every Saturday at 21:00 UTC — the guilds page shows a live countdown to the next reset, and "this week" everywhere lines up with that boundary',
      'Heads-up: data collection only started midway through last week, so "vs last week" comparisons may look inflated for now — they\'ll settle down once there\'s a full week of history to compare against'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.45',
    'gameVer': '2.3.505',
    'date': '25/05/2026',
    'features': [
      'Sneaking: symbol upgrade border now shows on character equipment slots',
      'Sneaking: redesigned per-character info card for a cleaner layout',
      'Bubba: new Mega Flesh row showing all bonuses with unlocked status and totals',
      'Kangaroo: Mega Fish moved up'
    ],
    'fixes': [
      'The Jars: "Progress per hour" schematic multiplier now correctly labeled as White Rupies (was misnamed Jars Destroyed)'
    ]
  },
  {
    'ver': '3.3.44',
    'gameVer': '2.3.505',
    'date': '24/05/2026',
    'features': [
      'The Hole: every cavern card now shows an "Opals found" counter sourced from the per-cavern opal totals',
      'The Jars: new "Total enhancing levels" card, plus a full breakdown on "Progress per hour" showing the base rate, collectible/measurement multiplier (with each contributing jar listed by name), and the jars-destroyed schematic multiplier',
      'Dashboard: new alerts for breakable layers in the Evertree and Bottomless Trench caverns (with toggle entries added via migration 52)',
      'Sailing Artifacts: new tier track on each artifact card showing all 6 tiers (Base → Transcendent) as colored bars, with the current tier label and hover tooltips describing each tier\'s bonus',
      'Active Calculator: new "Target level" input under the Exp section — shows exp required and ETA to reach any custom level, persisted to localStorage'
    ],
    'fixes': [
      'Sailing: added missing island (The Maw)'
    ]
  },
  {
    'ver': '3.3.43',
    'gameVer': '2.3.505',
    'date': '25/04/2026',
    'features': [
      'Updated the website with version 2.3.505 data and assets',
      'The Hole: 2 new Sentinel Caverns — The Fountain (cavern 16) and The Bottomless Trench (cavern 17).',
      'The Fountain: full upgrade tree for Blue and Yellow water tiers with graph and list view toggle, marbleization tiers, per-currency wallet cards, and active fountain bar timers (time to full + full cycle)',
      'The Bottomless Trench: fishing efficiency requirement, depth, and fish caught/required cards',
      'The Well: per-bucket fill rate display with golden bucket highlight when the Yellow Water "Golden Bucket Boost" upgrade is owned',
      'Engineer: schematic cap raised from 94 to 99 (5 new schematics 94–98)',
      'Bolaia studies: new "Sentinel Caverns" group covering studies for the new caverns',
      'New Bell bonus: "Coins from Fountain" surfaces automatically once cavern 16 is unlocked',
      'Tournament: new T2a/T2b/T2c companions (Bronze/Silver/Gold Champion Troll) and hats',
      'Cascading Fountain bonuses applied to: Bravery/Justice/Wisdom monument bonuses, Monument max linear time (Mogmaxing), Harp note EXP (Fine Tuning), Bolaia study rate (Skim Reading), Cosmo villager EXP (Cosmological Boost), class EXP, total damage (Swingy Surge), Orion feather rate, Poppy fish rate, Sailing treasure boost, Motherlode ore requirement, and Well bucket schematic chain',
      'Tome Rankings: new "Sort" dropdown (Default / Lowest percentile / Smallest gap to target — last option enabled when Target % is set)',
      'Tome Rankings: expanded calculator now shows the max qty needed to fully max a metric, plus the qty required to reach the global target percentile'
    ],
    'fixes': [
      'Family bonuses: growth formula now uses the level above the unlock threshold (level − x3) instead of level − 1, fixing inflated bonuses for entries that unlock past level 1',
      'Lab line width: now reads each character\'s own lab skill level instead of the lab tube character data, fixing cases where line width was computed from the wrong character'
    ]
  },
  {
    'ver': '3.3.42',
    'gameVer': '2.3.503',
    'date': '22/04/2026',
    'features': [
      'Build editor: the description is now rich-text editors — items render as real inline chips while you type',
      'Build editor: type "@" to open an inline item and talent search — keep typing to filter, ↑/↓ to navigate, Enter to insert, Esc to cancel. Backspace on a chip removes it atomically',
      'Build editor: "Insert item" button still there if you prefer picking from a dialog',
      'Build editor: supports bold (Ctrl+B or **text**), italic (Ctrl+I or *text*), bullet lists (- ), numbered lists (1. ), H3/H4 headings (### , #### ), and links',
      'Build editor: live character counter below each field, placeholder text, auto-link on paste',
      'Builds: embedded items render with icon + name chips in the published build, with full hover stats (same tooltip as the item database)'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.41',
    'gameVer': '2.3.503',
    'date': '22/04/2026',
    'features': [
      'Builds: new community-driven Builds page replaces the old hand-curated catalogue — anyone signed in can now publish, like, and share talent builds',
      'Builds: browse with class and tag filters (AND match), full-text search across titles and descriptions, sort by New or Top',
      'Build editor: class picker, per-tab talent grid, description, tags, anonymous-publish toggle, and local draft auto-save',
      'Build editor: "Use as template" on any build starts a new one pre-filled with that layout',
      'My builds: new tab groups the builds you\'ve published and the ones you\'ve liked; edit or delete your own at any time',
      'Builds: author name on published builds uses your in-game main character (or "Anonymous" if you toggle it)',
      'Builds: up to 5 tags per build'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.40',
    'gameVer': '2.3.503',
    'date': '21/04/2026',
    'features': [
      'Tome: new Rankings tab — compare your tome metrics against all Idleon Toolbox players with percentile-based rankings',
      'Tome Rankings: "Compare within" dropdown to filter by game rank brackets (TOP 0.1% through TOP 95%)',
      'Tome Rankings: sorted percentile bars with color-coded tiers, click any metric to expand calculator showing quantity, points, and what you need for the next point',
      'Tome Rankings: global "Target %" input shows the PTS gap for every metric at once',
      'Tome Rankings: "Group by" selector — group metrics by percentile tier or by customizable classification type (High Priority, Achievable, Time Gated, Luck Gated, Event Gated), saved locally',
      'Tome Rankings: search filter, "Sort by lowest" toggle, and "Hide maxed" option',
      'Dashboard: new sushi fuel timer showing countdown until fuel reaches max cap'
    ],
    'fixes': [
      'Research: observations list now includes all entries instead of stopping at the found count, locked observations shown with reduced opacity',
      'Sushi Station: knowledge section on bonuses tab now shows for undiscovered sushi too'
    ]
  },
  {
    'ver': '3.3.39',
    'gameVer': '2.3.503',
    'date': '18/04/2026',
    'features': [
      'Updated the website with version 2.3.503 data and assets',
      'Sushi Station: 5 new sushi tiers (54-58), added event shop bonus to currency multiplier',
      'New sushi bonuses applied to gallery bonus multi, research grid all-multi, sailing boat loot, and farming sticker odds',
      '3 new companions (Poppy, Wickerlight Spirit, Smoke Devil) with bonuses applied: meal multi, jade/stealth/sneaking XP, monument bonus levels. Mama Troll companion is now active'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.38',
    'gameVer': '2.3.502',
    'date': '14/04/2026',
    'features': [
      'Gem Shop: new "Past limited specials" section listing items that used to exist in the shop (Equinox Penguins, Rupie Slug, etc.) — extracted from historical game versions',
      'Equinox: challenges now show a "Requirements met" highlight on cards that are not in your active 5 but whose goal is already fulfilled',
      'The Harp (Hole cavern): new Strings row showing which in-game note each harp string slot is tuned to',
      'The Button: new dashboard alerts for insta-skip availability and task-ready states'
    ],
    'fixes': [
      'Equinox: active challenge count is now capped at 5 to match the game (previously could visually mark more than 5 as active if the "Clouds Owned" upgrade exceeded 5)',
      'The Button: skill task requirements now use the highest single-character skill level instead of the account-wide total'
    ]
  },
  {
    'ver': '3.3.37',
    'gameVer': '2.3.502',
    'date': '11/04/2026',
    'features': [
      'Updated the website with version 2.0.502 data and assets',
      'Equinox: 41 new dream challenges with Research G8 gating, new Nonstop Studies upgrade, updated fill rate with new cloud bonuses',
      'Sailing: boat frame 6 (Undead Battalion), per-boat DaveyJones bonus with Research F7',
      'Research: Nonstop Studies and Optimal Optometry bonuses added to EXP multi, kaleidoscope, and insight rates',
      'Added new cloud bonuses to ribbon bonus, exotic market, and research grid all-multi'
    ],
    'fixes': [
      'Fixed Minehead depth charges missing superbit, cloud, and jade reductions',
      'Fixed cash multi missing companion 38 coin drop multiplier',
      'Fixed capacity missing bundle bonuses',
      'Observation rolls alert now hides when all available observations are already found'
    ]
  },
  {
    'ver': '3.3.36',
    'gameVer': '2.3.501',
    'date': '08/04/2026',
    'features': [
      'New date & time preferences in Settings — choose DD/MM or MM/DD date format and 24-hour or 12-hour clock',
      'Preferences are saved automatically and apply across the entire site',
      'Consolidated the old Data page into Settings — profile management, support data, and local storage options are now all in one place'
    ],
    'fixes': [
      'Removed the standalone Data page (all functionality moved to Settings)'
    ]
  },
  {
    'ver': '3.3.35',
    'gameVer': '2.3.501',
    'date': '06/04/2026',
    'features': [
      'New "The Button" page under World 7 - track your button presses, task progress, and bonus multipliers',
      'View all 9 bonus categories with current values, per-press rates, and rotation indicator',
      'Browse upcoming tasks with auto-detected best character, pagination by cycle, and future requirement tooltips',
      'Button bonuses are now reflected across 9 parsers (research, minehead, sushi, sailing, summoning, farming, spelunking, cooking, class EXP)',
      'Companions page now shows all existing companions grouped by category (Legacy, Fallen Spirits, Shallow Waters, Exclusive, Special)'
    ],
    'fixes': [
      'Fixed Sushi Station UpgLvREQ formula (upgrade level requirements were too high)',
      'Added KillroyBonuses(5) and w7a11 card bonus to Research EXP multiplier'
    ]
  },
  {
    'ver': '3.3.34',
    'gameVer': '2.0.497',
    'date': '01/04/2026',
    'features': [
      'Split sushi shaker dashboard alerts into individual toggles (Salt, Pepper, Saffron) so you can enable/disable each one',
      'Added Grand Discovery chance to the Spelunking boss page — shows the per-cave actual chance with diminishing returns',
      'Fixed Grand Discovery chance formula (was missing Chapter Bonus and Minehead/Sushi multipliers)',
      'Moved Coral Kid Upgrades from Coral Reef (W7) to Divinity (W5) for easier navigation'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.33',
    'gameVer': '2.0.497',
    'date': '30/03/2026',
    'features': [
      'New Sushi Station page under World 7 — track your sushi collection, upgrades, and bonuses',
      'View your 120-slot sushi grid with icons, special slot effects (Hot, Cold, Milktoast), and fireplaces',
      'Browse all upgrades with icons, levels, costs, and descriptions',
      'See all "Rest of Game" bonuses with knowledge progress and XP tracking per sushi type',
      'Track your Bucks, Currency/hr, Fuel, and shaker uses (Salt, Pepper, Saffron) at a glance',
      'Dashboard alerts: get notified when fuel is full, shakers are available, or knowledge is ready to level up',
      'Sushi Station bonuses are now reflected across 15+ pages (damage, research, spelunking, farming, and more)'
    ],
    'fixes': [
      'Improved accuracy for Minehead damage (new artifact bonus) and Research grid points',
      'Added missing equipment bonus (EtcBonus 104) to damage calculations'
    ]
  },
  {
    'ver': '3.3.32',
    'gameVer': '2.0.497',
    'date': '29/03/2026',
    'features': [],
    'fixes': [
      'Updated the website with version 2.0.497 data and assets'
    ]
  },
  {
    'ver': '3.3.31',
    'gameVer': '2.0.495',
    'date': '28/03/2026',
    'features': [],
    'fixes': [
      'Improved damage calculation accuracy with numerous formula fixes',
      'Fixed lab bonus computation (jewel multiplier, spelunker obol, species count)',
      'Fixed family bonus level offset calculation',
      'Fixed refinery total levels counting too many salts',
      'Fixed boat number display in sailing'
    ]
  },
  {
    'ver': '3.3.30',
    'gameVer': '2.0.495',
    'date': '25/03/2026',
    'features': [
      'Implemented a navbar banner that appears when viewing another user’s profile',
      'Updated damage, class exp multi, cash multi and respawn rate calculation including a detailed breakdown of all sources 🚀',
      'Improved website loading speed and responsiveness'
    ],
    'fixes': [
      'Fixed bits display and notation',
      'Fixed monument cap multiplier logic',
      'Fixed a bug where quests page was displaying empty quest steps',
      'Many more small fixes and improvements to various calculations'
    ]
  },
  {
    'ver': '3.3.29',
    'gameVer': '2.0.494',
    'date': '17/03/2026',
    'features': [
      'Added free Pet Mart gems dashboard alert',
      'Added passive card filters for Spelunking and Drop Rate cards in card search',
      'Applied new upgrade vault bonuses across the website',
      'Improved tournament bracket detection and match display',
      'Updated bits multi breakdown with companion, card, sticker and vault bonuses'
    ],
    'fixes': [
      'Fixed Rat Token icon path on gaming page',
      'Fixed crystal spawn chance calculation order',
      'Fixed upgrade vault bonus calculation for new tiers',
      'Fixed Bitty Litty talent calculation to exclude super talent levels',
      'Fixed minehead research grid bonus calculations',
      'Fixed sticker bonus calculation to include event shop bonus',
      'Fixed JSON import to include companion and tournament data'
    ]
  },
  {
    'ver': '3.3.28',
    'gameVer': '2.0.493a',
    'date': '12/03/2026',
    'features': [
      'Added artifact odds display with prisma support',
      'Added monument rewards caps and scaling display',
      'Added Rat King bonus calculation to gaming page',
      'Added days left until shiny goal display on pet cards',
      'Enhanced tournament battle view with player/opponent outlines, battle legend and win probability tooltips',
      'Added missing companions filter option in companions page',
      'Added total palette levels, research and spelunking leaderboards'
    ],
    'fixes': [
      'Fixed spelunking power breakdown calculation',
      'Fixed sailing calculations',
      'Fixed missing logbooks',
      'Fixed MC reduction calculation',
      'Fixed palette bonus in atom cost calculation',
      'Fixed money calculation accuracy',
      'Fixed amber denominator in odds calculations',
      'Fixed refinery rank up time display',
      'Fixed refinery total time calculation'
    ]
  },
  {
    'ver': '3.3.27',
    'gameVer': '2.0.493a',
    'date': '07/03/2026',
    'features': [
      'Updated the website with version 2.0.493a data and assets'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.26',
    'gameVer': '2.0.493',
    'date': '02/03/2026',
    'features': [
      'Updated the website with version 2.0.493 data and assets'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.25',
    'gameVer': '2.0.492',
    'date': '24/02/2026',
    'features': [
      'Updated the website with version 2.0.492 assets',
      'Added Tournament page under Account -> Misc with Companions, matches and leaderboards',
      'Added Minehead page under Account -> World 7 with Opponents and Upgrades',
      'Added Glimbo page under Account -> World 7 to track Glimbo trades and bonuses',
      'Added Stickers tab in Farming page to track sticker bonuses and odds',
      'Added missing tome bonuses to the tome page'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.24',
    'gameVer': '2.0.492',
    'date': '20/02/2026',
    'features': [
      'Updated the website with version 2.0.492 data',
      'Added Research page under Account -> World 7 with Observations and Grid'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.23',
    'gameVer': '2.0.491',
    'date': '05/01/2026',
    'features': [
      'Added extra tachyon as a category for tesseract upgrade optimizer',
      'Added the option to filter the alert (W3 -> construction) of missing materials and rank up based on each salt'
    ],
    'fixes': [
      'Class-specific upgrade search input now search both name and description',
      'Alchemy bubbles with linearly scaling bonuses now display the % of their previous linear effect',
      'Updated divinity max level bonus (from coral kid upgrade)',
      'Added missing upgrade "Abomination Slayer XIX" from "Damage" category of compass upgrade optimizer',
      'Fixed crystal countdown max % display'
    ]
  },
  {
    'ver': '3.3.22',
    'gameVer': '2.0.491',
    'date': '13/01/2026',
    'features': [
      'Added timers to vote ballot page',
      'Added global total cost for all upgrades in the arcade shop'
    ],
    'fixes': [
      'Fixed spelunking power breakdown (slab bonus was called "sailing bonus")',
      'Fixed a display bug when sorting studies by time',
      'Fixed a bug where equinox max level was not being calculated correctly',
      'Fixed shiny  breedability breakdowns',
      'Fixed coins display where the largest coin was displayed as a normal number instead of a notated number',
      'Updated the layout of the image when copying breakdown as an image, so the number and the title doesn\'t overlap'
    ]
  },
  {
    'ver': '3.3.21',
    'gameVer': '2.0.491',
    'date': '26/12/2025',
    'features': [
      'Updated the website with version 2.0.49 data and assets',
      'Updated drop rate calculations with the new companions',
      'Added 2 new companions'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.20',
    'gameVer': '2.0.48',
    'date': '21/12/2025',
    'features': [
      'Added prayers overview in Prayers page (similar to divinity page overview)',
      'Added breakdown for legend points in Legend Talents page',
      'Added kruk levels daily breakdown in bubbles page',
      'Added total rings display in the Bell page',
      'Added Remaining Crystal kills display to the character stats page under Crystal Chance breakdown'
    ],
    'fixes': [
      'Fixed bean trade calculation in farming page',
      'Fixed atom collider max level calculation',
      'Fixed equinox max level calculation',
      'Fixed sampling companion item display tooltip',
      'Fixed a bug with parsing numbers in masterclass resource per hour input',
      'Drop rate calculations are now more accurate (still not 100% accurate)'
    ]
  },
  {
    'ver': '3.3.19',
    'gameVer': '2.0.48',
    'date': '09/12/2025',
    'features': [
      'Updated the website with version 2.0.48 data and assets',
      'Added Coral Reef bonus unlock to purple and green bonuses',
      'Added Coral Reef bonuses to Tome page',
      'Added highscore tooltip to show its upgrades (darts and hoops)',
      'Gallery now shows all trophies and nametags with acquisition state, wiki links, and multiplier details',
      'Added Grind Time daily bubble levels to bubbles page',
      'Event shop and premium currency pages add owned counts',
      'Added bundles total USD value',
      'Added names to the companions page'
    ],
    'fixes': [
      'Applied the new event shop bonuses across the website',
      'Capped anvil carry capacity to 2B'
    ]
  },
  {
    'ver': '3.3.18',
    'gameVer': '2.0.47',
    'date': '29/11/2025',
    'features': [
      'Updated the website with version 2.0.47 data and assets',
      'Added hat rack page under Account -> World 3',
      'Added hat rack alerts to the dashboard (World 3)'
    ],
    'fixes': [
      'Updated tome calculation for bubble levels'
    ]
  },
  {
    'ver': '3.3.17',
    'gameVer': '2.0.45',
    'date': '29/11/2025',
    'features': [
      'Added level up / unlock chance display in gaming palette page',
      'Added "Fastest to level" indicator in gaming palette page',
      'Added palette luck breakdown in gaming palette page',
      'Added selected slots display in gaming palette page',
      'Added daily charm roll count display in sneaking page',
      'Added timers for villagers level up in the dashboard'
    ],
    'fixes': [
      'Fixed a bug where starsign bonuses were not being calculated correctly',
      'Fixed exotic market alert showing even if exotic market is not available',
      'Fixed a bug where Palette luck was not being calculated correctly'
    ]
  },
  {
    'ver': '3.3.16',
    'gameVer': '2.0.45',
    'date': '27/11/2025',
    'features': [
      'Added breakdown for Reef Day Gains in Coral Reef page',
      'Monument timers are now shown as "current / max soft cap" in the dashboard (with a timer to soft cap on hover)',
      'Added an alert for available cheaper masterclass upgrades (due to a legend talent)',
      'Added an alert for available exotic market purchases'
    ],
    'fixes': [
      'Fixed a bug where the activity filter would not show when character is afk in divinity with goat god linked',
      'Fixed a bug in spelunking upgrade optimizer',
      'Fixed a bug where kruk was displaying wrong bubble',
      '*Hopefully* fixed future sailing trades display'
    ]
  },
  {
    'ver': '3.3.15',
    'gameVer': '2.0.45',
    'date': '25/11/2025',
    'features': [
      'Updated the website with version 2.0.46 data and assets',
      'Added Bubba page under Account -> Clickers with upgrades, bonuses and meatslice rate',
      'Moved Owl and Kangaroo pages to Account -> Clickers'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.14',
    'gameVer': '2.0.45',
    'date': '22/11/2025',
    'features': [
      'Added Overstim Rate display to Spelunking page with tooltip showing characters at max stamina',
      'Added dashboard alerts for full stamina characters in Spelunking',
      'Added dashboard alert for overstim level threshold in Spelunking',
      'Added dashboard alert for jeweled cog pulls left in Construction (World 7)',
      'Added dashboard alert for Double Clusters upgrade affordability in Zenith Market',
      'Enhanced Zenith Market page with cluster inventory tracking showing clusters in character inventories',
      'Added "Cost to Max" calculation display in Zenith Market page',
      'Enhanced Zenith Market page with visual indicators for affordable upgrades',
      'Added summoning stones\' locations under World 6 -> Summoning -> Stones'
    ],
    'fixes': [
      'Fixed trophy display to properly handle Replica trophies in character display',
      'Fixed a bug where Deathskull artifact bonus was not being calculated correctly in Gallery page'
    ]
  },
  {
    'ver': '3.3.13',
    'gameVer': '2.0.45',
    'date': '18/11/2025',
    'features': [
      'Updated the website with version 2.0.45 data and assets',
      'Updated bonuses across the website to include World 7 bonuses',
      'Added Spelunking page under Account -> World 7 with Upgrades, Lore (Chapters and Bosses), and Elixirs tabs',
      'Added Gallery page under Account -> World 7 with Trophies and Nametags tabs',
      'Added Legend Talents page under Account -> World 7',
      'Added Coral Reef page under Account -> World 7 with Reef Upgrades, Coral Kid Upgrades, and Dancing Coral tabs',
      'Added Zenith Market page under Account -> World 7',
      'Added Clam Work page under Account -> World 7 with Upgrades and Compensations tabs',
      'Added World 7 dashboard alerts for missing Gallery trophies and nametags',
      'Added Gaming palette to Gaming page',
      'Added the ability to filter out passive cards in card search page',
      'Updated bubbles page with additional bubble levels (Kattlekruk)',
      'Added the ability to filter by tradable companions in the companions page'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.12',
    'gameVer': '2.0.43',
    'date': '28/09/2025',
    'features': [
      'Updated the website with version 2.0.43 data and assets'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.11',
    'gameVer': '2.0.41',
    'date': '28/09/2025',
    'features': [
      'Added a class-specific "Wrong Items" alert to notify when class-specific form items are used outside their form.',
      'Added a class-specific "Better Weapon" alert to notify when a better form-specific weapon is available in the inventory.',
      'Added navigation links on chests in the storage page to open their corresponding wiki page.',
      'Added time estimation for resource costs in the upgrade optimizer pages, based on resources per hour.',
      'Added an indicator on character cards in the dashboard to show whether they are currently in a form (Wraith, Tempest, or Arcanist).'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.9',
    'gameVer': '2.0.41',
    'date': '19/08/2025',
    'features': [
      'Bubbles page visual update'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.8',
    'gameVer': '2.0.41',
    'date': '11/07/2025',
    'features': [
      'Added summoning stones',
      'Added missing classes for builds page'
    ],
    'fixes': [
      'Fixed "only affordable skills" in optimizers page',
      'Fixed bits breakdown with missing items'

    ]
  },
  {
    'ver': '3.3.7',
    'gameVer': '2.0.41',
    'date': '06/07/2025',
    'features': [
      'Updated the website with version 2.0.41 data and assets'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.6',
    'gameVer': '2.0.40',
    'date': '24/06/2025',
    'features': [
      'Updated the website with version 2.0.40 data and assets',
      'Added tesseract page under Account -> Class Specific -> Tesseract',
      'Added total tesseract upgrades, total tachyons leaderboards',
      'Applied tesseract bonuses across the website'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.5',
    'gameVer': '2.0.38',
    'date': '20/06/2025',
    'features': [
      'Added statistics page for various game mechanics'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.4',
    'gameVer': '2.0.37',
    'date': '31/05/2025',
    'features': [
      'Updated the website with version 2.0.37 data and assets',
      'Added Armor Smithy page under Account -> World 3',
      'Added Emperor page under Account -> World 6'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.3',
    'gameVer': '2.0.36',
    'date': '10/05/2025',
    'features': [
      'Added initial calculation for class exp multi (might still not be 100% accurate)',
      'All sampling setups in Sampling Companion are now ready to use (Afk Fighting, Chopping, Mining, Catching, Fishing, Trapping Eff)'
    ],
    'fixes': [
      'Fixed shrine bonus calculation and display',
      'Hiding empty section after a search in Compass -> Upgrades',
      'Fixed sigil speed calculations',
      'Fixed opal chance in bravery cavern',
      'Fixed extra dust calculation in compass page',
      'Fixed Pets alerts in the dashboard',
      'Fixed farming alerts in dashboard'
    ]
  },
  {
    'ver': '3.3.2',
    'gameVer': '2.0.36',
    'date': '30/04/2025',
    'features': [
      'Updated the website with version 2.0.36 data and assets'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.1',
    'gameVer': '2.0.36',
    'date': '27/04/2025',
    'features': [
      'Default display for ASC -> Drops is X / hr (total amount will be found in the tooltip)',
      'Added a new experimental page - Sampling Companion - which helps you track BIS items for a specific sampling setup (currently only AFK Fighting) - let me know what you think'
    ],
    'fixes': []
  },
  {
    'ver': '3.3.0',
    'gameVer': '2.0.36',
    'date': '26/04/2025',
    'features': [
      'Added "Sort by type" option in Compass -> Upgrades',
      'Added "Hide future abominations" to hide abominations images in Compass -> Abominations',
      'Added "Show drops" to see which monster drops tempest bow/ring in Compass -> Medallions',
      'Updated the medallions list to be accurate as I\'m aware'
    ],
    'fixes': [
      'Fixed a bug with contributing exp to shrine'
    ]
  },
  {
    'ver': '3.3.0',
    'gameVer': '2.0.36',
    'date': '25/04/2025',
    'features': [
      'Updated the website with version 2.0.36 data and assets',
      'Added Compass page under Account -> Misc containing Upgrades, abominations, portals and medallions',
      'Added exalted stamps indication + bonus'
    ],
    'fixes': []
  },
  {
    'ver': '3.2.99',
    'gameVer': '2.0.35',
    'date': '19/04/2025',
    'features': [
      'Add NBLB indicator in stamps page',
      'Added "sort by time" option for study page',
      'Added breakdown for rupie value, crop evolution, bell exp rate, villager exp (separated to Base / Additive / Multiplicative sections)'
    ],
    'fixes': [
      'Small ui update for leaderboards',
      'Changed the order of tabs in Pets  page (Showing Shinies tab first)',
      'Fixed foraging speed ',
      'Fixed a bug where Land Rank was showing even if it is locked'
    ]
  },
  {
    'ver': '3.2.98',
    'gameVer': '2.0.35',
    'date': '11/04/2025',
    'features': [
      'Revamped the breeding → pets page to include breedability',
      'Added breedability level alerts to the dashboard',
      'Added jars alerts to the dashboard',
      'Updated the companions page to display companions by category',
      'Added a tasks unlock page',
      'Added the ability to see exact cog values on the construction page',
      'Added a den score leaderboard',
      'Added "cost to max" on non-maxed items'
    ],
    'fixes': [
      'Fixed tome score calculations',
      'Fixed the missing Axolotl image',
      'Fixed the "weapon power" display for trapping and summoning',
      'Fixed missing values for owl upgrades',
      'Fixed a bug with calculating shiny progress in ASC',
      'Fixed the missing value for the Seraph Cosmos star sign',
      'Fixed villagers breakdown values',
      'Fixed post office total points calculations'
    ]
  },
  {
    'ver': '3.2.97',
    'gameVer': '2.0.35',
    'date': '01/04/2025',
    'features': [
      'Updated the website with version 2.0.35 data and assets',
      'Added event-shop page under account -> misc',
      'Leaderboards - you\'re now able to search your account\'s rank even if you\'re not top 10 (or top 250!)',
      'Added bean trade alert to the dashboard',
      'Fixed display of white and dark rupies',
      'Fixed villagers per hour calculation',
      'Fixed gambit points calculation',
      'Fixed printer companion calculation',
      'Fixed small bug in refinery calculation',
      'Fixed bravery damage',
      'Fixed endless bonuses',
      'Fixed bug with timers in atom colliders'
    ],
    'fixes': [
      'Updated drop rate calculation with the new companion, monument, measurement bonuses',
      'Fixed vote ballot multi bonus'
    ]
  },
  {
    'ver': '3.2.96',
    'gameVer': '2.0.34',
    'date': '22/03/2025',
    'features': [
      'Updated the website with version 2.0.34 data and assets',
      'Added wisdom content page and timer to dashboard',
      'Added an alert when villager is ready to be leveled up',
      'Added equinox fill rate breakdown to equinox page'
    ],
    'fixes': [
      'Updated drop rate calculation with the new companion, monument, measurement bonuses',
      'Fixed vote ballot multi bonus'
    ]
  },
  {
    'ver': '3.2.95',
    'gameVer': '2.0.32',
    'date': '21/03/2025',
    'features': [
      'Added filtering to stamps page',
      'Added slab bonuses to slab page',
      'Added total levels to summoning upgrades page',
      'Added kills per hour / day to ASC'
    ],
    'fixes': [
      'Fixed equinox fill rate calculation',
      'Fixed indication of missing artifacts in artifacts page'
    ]
  },
  {
    'ver': '3.2.94',
    'gameVer': '2.0.32',
    'date': '16/03/2025',
    'features': [
      'Updated the website with version 2.0.32 data',
      'Added Gambit page and applied gambit bonuses across the website',
      'Added summoners doublers indication in summoning upgrades page'
    ],
    'fixes': [
      'Fixed equinox rate calc',
      'Fixed villager exp per hour calc'
    ]
  },
  {
    'ver': '3.2.93',
    'gameVer': '2.0.31',
    'date': '14/03/2025',
    'features': [
      'Added steam login 🚀',
      'Updated the website with version 2.0.31 data',
      'Added The Jars, Evertree, Wisdom*, Gambit* and The Temple pages',
      'Added the new companions'
    ],
    'fixes': []
  },
  {
    'ver': '3.2.92',
    'gameVer': '2.0.30',
    'date': '08/03/2025',
    'features': [
      'Renamed "Active Drop Calculator" to "Active Stuff Calculator" as it now tracks coins, kills, exp, cards, shiny progress (for BM) and drops!'
    ],
    'fixes': []
  },
  {
    'ver': '3.2.91',
    'gameVer': '2.0.30',
    'date': '06/03/2025',
    'features': [
      'Added active drop calculator',
      'You can now exclude copper, oak, spore cap, fly and goldfish from the printer atom alerts',
      'Added an alert for dna splicer tool (based on level req)'
    ],
    'fixes': []
  },
  {
    'ver': '3.2.91',
    'gameVer': '2.0.30',
    'date': '04/03/2025',
    'features': [
      'Search – You can now search for tabs inside pages as well!',
      'Added an alert for ready-to-upgrade meals.',
      'Added a level threshold input to the Bubbles page.',
      'Added a free companion claim alert.',
      'Increased the number of endless fights you can view to 200 (up from 100).',
      'Changed the unspent anvil points alert to use a threshold instead of a simple checkbox.'
    ],
    'fixes': [
      'Fixed the "skilling card" alert so it no longer appears on Death Bringer when the Wrath skill is active.',
      'Fixed the Equinox timer tooltip.'
    ]
  },
  {
    'ver': '3.2.90',
    'gameVer': '2.0.30',
    'date': '24/02/2025',
    'features': [`Updated the website with version 2.0.30`],
    'fixes': [
      'Fixed cash multi calculation (missing multikill as its super hard to calculate)'
    ]
  },
  {
    'ver': '3.2.89',
    'gameVer': '2.0.29',
    'date': '18/02/2025',
    'features': [],
    'fixes': [
      'Fixed cash multi calculation + breakdown',
      'Fixed slab bonuses calculations',
      'Fixed Roo and Owl feather/fish generation rate',
      'Fixed Sailing speed'
    ]
  },
  {
    'ver': '3.2.88',
    'gameVer': '2.0.29',
    'date': '08/02/2025',
    'features': [`Updated the website with version 2.0.29 data, assets + new vault upgrade bonuses`],
    'fixes': []
  },
  {
    'ver': '3.2.87',
    'gameVer': '2.0.27',
    'date': '08/02/2025',
    'features': [`Added a workaround for steam login (click "Login" -> "Steam Workaround")`],
    'fixes': ['Drop rate calculations']
  },
  {
    'ver': '3.2.86',
    'gameVer': '2.0.27',
    'date': '04/02/2025',
    'features': ['Updated the website with version 2.0.27 data, assets and upgrade vault page'],
    'fixes': []
  },
  {
    'ver': '3.2.86',
    'gameVer': '2.0.26',
    'date': '23/01/2025',
    'features': [
      'Added "wow" apocalypse to apocalypses pages',
      'Added grimoire page',
      'Implemented (hopefully) all grimore bonuses across the site',
      'Added 100 and 110 breakpoints to meals order',
      'Added an option to stamps alert to only show gilded stamp when stamp reducer is 0'
    ],
    'fixes': [
      'Fixed equinox timer in the dashboard page',
      'Fixed star talents order',
      'Fixed a bug where pocket divinity wasn\'t taken into account for talent added levels'
    ]
  },
  {
    'ver': '3.2.85',
    'gameVer': '2.0.26',
    'date': '19/01/2025',
    'features': [
      'Updated the website with version 2.0.26 data and assets'
    ],
    'fixes': []
  },
  {
    'ver': '3.2.84',
    'gameVer': '2.0.25',
    'date': '16/12/2024',
    'features': [
      'Updated the website with version 2.0.25 data and assets'
    ],
    'fixes': []
  },
  {
    'ver': '3.2.83',
    'gameVer': '2.0.22',
    'date': '28/11/2024',
    'features': [
      'Added a time to full tooltip to calculate time to full for X buckets',
      'Added tome total points leader and (re-)added slab leaderboard'
    ],
    'fixes': [
      'Fix an issue with import dashboard settings',
      'Fixed an issue with missing images' +
      ' on Summoning -> Battles page',
      'Fixed a calculation error for summoning bonuses'
    ]
  },
  {
    'ver': '3.2.82',
    'gameVer': '2.0.22',
    'date': '24/11/2024',
    'features': ['Added the ability to pin your favorite pages for easy and quick navigation'],
    'fixes': [
      'Fixed farming total crop calculation',
      'Fixed shiny multi rate calculation',
      'Fixed chip rotation calculation',
      'Fixed dragon statue enhancing itself'
    ]
  },
  {
    'ver': '3.2.81',
    'gameVer': '2.0.22',
    'date': '21/11/2024',
    'features': [
      'Updated the website with version 2.0.22 data',
      'Added missing "max points" for majiks bonuses',
      'Added missing bravery bonuses',
      'Added talent tab name in talents display'
    ],
    'fixes': [
      'Fixed the well motherlode and the hive alert to be displayed correctly',
      'Fixed anvil exp and speed calculations',
      'Fixed Paying Respect being treated as skilling',
      'Fixed a bug with calculating material cost in the old stamps page',
      'Fixed dragon statue calculations',
      'Fixed Time To Full calculation in The Well',
      'Fixed Vote multiplier calculation'
    ]
  },
  {
    'ver': '3.2.80',
    'gameVer': '2.0.21',
    'date': '15/11/2024',
    'features': [
      'Added hole page under Account -> world 5 with all villagers and their content',
      'Added relevant alerts to the dashboard',
      'Added winner bonuses from endless summoning update'
    ],
    'fixes': []
  },
  {
    'ver': '3.2.79',
    'gameVer': '2.0.13',
    'date': '24/10/2024',
    'features': [
      'The Apocalypse page will now save your last displayed characters.',
      'Player inventory in Sneaking page will now show item levels above 99.',
      'Characters\' talents will now be highlighted in red when their max level isn\'t maxed by the library.'
    ],
    'fixes': [
      'Fixed a bug where card search didn\'t include set bonuses in the search.',
      'Fixed a visual bug with the Fisheroo timer.',
      'Fixed a visual bug in the gem shop page showing the wrong gem price.',
      'Fixed a visual bug in the Kill Roy permanent upgrades tab.'
    ]
  },
  {
    ver: '3.2.78',
    gameVer: '2.0.13',
    date: '14/09/2024',
    features: ['Added killroy\'s upgrades and moved killroy page to world 2'],
    fixes: []
  },
  {
    ver: '3.2.77',
    gameVer: '2.0.13',
    date: '04/09/2024',
    features: [
      'Added green stacks leaderboard under General',
      'Added some more description to the login dialog to hopefully prevent repeated questions',
      'Fixed a bug where meals appeared on a different order.',
      'Fixed calculations for bean trade in farming page'
    ],
    fixes: []
  },
  {
    ver: '3.2.76',
    gameVer: '2.0.13',
    date: '30/07/2024',
    features: ['Updated the website with version 2.0.13 data and assets', 'Added vote ballot page'],
    fixes: []
  },
  {
    ver: '3.2.75',
    gameVer: '2.0.12',
    date: '08/07/2024',
    features: ['Added ranks to farming page'],
    fixes: []
  },
  {
    ver: '3.2.74',
    gameVer: '2.0.11',
    date: '23/06/2024',
    features: ['Added timers tab to the dashboard configurations - you can now customize your timers view!'],
    fixes: [
      'Fixed a bug in tome death note and equinox clouds calculations',
      'Fixed a bug in logbooks counters',
      'Fixed a bug in fish per hour calculation'
    ]
  },
  {
    ver: '3.2.73',
    gameVer: '2.0.11',
    date: '22/06/2024',
    features: [
      'Updated the website with version 2.0.11 data and assets',
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-2/kangaroo'}>poopy kangaroo</Link> page under Account - World
        2</Typography>,
      'Added 3 kangaroo alerts to the dashboard: shiny % threshold, fisheroo reset, greatest catch'
    ],
    fixes: []
  },
  {
    ver: '3.2.72',
    gameVer: '2.0.10',
    date: '06/06/2024',
    features: [
      'Added a threshold filter to the bubbles page',
      'Added a "unobtainable" filter to the slab page + removed un-obtainable dungeon items',
      'Added feather restart and mega feather restart timers to the dashboard'
    ],
    fixes: [
      'Fixed owl alerts',
      'Fixed farming market displayed values'
    ]
  },
  {
    ver: '3.2.72',
    gameVer: '2.0.10',
    date: '06/06/2024',
    features: [
      'Updated the website with version 2.0.10 data and assets',
      'Added owl page under world 1 (bonuses aren\'t applied across the site yet)'
    ],
    fixes: []
  },
  {
    ver: '3.2.71',
    gameVer: '2.0.9',
    date: '06/06/2024',
    features: [
      'Added a dashboard alert for unclaimed jewels / chips (if you have enough resource to buy them)'
    ],
    fixes: [
      'Fixed the calculation for the jewel and chip rotations',
      'Fixed a bug with calculating max cost of buildings',
      'Fixed breeding foraging costs calculation',
      'Fixed a bug with world 2 alert (vials attempts)'
    ]
  },
  {
    ver: '3.2.70',
    gameVer: '2.0.9',
    date: '28/05/2024',
    features: [
      'Added "no meal left behind" to meals tab under cooking',
      'Added shimmer island alert for unclaimed reward',
      'Added a "last looted" alert to sneaking to get alerted when you haven\'t looted for X minutes',
      'Added the class names you need to do killroy with for the killroy alert',
      'Added tome ranking to the tome page',
      'Added god rank, jade coins, white essence, highest crop og leaderboards (will take effect immediately)',
      'Added total green mushroom kills, total boats leaderboard (will take effect after you upload your profile again)'
    ],
    fixes: [
      'Fixed a bug with calculating account level in leaderboard'
    ]
  },
  {
    ver: '3.2.69',
    gameVer: '2.0.9',
    date: '26/05/2024',
    features: [
      'Updated the website with version 2.0.9 data and assets',
      'Added Battles tab to the summoning page including the army health and damage'
    ],
    fixes: [
      'Fixed some bugs with alerts'
    ]
  },
  {
    ver: '3.2.68',
    gameVer: '2.0.8',
    date: '25/05/2024',
    features: [
      'Updated the dashboard\'s layout: alerts are now organized by worlds / general. Rows will disappear when there are no longer alerts to show in them',
      'Added bubble breakdown in bubble page',
      'Added import / export button inside "Configure alerts" dialog',
      'Vial attempts will now show only if you have the materials available'
    ],
    fixes: []
  },
  {
    ver: '3.2.67',
    gameVer: '2.0.8',
    date: '23/05/2024',
    features: [
      'Added gemstones to sneaking page',
      'Added max cost for buildings page',
      'Added poing mini game score and multi to gaming page under Imports tab',
      'Added an alert for acquiring gems from killing bosses'
    ],
    fixes: [
      'Fixed calculation for number of bubbles from NBLB',
      'Fixed drop rate calculations (with small margin of error)'
    ]
  },
  {
    ver: '3.2.66',
    gameVer: '2.0.8',
    date: '16/05/2024',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-4/tome'}>Tome</Link> page under Account - World
        4</Typography>,
      'Added a column to the refinery page to show how much of a a material you own'
    ],
    fixes: ['Fixed breeding foraging speed calculations', 'Fixed a bug where some alerts wouldn\'t turn off']
  },
  {
    ver: '3.2.65',
    gameVer: '2.0.8',
    date: '09/05/2024',
    features: [
      'Updated the website with version 2.0.8 data (this patch might miss some assets)',
      'Added a dashboard alert for total crops',
      'Added a dashboard alert for using the wrong divinity style',
      'Added total crops display under farming -> plot',
      'Added an indication of your max meal level under cooking -> meals',
      'Updated material tracker ui a little bit + updated its alerts in the dashboard',
      'Added an alert for when you have available upgrade slots on your items'
    ],
    fixes: ['Fixed a bug calculating shiny level multi caused by miscalculating star sign']
  },
  {
    ver: '3.2.64',
    gameVer: '2.0.7',
    date: '30/04/2024',
    features: [
      'Updated the website with version 2.0.7 data and assets',
      'Added hoops mini game high score to Account -> General page',
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-4/killroy-prime'}>Killroy Prime</Link> page under Account - World
        4</Typography>
    ],
    fixes: [
      'Fixed sneaking, farming and summoning skill mastery on Rift page'
    ]
  },
  {
    ver: '3.2.63',
    gameVer: '2.0.6',
    date: '27/04/2024',
    features: [
      'Updated the website with version 2.0.6 data and assets',
      'Added world 6 achievements and tasks',
      'Updated world 6 achievement bonuses to all relevant stats',
      'Added a threshold input to the Summoning -> Familiar dashboard alert',
      'Added a "Total Time" stat to the refinery page - to show how long it takes to get from 0% to 100%',
      'Moved Slab page to W5 category',
      'Moved Beanstalk page to W6 category',
      'Removed page titles from all pages as they don\'t add any value and and take up space'
    ],
    fixes: ['Fixed cooking speed']
  },
  {
    ver: '3.2.62',
    gameVer: '2.0.5',
    date: '25/04/2024',
    features: ['Added a dashboard alert for Familiar bonus from summoning'],
    fixes: ['Fixed a bug in tasks page', 'Possible fix for cooking speed']
  },
  {
    ver: '3.2.61',
    gameVer: '2.0.5',
    date: '24/04/2024',
    features: [],
    fixes: ['Fixed cooking speed', 'Fixed some ui bugs in dashboard page',
      'Fixed a bug in the calculation of how an unlocked world is determined',
      'Added a small disclaimer to the laboratory page regarding px width bug']
  },
  {
    ver: '3.2.60',
    gameVer: '2.0.5',
    date: '17/03/2024',
    features: ['Added upgrade cost and cost to max for cauldrons',
      'Added the bonus from "Pure Opal Rhombol" jewel to the crop depot'],
    fixes: ['Fixed salts dashboard alert']
  },
  {
    ver: '3.2.59',
    gameVer: '2.0.5',
    date: '11/03/2024',
    features: [''],
    fixes: ['Fixed death note for minibosses', 'Removed the rank for summoning skill from skills under characters page']
  },
  {
    ver: '3.2.58',
    gameVer: '2.0.5',
    date: '04/03/2024',
    features: ['Updated the website with latest patch data and assets', 'Added an alert for plots'],
    fixes: ['']
  },
  {
    ver: '3.2.57',
    gameVer: '2.0.5',
    date: '02/04/2024',
    features: [
      'Updated the website with version 2.0.5 data and assets',
      'Added w3/4/5/6 mini boss counter to the dashboard',
      'Updated talent presets to be "Preset 1" and "Preset 2"',
      'Applying threshold in breeding - pets now shows the time to reach that threshold for leveling pets'],
    fixes: []
  },
  {
    ver: '3.2.56',
    gameVer: '2.0.4',
    date: '28/03/2024',
    features: [
      'Added available vial attempts dashboard alert',
      'Added the 3rd tier of sigil',
      'Added checkbox to apocalypse page to hide super chows'
    ],
    fixes: ['Added the new captain image to dashboard alerts']
  },
  {
    ver: '3.2.55',
    gameVer: '2.0.4',
    date: '25/03/2024',
    features: ['Added mini bosses to death note page'],
    fixes: ['Added missing "next requirement" for beans in "Market" tab under farming page',
      'Fixed sigil speed calculations', 'Added missing spirited valley title in quest page']
  },
  {
    ver: '3.2.54',
    gameVer: '2.0.4',
    date: '24/03/2024',
    features: ['Updated the website with version 2.0.4 data and assets'],
    fixes: ['Some fixes']
  },
  {
    ver: '3.2.53',
    gameVer: '2.0.3',
    date: '09/03/2024',
    features: ['Updated the website with version 2.0.3 data and assets',
      'Added talents and cards preset view in Characters page'],
    fixes: []
  },
  {
    ver: '3.2.52',
    gameVer: '2.0.2',
    date: '24/02/2024',
    features: [],
    fixes: [
      'Fixed meal speed calculation',
      'Fixed lab connection bug',
      'Fixed a bug where shrines didn\'t show affected players',
      'Fixed Jade Emporium prices',
      'Fixed statue bonus calculations',
      'Fixed a bug where talent additional levels were added to a level 0 talents'
    ]
  },
  {
    ver: '3.2.51',
    gameVer: '2.0.2',
    date: '02/03/2024',
    features: [
      'Updated the website with version 2.0.2 data and assets',
      'Initial support for summoning skill page including essences, upgrades and winner bonuses',
      'Added beanstalk page under Account -> Misc',
      'Updated bribes',
      'Updated artifacts',
      'Added a timer in farming page to countdown to next cycle'
    ],
    fixes: [
      'Fixed star sign / constellation page'
    ]
  },
  {
    ver: '3.2.50',
    gameVer: '2.0.1',
    date: '27/02/2024',
    features: [
      'Initial support for farming skill page including plot data, market and crop depot and crop',
      'Added MSA Totalizer bonuses to worship page (World 3 -> Worship)',
      'Updated some calculations with farming bonuses',
      'Added the missing data for the last tower defence totem in worship page',
      'Updated infinite stars logic to only apply bonuses that are unlocked'
    ],
    fixes: [
      'Fixed missing images',
      'Fixed sneaking floor to start from 1 instead of 0',
      'Fixed a bug where the last hatchet didn\'t appear in dashboard alerts'
    ]
  },
  {
    ver: '3.2.49',
    gameVer: '2.0.1',
    date: '24/02/2024',
    features: [
      'Updated the website with version 2.0.1 data and assets'
    ],
    fixes: []
  },
  {
    ver: '3.2.48',
    gameVer: '2',
    date: '23/02/2024',
    features: [
      'Initial support for sneaking skill page including inventory, jade emporium, ninja upgrades and charms',
      'Added missing monster images',
      'Added w6 to quests page'
    ],
    fixes: [
      'Fixed a bug with territory tab in breeding page'
    ]
  },
  {
    ver: '3.2.47',
    gameVer: '2',
    date: '18/02/2024',
    features: [
      'Initial support for version 2.0 (world 6) with data and assets'
    ],
    fixes: []
  },
  {
    ver: '3.2.46',
    gameVer: '1.92',
    date: '24/01/2024',
    features: [
      'Added talents "Added levels" value and breakdown to talents under characters page',
      'Added dashboard alerts for using the wrong card set while fighting / skilling'
    ],
    fixes: [
      'Fixed refinery calculation (was missing arcade shop bonus)',
      'Fixed bubbles page to be grid aligned',
      'Build cost filter in Account -> Buildings page now shows the correct order'
    ]
  },
  {
    ver: '3.2.45',
    gameVer: '1.92',
    date: '26/01/2024',
    features: [
      'Added Character tab to leaderboards page with the following leaderboards: Drop rate, Defence, Accuracy, Hp, Mp',
      'Added Log Book and Total Shiny Levels leaderboards to General Tab',
      'Bubbles page now show all bubbles on the same page as 4 columns similar to how they are displayed in-game (old bubbles page also exists)',
      'Added collect rate for critter quantity and exp',
      'Added the ability to see the totals of collected exp and traps ',
      'Added a display for liquids cauldron\'s Cap and Rate on cauldrons  page',
      'Gilded stamp bonus can now be switched on/off on both new and old stamps page',
      'Added an indication for unobtainable stamps on the stamp page (you can see this by hovering the stamp)',
      'Added a tiny progress bar below statues and shrines',
      'Added a breakdown tooltip to the library in dashboard page.\n'
    ],
    fixes: [
      'Fixed a bug on divinity page where bits weren\'t showing correctly',
      'Removed weird items from items list on tools pages (NULL, BLANK)'
    ]
  },
  {
    ver: '3.2.44',
    gameVer: '1.92',
    date: '23/01/2024',
    features: [
      'Added the old stamps page',
      'Added missing calculation for traps critters and exp',
      'Added the ability to edit materials on the material tracker page',
      'Added the note from material tracker to the dashboard alert regarding material tracker items'
    ],
    fixes: [
      'Grammar'
    ]
  },
  {
    ver: '3.2.43',
    gameVer: '1.92',
    date: '20/01/2024',
    features: [
      'Added distance and minimum travel time distance (+ breakdown) to the boats page',
      'Added superbit costs to the superbits page'
    ],
    fixes: [
      'Fixed a bug with food lust not updating data is updated on meals page'
    ]
  },
  {
    ver: '3.2.42',
    gameVer: '1.92',
    date: '19/01/2024',
    features: [
      'Added loot and speed breakpoints to boats page',
      'Added an indication for items that are acquired from dungeons (in material tracker, slab page, etc..)',
      'Added breakdown to capacity bags under characters page (filter bags and hover over the bag to see it)',
      'Added color to the missing ingredient in stamps page'
    ],
    fixes: [
      'Fixed a bug with dashboard resetting to default',
      'Fixed a bug with charge rate calculation',
      'Fixed a bug where 0 money wouldn\'t display anything'
    ]
  },
  {
    ver: '3.2.41',
    gameVer: '1.92',
    date: '13/01/2024',
    features: [
      'Added afk gains description for cooking'
    ],
    fixes: [
      'Fixed afk gains for fighting'
    ]
  },
  {
    ver: '3.2.40',
    gameVer: '1.92',
    date: '12/01/2024',
    features: [
      'Updated stamps page (might be a bit buggy)',
      'Updated the Active Exp Calculator to be able to calculate a selected level',
      'Added an alert for maximum capacity for sailing chests to the dashboard',
      'Added missing items to material tracker',
      'Added enemies to the Territories tab',
      'Added distinction between the various types of Exp in the quests page'
    ],
    fixes: [
      'Fixed alerts for refinery salts',
      'Fixed card search stars calculations'
    ]
  },
  {
    ver: '3.2.39',
    gameVer: '1.92',
    date: '06/01/2024',
    features: [
      'Added an option to material tracker in dashboard settings to apply threshold either from above or below',
      'Added an option to the character dashboard settings to always see talents regardless of their cooldown',
      'Added an estimated trash per day to the islands page',
      'Added the following leaderboards: Bit, Total Cards, Total Vials, Colosseum and Minigames, Fractal hours, Dungeon credits and Flurbos, Afk time',
      'Made RNG items display in dungeons page more concise'
    ],
    fixes: [
      'Fixed a bug with displaying crystal countdown progress while skill isn\'t specced',
      'Fixed weekly bosses dashboard alert not disappearing when unchecked',
      'Grammar :)'
    ]
  },
  {
    ver: '3.2.38',
    gameVer: '1.92',
    date: '04/01/2024',
    features: [
      'Added an option to search a player in the leaderboards',
      'Added card set information on the cards page',
      'Added eggs alert to the dashboard',
      'Added an option to copy weekly bosses data to clipboard',
      'Added penpals highscore to Account -> General page',
      'Updated the website\'s tab title in the browser to show the page name first (e.g. "Dungeons | Idleon Toolbox")'
    ],
    fixes: [
      'Fixed a bug in calculating foraging speed in breeding page',
      'Fixed a visual bugs in gaming page',
      'Fixed the issue with crushing pages (hopefully)'
    ]
  },
  {
    ver: '3.2.37',
    gameVer: '1.92',
    date: '30/12/2023',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-4/breeding'}>Territory</Link> tab to the breeding
        page</Typography>,
      'Added a toggle to Pets tabs in breeding page to group pets by worlds / stats',
      'Added an option to see the whole raw json data in the data page'
    ],
    fixes: [
      'Fixed log book',
      'Fixed a bug in guaranteed drop calculator page',
      'Fixed drop rate calculations',
      'Fixed consistency of "Maxed" display across the site (and grammar :))'
    ]
  },
  {
    ver: '3.2.36',
    gameVer: '1.92',
    date: '29/12/2023',
    features: [
      <Typography><Link
        href={'https://idleontoolbox.com/account/misc/weekly-bosses'}>weekly bosses</Link> page is now much more
        detailed</Typography>,
      <Typography>Added <Link
        href={'https://idleontoolbox.com/tools/guaranteed-drop-calculator'}>guaranteed drop
        calculator</Link> page</Typography>,
      'Added log book to gaming page',
      'Added condense view to bubbles page'
    ],
    fixes: []
  },
  {
    ver: '3.2.35',
    gameVer: '1.92',
    date: '26/12/2023',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/misc/weekly-bosses'}>weekly bosses</Link> page and added them to the
        dashboard as well</Typography>
    ],
    fixes: []
  },
  {
    ver: '3.2.34',
    gameVer: '1.92',
    date: '24/12/2023',
    features: [
      'Added condensed view for the stamps page',
      'Added an alert for when a character has unspent anvil points'
    ],
    fixes: []
  },
  {
    ver: '3.2.33',
    gameVer: '1.92',
    date: '24/12/2023',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/leaderboards'}>leaderboards</Link> page</Typography>,
      'To participate in the leaderboards, please upload your profile with leaderboard consent.'
    ],
    fixes: [
      'Fixed small bug with player bubbles'
    ]
  },
  {
    ver: '3.2.32',
    gameVer: '1.92',
    date: '22/12/2023',
    features: [
      'Added unselected dungeon trait alert to the dashboard',
      'Added an alert to notify when a character equips \'Blunder hill\' and is at a level greater than 50.'
    ],
    fixes: [
      'Fixed texts across to site to be more consistent'
    ]
  },
  {
    ver: '3.2.31',
    gameVer: '1.92',
    date: '21/12/2023',
    features: [
      <Typography>Enhanced the <Link
        href={'https://idleontoolbox.com/account/misc/dungeons'}>dungeons</Link> page - added rng items and stat boosts</Typography>,
      <Typography>Added group by option to the <Link
        href={'https://idleontoolbox.com/account/misc/storage'}>storage</Link> page</Typography>,
      <Typography>Added exp per trap + total exp per character to <Link
        href={'https://idleontoolbox.com/account/world-3/traps'}>traps</Link> page</Typography>
    ],
    fixes: [
      'Fixed a bug in cooking page where recipe kitchens were calculated as cooking meals'
    ]
  },
  {
    ver: '3.2.30',
    gameVer: '1.92',
    date: '20/12/2023',
    features: [
      'Added the option to select multiple items to the material tracker page',
      'Added a material tracker alert to the dashboard under Etc -> Material tracker (in case you don\'t see the error, clear the dashboard config in data page)'
    ],
    fixes: [
      'Fixed a bug with dashboard characters\' afk time not showing "Active" when it should'
    ]
  },
  {
    ver: '3.2.29',
    gameVer: '1.92',
    date: '19/12/2023',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/tools/material-tracker'}>material tracker</Link> page - Add a material, set
        your own threshold and keep track of your inventory.</Typography>
    ],
    fixes: []
  },
  {
    ver: '3.2.28',
    gameVer: '1.92',
    date: '16/12/2023',
    features: [
      'Added mutation tab to Gaming page including DNA and mutation cost',
      'Added refinery speed breakdown to refinery page',
      'Added the ability to see all challenges in Equinox page',
      'Added killroy and weekly boss (daily) alerts to dashboard'
    ],
    fixes: [
      'Fixed some calculations in stamps page'
    ]
  },
  {
    ver: '3.2.27',
    gameVer: '1.92',
    date: '12/12/2023',
    features: [
      <Typography>Added the ability to upload and share your profile under <Link
        href={'https://idleontoolbox.com/data'}>data</Link> page</Typography>,
      'Removed pastebin support'
    ],
    fixes: [
      'Fixed the calculation of jewel and chips rotations'
    ]
  },
  {
    ver: '3.2.26',
    gameVer: '1.92',
    date: '06/12/2023',
    features: [
      'Account -> Guild page now support tracking of 3 days (let me know if the behavior is not as expected)',
      'Characters -> Talents now showing all skills\' level and max level',
      'Added sigil speed to sigils page',
      'Account -> Stamps show the chance for a gilded stamp'
    ],
    fixes: [
      'Fixed the calculation of jewel and chips rotations'
    ]
  },
  {
    ver: '3.2.25',
    gameVer: '1.92',
    date: '30/11/2023',
    features: [
      'Added cost calculations to divinity page',
      'Added the ability to see zow/chow for all characters with a filter',
      'In character page, added the ability to hide all maxed post office boxes',
      'In character page, added a Chips filter'
    ],
    fixes: []
  },
  {
    ver: '3.2.25',
    gameVer: '1.92',
    date: '28/11/2023',
    features: [
      'Added more information to shrines tooltip (affecting characters, exp/hr)'
    ],
    fixes: []
  },
  {
    ver: '3.2.25',
    gameVer: '1.92',
    date: '23/11/2023',
    features: [
      'Added an option to optimize the construction board by "Player xp rate" - this is highly experimental and might not work as expected so use at your own risk',
      'Added cog stat calculator to construction page',
      'Added "Plants picked" stat to the totals list in general page'
    ],
    fixes: [
      'Fixed a bug with construction exp calculations',
      'Fixed class icons on active exp calc'
    ]
  },
  {
    ver: '3.2.24',
    gameVer: '1.92',
    date: '13/11/2023',
    features: [
      'Added a checkbox to show/hide the cost of the next level of salts in refinery page'
    ],
    fixes: [
      'Fixed a bug with worship alerts for individual characters',
      'Fixed sprouts growth speed calculation',
      'Fixed stamp reducer tooltip display'
    ]
  },
  {
    ver: '3.2.23',
    gameVer: '1.92',
    date: '11/11/2023',
    features: [
      'Added the ability to set a threshold for stamp reducer in dashboard alert',
      'Added BobJoePickle to the World 2 shop options for the daily purchases',
      'Added a feature to indicate the printer sample rate exceeding 90%.',
      'Added the ability to highlight bubbles that are above the configured efficiency threshold in the bubbles page',
      'Added more information to the Gaming -> General page, including: # of envelopes, snail level, encouragement, success and reset rates and more',
      'Added tasks and merits pages under the account page + dashboard alerts for tasks',
      'Added cost to next level and cost to max for atoms in atom collider page',
      'Added a timer for counting down until the forge is emptied.',
      'Added a display for the material cost of the next rank of all salts',
      'Added gem shop page under account page with some priority options',
      'Added more collapsable sections to the account page to make the navigation bar more concise'
    ],
    fixes: [
      'Fixed a bug where optimizing construction board was taking locked slots into account',
      'Fixed a bug with the atom collider atoms max level',
      'Fixed some bugs that popped up from the latest update'
    ]
  },
  {
    ver: '3.2.22',
    gameVer: '1.92',
    date: '08/11/2023',
    features: [
      'Added a prototype for optimizing construction board (under construction tab) - use at your own risk :)'
    ],
    fixes: []
  },
  {
    ver: '3.2.22',
    gameVer: '1.92',
    date: '06/11/2023',
    features: [
      'Added totems tab in the worship page to calculate Exp and Souls from each totem'
    ],
    fixes: []
  },
  {
    ver: '3.2.21',
    gameVer: '1.92',
    date: '03/11/2023',
    features: [],
    fixes: [
      'Fixed construction calculations'
    ]
  },
  {
    ver: '3.2.20',
    gameVer: '1.92',
    date: '29/10/2023',
    features: [
      'Added a tooltip to the dungeon page "Next happy hour" to show the actual date and time',
      'Added breeding multipliers and chance for breeding page'
    ],
    fixes: [
      'Fixed a bug where shrines placed on World 1 town weren\'t showing up on the website',
      'Fixed drop rate formula',
      'Fixed a display bug where star talents were displayed incorrectly.',
      'Fixed sailing speed calculation',
      'Fixed a bug with statue calculating statue bonus for onyx statue'
    ]
  },
  {
    ver: '3.2.19',
    gameVer: '1.92',
    date: '25/10/2023',
    features: [],
    fixes: [
      'Updated the display of the equipment view in Characters page to represent the actual equipment slots',
      'Fixed a small typing issue with meals sorting',
      'Fixed a bug with calculating 10 Ad Tablet bonus',
      'Added a tooltip to indicate quest status in Quests page'
    ]
  },
  {
    ver: '3.2.18',
    gameVer: '1.92',
    date: '24/10/2023',
    features: ['Updated the website with version 1.92 data and assets'],
    fixes: [
      'Fixed a problem with the max level of equinox',
      'Fixed alerts for equinox'
    ]
  },
  {
    ver: '3.2.17',
    gameVer: '1.91',
    date: '20/10/2023',
    features: [
      'Updated the website with version 1.91 data and assets',
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-3/equinox'}>Equinox</Link> page under world 3</Typography>],
    fixes: []
  },
  {
    ver: '3.2.16',
    gameVer: '1.90',
    date: '04/10/2023',
    features: ['Added an option to export guild data to json format'],
    fixes: []
  },
  {
    ver: '3.2.15',
    gameVer: '1.90',
    date: '02/10/2023',
    features: ['Added an option to view rank 1 skills for across all characters',
      'Hiding ranks for sailing and gaming'],
    fixes: []
  },
  {
    ver: '3.2.14',
    gameVer: '1.90',
    date: '16/09/2023',
    features: [],
    fixes: ['Updated the website with version 1.90 data and assets']
  },
  {
    ver: '3.2.13',
    gameVer: '1.89',
    date: '14/09/2023',
    features: [],
    fixes: ['Fixed logic for calculating buildings max level']
  },
  {
    ver: '3.2.12',
    gameVer: '1.89',
    date: '10/09/2023',
    features: [],
    fixes: ['Fixed calculation for meal speed from super chows']
  },
  {
    ver: '3.2.11',
    gameVer: '1.89',
    date: '26/08/2023',
    features: [],
    fixes: ['Added missing npcs to quests page', 'Fixed a bug with statue calculations']
  },
  {
    ver: '3.2.10',
    gameVer: '1.89',
    date: '23/08/2023',
    features: [],
    fixes: ['Fixed zow and chow logic']
  },
  {
    ver: '3.2.9',
    gameVer: '1.89',
    date: '22/08/2023',
    features: [
      'Updated the website with latest version\'s data and assets',
      'Added world 4 new npcs',
      'Added onyx display and calculations'
    ],
    fixes: []
  },
  {
    ver: '3.2.8',
    gameVer: '1.89',
    date: '09/08/2023',
    features: [
      'Updated the website with version 1.89 data and assets'
    ],
    fixes: []
  },
  {
    ver: '3.2.7',
    gameVer: '1.88',
    date: '09/08/2023',
    features: [
      'Added a timer for atom collider upgrades'
    ],
    fixes: [
      'Fixed a bug with captain comparison in dashboard'
    ]
  },
  {
    ver: '3.2.6',
    gameVer: '1.88',
    date: '09/08/2023',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-2/islands'}>Islands</Link> page under world 2</Typography>,
      'Added total stats line to the stats filter under character page'
    ],
    fixes: [
      'Added (the missing) Omar Da Ogar npc to quests page'
    ]
  },
  {
    ver: '3.2.5',
    gameVer: '1.88',
    date: '04/08/2023',
    features: [
      'Updated the website with version 1.88 data and assets'
    ],
    fixes: []
  },
  {
    ver: '3.2.4',
    gameVer: '1.87',
    date: '04/08/2023',
    features: [
      'Added Blood Berserker and Beast Master builds'
    ],
    fixes: [
      'Better performance for guilds leaderboard',
      'Fixed minor god bonus',
      'Fixed equipped bubble calculation',
      'Fixed calculation for afk gains formula',
      'Fixed captain comparison logic and enhanced the display for it',
      'Fixed a bug with displaying anvil related dashboard alerts'
    ]
  },
  {
    ver: '3.2.3',
    gameVer: '1.87',
    date: '31/07/2023',
    features: [
      <Typography>Added 2 guild related pages, <Link
        href={'https://idleontoolbox.com/account/guild'}>Guild</Link> page and <Link
        href={'https://idleontoolbox.com/guilds'}>Guilds</Link> page</Typography>
    ],
    fixes: [
      'Fixed a bug with lab line width calculations',
      'Fixed a bug with personal guild gp calculations',
      'Fixed a bug with guild bonus calculations',
      'Updated the guild leaderboard to be top 100'
    ]
  },
  {
    ver: '3.2.2',
    gameVer: '1.87',
    date: '20/07/2023',
    features: [
      'Added data and assets from version 1.87'
    ],
    fixes: []
  },
  {
    ver: '3.2.1',
    gameVer: '1.86',
    date: '14/07/2023',
    features: [
      <Typography>Added chips and jewels rotations to <Link
        href={'https://idleontoolbox.com/account/world-4/laboratory'}>Laboratory</Link> page with the ability to filter
        specific jewels / chips </Typography>,
      'Added submitted builds for Blood berserker, Elemental Sorcerer and Bubonic Conjuror',
      'Added the ability to select only one character to display in characters page',
      'Added charge syphon timer to the dashboard ',
      'Added meals breakpoint for level 40, 50 and 60'
    ],
    fixes: [
      'Fixed a bug with sorting buildings by time',
      'Fixed a bug with wrong icon displayed in breeding page'
    ]
  },
  {
    ver: '3.2.0',
    gameVer: '1.86',
    date: '01/07/2023',
    features: [
      'Added data and assets from version 1.86',
      'Updated design for Buildings page',
      'Added world 4 and world 5 bosses keys to Account -> General page',
      'Updated logic and design for upgradable bubbles from NLBL by lithium atom'
    ],
    fixes: [
      'Fixed a bug with trimmed slot',
      'Fixed kitchen speed notation',
      'Fixed a bug with lab and printer caused by doot doot',
      'Fixed display for respawn time at Characters -> Stats',
      'Fixed a display bug for very high damage numbers',
      'Fixed an overflow bug with money values'
    ]
  },
  {
    ver: '3.1.99',
    gameVer: '1.84',
    date: '19/06/2023',
    features: [
      'Added total production per hour to the anvil page'
    ],
    fixes: []
  },
  {
    ver: '3.1.98',
    gameVer: '1.84',
    date: '18/06/2023',
    features: [
      'Added 1.84 data and assets',
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/companions'}>Companions</Link> page</Typography>
    ],
    fixes: []
  },
  {
    ver: '3.1.97',
    gameVer: '1.83',
    date: '17/06/2023',
    features: [],
    fixes: ['Fixed a bug with apple login']
  },
  {
    ver: '3.1.97',
    gameVer: '1.83',
    date: '16/06/2023',
    features: [
      'Added Total daily charge, charge with syphon and time to full display for worship page'
    ],
    fixes: ['Fixed a bug with stamp calculations', 'Fixed worship max charge and rate calculations']
  },
  {
    ver: '3.1.96',
    gameVer: '1.83',
    date: '15/06/2023',
    features: [
      'Updated the login flow of the website 🎉',
      <Typography component={'span'}><Typography component={'span'}
                                                 sx={{ fontWeight: 'bold' }}>Deprecated</Typography> the ability to
        paste data into the website (steam data extractor is no longer supported, please use one of the other 3 login
        methods [Email, Google, Apple])</Typography>

    ],
    fixes: ['Fixed a bug with max liquid calculation']
  },
  {
    ver: '3.1.95',
    gameVer: '1.83',
    date: '13/06/2023',
    features: [
      'Updated design for the homepage 🎉 🎊 🎉',
      <Typography><Typography sx={{ fontWeight: 'bold' }} component={'span'}>*Experimental*</Typography> Added more
        stats to Stats filter
        under <Link
          href={'https://idleontoolbox.com/characters'}>Characters</Link> page e.g crit chance and damage, kills per
        hour (works better when you have 100% survivability),
        defence [* MIGHT BE VERY INACCURATE]</Typography>,
      'Updated some components design in hope for better readability',
      <Typography>Moved the utility buttons to a separate <Link
        href={'https://idleontoolbox.com/data'}>Data</Link> page</Typography>,
      <Typography>Updated the structure of dashboard alerts (if you're encountering any issue try to clean localStorage
        from the new <Link
          href={'https://idleontoolbox.com/data'}>Data</Link> page)</Typography>
    ],
    fixes: [
      'Now displaying the correct effect for all stamps on the stamps page',
      'Fixed an issue with 0 star cards',
      'Fixed a bug with bags capacity',
      'Bugs created on this release 😅'
    ]
  },
  {
    ver: '3.1.94',
    gameVer: '1.83',
    date: '09/06/2023',
    features: [
      'Added "Subtract green stacks" to stamps page'
    ],
    fixes: [
      'Fixed printer calculation and breakdown'
    ]
  },
  {
    ver: '3.1.93',
    gameVer: '1.83',
    date: '07/06/2023',
    features: [
      'Added a God Planner to the tools section'
    ],
    fixes: [
      'Fixed a bug with bits display in gaming page',
      'Fixed a bug with shinies alert in dashboard'
    ]
  },
  {
    ver: '3.1.92',
    gameVer: '1.83',
    date: '06/06/2023',
    features: [
      'Added a timer for construction buildings to Buildings page and a timer on dashboard for closest building to finish',
      'Added a checkbox to filter by time to build in Buildings page'
    ],
    fixes: ['Fixed issues with login in iPhone']
  },
  {
    ver: '3.1.92',
    gameVer: '1.83',
    date: '06/06/2023',
    features: [
      'Added an overview of islands/captains to Boats And Captains tab in Sailing page',
      'Added detailed information about statues in account page'
    ],
    fixes: []
  },
  {
    ver: '3.1.91',
    gameVer: '1.83',
    date: '03/06/2023',
    features: [
      'Added data and assets from version 1.83'
    ],
    fixes: []
  },
  {
    ver: '3.1.90',
    gameVer: '1.82',
    date: '01/06/2023',
    features: [
      'Added Void Trial Rerun, Arena Spirit, Taste Test to dashboard alerts',
      'Added few submitted builds',
      'Updated the view for refinery page (hopefully for the better) and now accounting for printed items from Printer'
    ],
    fixes: [
      'Fixed atom particles display',
      'Fixed bubble calculations'
    ]
  },
  {
    ver: '3.1.89',
    gameVer: '1.82',
    date: '31/05/2023',
    features: [
      'Added Damage, Hp, Mp, Accuracy, Movement Speed info to Characters -> Stats filter (Might be inaccurate :) )',
      'Added Construction calculations for Build rate, Player XP boost and flaggy rate',
      'Added missing pet images in Breeding',
      'Added happy hour timer to dashboard',
      'Added an alert for finished flags on construction',
      'Added a display of all fence pets in breeding page'
    ],
    fixes: [
      'Fixed postoffice, statues calculations',
      'Possible fix for dashboard throwing exception randomly when update filters'
    ]
  },
  {
    ver: '3.1.88',
    gameVer: '1.82',
    date: '27/05/2023',
    features: [
      'Added dungeon items to item planner',
      'Added inventory display in Characters page -> Inventory filter'
    ],
    fixes: [
      'Fixed a bug in item browser'
    ]
  },
  {
    ver: '3.1.87',
    gameVer: '1.82',
    date: '26/05/2023',
    features: [
      'Added shiny level alert to the dashboard',
      'Added Random Event (when you haven\'t done an event) alert to the dashboard',
      'Added capacity check for stamps upgrade, hovering the required item will show the recommended character with max capacity',
      'Added capacity information to Characters page -> Bags filter (tooltip)'
    ],
    fixes: [
      'Fixed a display bug showing the wrong effect at the overflowing ladle tooltip',
      'Fixed a bug with 6 cards not showing even when bonus is unlocked'
    ]
  },
  {
    ver: '3.1.86',
    gameVer: '1.82',
    date: '25/05/2023',
    features: [
      'Added a "Closest trap" timer to dashboard view',
      'Added a "Next printer cycle" timer to dashboard view'
    ],
    fixes: [
      'Fixed cooking speed calc',
      'Fixed shinies time calculations'
    ]
  },
  {
    ver: '3.1.85',
    gameVer: '1.82',
    date: '24/05/2023',
    features: [
      'Added concise character information to dashboard '
    ],
    fixes: [
      'Some small fixes all over the place :D'
    ]
  },
  {
    ver: '3.1.84',
    gameVer: '1.82',
    date: '23/05/2023',
    features: [
      'Added Import / Export to item planner (importing will override all of your sections)',
      'Added afk gains breakdown (to help debug issues :D)',
      'Added total kitchens speed to cooking page -> kitchens tab',
      'Towers pages renamed to Buildings page'
    ],
    fixes: [
      'Fixed atom calculations in Printer page',
      'Fixed max levels for all buildings'
    ]
  },
  {
    ver: '3.1.83',
    gameVer: '1.82',
    date: '22/05/2023',
    features: [
      'Added Afk Gains value under Characters page -> Stats filter (Might be inaccurate, let me know)'
    ],
    fixes: [
      'WIP: Anvil details under characters page is still kind of broken',
      'Fixed logic for starsigns',
      'Fixed a bug with added levels to talents',
      'Fixed ccd calculations',
      'Fixed cash multi calculations',
      'Fixed printer sample calculations',
      'Fixed a bug with displaying shovel at the dashboard',
      'Fixed a bug with atom calculations'
    ]
  },
  {
    ver: '3.1.82',
    gameVer: '1.82',
    date: '20/05/2023',
    features: [
      'Added data and assets from version 1.82',
      <Typography>Added Random Events predictor to dashboard and <Link
        href={'https://idleontoolbox.com/account/random-events'}>Random Events</Link> page</Typography>,
      <Typography>Added Sailing Trades predictor to dashboard and <Link
        href={'https://idleontoolbox.com/account/world-5/sailing'}>Sailing</Link> page to Trades tab</Typography>,
      'Added cooking speed bonus by voidwalker enhancement',
      'Added Statues multi by voidwalker skill (Voodoo Statusification)'
    ],
    fixes: [
      'Now also check if the printer output is higher than atom threshold (instead of checking storage only)',
      'Now showing the actual boat speed in "Boats And Captain" tab'
    ]
  },
  {
    ver: '3.1.81',
    gameVer: '1.81',
    date: '19/05/2023',
    features: [
      <Typography>Added sailing trades to <Link
        href={'https://idleontoolbox.com/account/world-5/sailing'}>Sailing</Link> page under Trades tab</Typography>
    ],
    fixes: [
      'Fixed boat speed calculation (it was missing the SB talent)'
    ]
  },
  {
    ver: '3.1.80',
    gameVer: '1.81',
    date: '18/05/2023',
    features: [
      'Added \'Totals\' section to the printer page, showing atoms generated from printer and total items printed in an hour/day/printer go brrr (let me know if it\'s inaccurate)',
      'Added shops alerts to the dashboard',
      'Updated logic for showing an alert for refinery'
    ],
    fixes: []
  },
  {
    ver: '3.1.79',
    gameVer: '1.81',
    date: '17/05/2023',
    features: [
      'Added Respawn Time value and breakdown under Characters page -> Stats filter',
      'Added a threshold input for alchemy in dashboard options (for liquids capacity)'
    ],
    fixes: [
      'Fixed a bug with sigils not displaying in dashboard'
    ]
  },
  {
    ver: '3.1.78',
    gameVer: '1.81',
    date: '16/05/2023',
    features: [
      'Added countdown timer for sigils'
    ],
    fixes: [
      'Fixed calculation for atom collider\'s cost calculation'
    ]
  },
  {
    ver: '3.1.77',
    gameVer: '1.81',
    date: '14/05/2023',
    features: [
      'Added Cash Multi value and breakdown under Characters page -> Stats filter',
      'Added Drop Rate value and breakdown under Characters page -> Stats filter',
      'Added support for No more Praying superbit',
      'Added the correct bonus of golden food in Characters page -> Equipment filter -> Food tab',
      'Added an option for crystal cooldown on dashboard to see non maxed skills'
    ],
    fixes: [
      'Fixed some calculation with obols stats',
      'Fixed a bug with shrine bonus',
      'Now calculating star signs with Infinite stars bonus'
    ]
  },
  {
    ver: '3.1.76',
    gameVer: '1.81',
    date: '11/05/2023',
    features: [],
    fixes: [
      'Fixed card progress calculations and added 5th star bonus to card page',
      'Fixed a bug with bubble required material calculation',
      'Fixed a bug with bubble atom cost calculation'
    ]
  },
  {
    ver: '3.1.75',
    gameVer: '1.81',
    date: '10/05/2023',
    features: [
      'Added a dashboard alert for max capacity liquids in alchemy',
      <Typography>Added liquids progress to the <Link
        href={'https://idleontoolbox.com/account/world-2/cauldrons'}>cauldrons</Link> page</Typography>,
      'Added 0 to 20 (static) timer to library '
    ],
    fixes: [
      'Fixed Library Checkouts superbit bonus',
      'Fixed shiny pets level up timer'
    ]
  },
  {
    ver: '3.1.74',
    gameVer: '1.81',
    date: '09/05/2023',
    features: [
      'Added timers for egg and shiny levels'
    ],
    fixes: []
  },
  {
    ver: '3.1.73',
    gameVer: '1.81',
    date: '08/05/2023',
    features: [
      'Added Boat Speed value and a timer to "Boats and Captains" tab (Sailing page)',
      'Added shop captains to "Boats and Captains" tab (Sailing page)'
    ],
    fixes: [
      'Fixed meals actual values in Meals and Kitchen tabs',
      'Fixed boat artifact chance',
      'Fixed an issue with statues not showing the correct statue level',
      'Fixed a bug in Skill Mastery with second bonus from Sailing, Gaming and divinity'
    ]
  },
  {
    ver: '3.1.72',
    gameVer: '1.81',
    date: '06/05/2023',
    features: ['Enhanced talents and post office dashboard configuration and changed the design a little bit'],
    fixes: []
  },
  {
    ver: '3.1.71',
    gameVer: '1.81',
    date: '05/05/2023',
    features: [<Typography>Added printer sample rate to the <Link
      href={'https://idleontoolbox.com/account/world-3/printer'}>Printer</Link> page</Typography>],
    fixes: ['Fixed a bug with bonuses from equipment']
  },
  {
    ver: '3.1.70',
    gameVer: '1.81',
    date: '03/05/2023',
    features: ['New Alert in dashboard that will appear when your character can equip a new tier of a tool (pickaxe, hatchet, etc)'],
    fixes: []
  },
  {
    ver: '3.1.69',
    gameVer: '1.81',
    date: '01/05/2023',
    features: [<Typography>Added superbit information to <Link
      href={'https://idleontoolbox.com/account/world-5/gaming'}>Gaming</Link> page</Typography>,
      'Added colored bits in gaming page'],
    fixes: []
  },
  {
    ver: '3.1.68',
    gameVer: '1.81',
    date: '29/04/2023',
    features: [
      'Added data and assets from version 1.81',
      'Added support for 5* cards',
      <Typography>Added Construct Mastery to <Link
        href={'https://idleontoolbox.com/account/world-4/rift'}>Rift</Link> page (if you've unlocked it)</Typography>,
      'Applied construct bonuses to Refinery page',
      'Applied superbit bonus to cooking',
      'Applied library bonus from superbit',
      'Work in progress: superbits upgrades and their effect on everything'
    ],
    fixes: ['Fixed a bug with library causing the app to crash']
  },
  {
    ver: '3.1.67',
    gameVer: '1.80b',
    date: '28/04/2023',
    features: ['Added an option to see production alert 1 hour before its being full',
      'Added threshold levels indication for skill mastery'],
    fixes: ['More accurate bargain tag check for dashboard',
      'Ready talents are now showing only when they are available for the character',
      'Fixed a bug with gilded stamp',
      'Library is only showing when world 3 is unlocked (dashboard)']
  },
  {
    ver: '3.1.66',
    gameVer: '1.80b',
    date: '23/04/2023',
    features: [],
    fixes: ['Alerts are now only showing if you\'ve unlocked the relevant world!',
      <Typography>Added indication for infinite stars on <Link
        href={'https://idleontoolbox.com/account/constellations'}>Constellations</Link> page - star sign
        tab</Typography>,
      'Added shiny bonuses to Refinery and Meals',
      'Updated alerts logic']
  },
  {
    ver: '3.1.65',
    gameVer: '1.80b',
    date: '22/04/2023',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-4/rift'}>Rift</Link> page including Tasks, Bonuses and Skill
        Mastery page</Typography>,
      <Typography>Added Pets tab to <Link
        href={'https://idleontoolbox.com/account/world-4/breeding'}>Breeding</Link> page to display information
        about pets including shiny level, passive and gene information</Typography>,
      'Applied rift Vial Mastery bonus to all vials',
      'Applied rift Skill Mastery bonus to the Printer',
      'Added eldritch artifacts support'
    ],
    fixes: []
  },
  {
    ver: '3.1.63',
    gameVer: '1.80',
    date: '20/04/2023',
    features: ['Fixed Apple login'],
    fixes: []
  },
  {
    ver: '3.1.62',
    gameVer: '1.80',
    date: '19/04/2023',
    features: ['Added support for Apple login', 'Added data and assets from version 1.80'],
    fixes: []
  },
  {
    ver: '3.1.61',
    gameVer: '1.79',
    date: '18/04/2023',
    features: [],
    fixes: ['Fixed a bug with gaming alerts', 'Fixed a bug with refinery']
  },
  {
    ver: '3.1.60',
    gameVer: '1.79',
    date: '15/04/2023',
    features: [],
    fixes: ['Fixed a bug with Crystal Countdown calculation']
  },
  {
    ver: '3.1.59',
    gameVer: '1.79',
    date: '14/04/2023',
    features: [],
    fixes: ['Added missing rank up alert for salts in refinery']
  },
  {
    ver: '3.1.58',
    gameVer: '1.79',
    date: '10/04/2023',
    features: [
      <Typography>Added the ability to create custom builds in <Link
        href={'https://idleontoolbox.com/tools/builds'}>Builds</Link> page</Typography>
    ],
    fixes: [
      'Fixed item planner bug',
      'Fixed a bug with calculating additional talent levels for Elemental Sorcerer (again)'
    ]
  },
  {
    ver: '3.1.57',
    gameVer: '1.79',
    date: '09/04/2023',
    features: ['Added Defence tag to Card Search'],
    fixes: [
      'Fixed material calculations for bubbles',
      'Fixed a bug with calculating additional talent levels for Elemental Sorcerer'
    ]
  },
  {
    ver: '3.1.57',
    gameVer: '1.79',
    date: '05/04/2023',
    features: [
      'Added particle cost for bubbles (displayed when required material is higher than 100M)',
      'Added indication of how many particle upgrade left to bubble page',
      'Added Giant Mob Spawn Chance card to the dashboard (near library timer)'
    ],
    fixes: [
      'Fixed a bug on Item Planner when selecting \'Show Missing Items\'',
      'Updated required material for bubble to be capped at 1000M (1B)'
    ]
  },
  {
    ver: '3.1.56',
    gameVer: '1.79',
    date: '04/04/2023',
    features: [
      <Typography>Updated some logic and display for <Link
        href={'https://idleontoolbox.com/account/slab'}>Slab</Link> page</Typography>
    ],
    fixes: ['Fixed a bug with guild data when importing from steam-extractor']
  },
  {
    ver: '3.1.55',
    gameVer: '1.79',
    date: '03/04/2023',
    features: [
      'Added an ability to search by description in Item Browser',
      'Added guild tasks alert to dashboard',
      'Added crystal cooldown alert to dashboard (when reaching max reduction)',
      'Added extra bubbles to \'No Bubble Left Behind\' from W4 merit shop',
      <Typography>Updated logic for <Link href={'https://idleontoolbox.com/tools/item-planner'}>Item
        Planner</Link> page!</Typography>,
      'Added names to sections and made them collapsable',
      'Enabled Item Planner and Item Browser to logged out users as well'
    ],
    fixes: [
      'Fix bug with max traps in dashboard',
      'Fixed a bug with \'Show Missing Item\' in Item Planner'
    ]
  },
  {
    ver: '3.1.54',
    gameVer: '1.79',
    date: '01/04/2023',
    features: ['Added data and assets from version 1.79'],
    fixes: []
  },
  {
    ver: '3.1.53',
    gameVer: '1.78c',
    date: '28/03/2023',
    features: [],
    fixes: ['Fixed a bug where Traps option in also turned off Obols option in dashboard setting',
      'Updated logic for max traps with CALL ME ASH bubble now working globally']
  },
  {
    ver: '3.1.52',
    gameVer: '1.78c',
    date: '28/03/2023',
    features: ['Added gaming dashboard alerts (Max sprouts and sprinkler drops, squirrel and shovel alerts if you haven\'t clicked for over an hour)',
      'Added sprouts and sprinkler drops indication to gaming page'],
    fixes: []
  },
  {
    ver: '3.1.51',
    gameVer: '1.78c',
    date: '27/03/2023',
    features: ['Added data and assets from version 1.78c',
      'Added indication for stamps that you can upgrade based on your stored materials and money'],
    fixes: []
  },
  {
    ver: '3.1.50',
    gameVer: '1.78.0',
    date: '25/03/2023',
    features: ['Added data and assets from version 1.78',
      'Added \'Sort By\' filter for meals (for next level ,lv. 11 and lv. 30)'],
    fixes: ['Fixed the email and password login flow (didn\'t notice it wasn\'t working correctly)']
  },
  {
    ver: '3.1.49',
    gameVer: '1.77.0',
    date: '24/03/2023',
    features: ['Added \'Sort By\' filter for meals (for next level ,lv. 11 and lv. 30)'],
    fixes: ['Fixed library speed calculation']
  },
  {
    ver: '3.1.48',
    gameVer: '1.77.0',
    date: '22/03/2023',
    features: ['Added library timer to dashboard'],
    fixes: ['Updated logic for post office dashboard notification (doesn\'t show up when maxed all boxes)']
  },
  {
    ver: '3.1.47',
    gameVer: '1.77.0',
    date: '21/03/2023',
    features: [<Typography><Link
      href={'https://idleontoolbox.com/dashboard'}>Dashboard</Link> page!</Typography>,
      <Typography>Added a tooltip for boss keys + colo tickets on <Link
        href={'https://idleontoolbox.com/account/general'}>General</Link> page</Typography>,
      <Typography>Added Stamp Reducer indication on <Link
        href={'https://idleontoolbox.com/account/world-3/atom-collider'}>Atom Collider</Link> page</Typography>,
      'Added Subtract Green Stacks option for vials in dashboard (this will subtract 10M from your current amount to make sure you will still have green stack after upgrading)',
      'Added a tooltip for exact quantity for items in storage'],
    fixes: ['Fixed wizard towers max level (from atom collider)', 'Some bug fixes for low level accounts',
      'Added missing W5 catching and chopping targets (ops)', 'Fixed a bug on Vials page']
  },
  {
    ver: '3.1.46',
    gameVer: '1.77.0',
    date: '18/03/2023',
    features: [],
    fixes: ['Update looty (hopefully it is more accurate)', 'Update W5 quest header (visual update)',
      'Updated atoms description with the correct "Total Bonus"',
      'Fixed cooking speed to account for "Fluoride - Void Plate Chef" atom']
  },
  {
    ver: '3.1.45',
    gameVer: '1.77.0',
    date: '17/03/2023',
    features: [],
    fixes: ['Added Elemental Sorcerer family bonus to talent levels']
  },
  {
    ver: '3.1.44',
    gameVer: '1.77.0',
    date: '15/03/2023',
    features: ['Added extra printer slots', 'Added calculation for \'Polytheism\' talent of Elemental Sorcerer'],
    fixes: []
  },
  {
    ver: '3.1.43',
    gameVer: '1.77.0',
    date: '04/03/2023',
    features: ['Updated the website with 1.77.0 data and assets'],
    fixes: []
  },
  {
    ver: '3.1.42',
    gameVer: '1.76.0',
    date: '24/02/2023',
    features: ['Updated the website with 1.76.0 data and assets', 'Added new constellations'],
    fixes: ['Carry bags order']
  },
  {
    ver: '3.1.41',
    gameVer: '1.75.1',
    date: '10/02/2023',
    features: ['Added materials per hour for refinery page'],
    fixes: []
  },
  {
    ver: '3.1.40',
    gameVer: '1.75.1',
    date: '10/02/2023',
    features: ['Updated the website with 1.75.1 data and assets'],
    fixes: []
  },
  {
    ver: '3.1.39',
    gameVer: '1.75',
    date: '10/02/2023',
    features: ['Updated the website with 1.75 data and assets'],
    fixes: []
  },
  {
    ver: '3.1.38',
    gameVer: '1.74',
    date: '09/02/2023',
    features: [],
    fixes: ['minor issue with captain exp requirement']
  },
  {
    ver: '3.1.37',
    gameVer: '1.74',
    date: '31/01/2023',
    features: ['Update the website with 1.74 data and assets',
      'Added "King of the remembrance" calculation to printer'],
    fixes: ['Shrine bonus is now calculated correctly (hopefully)',
      'Added extra levels from symbol talents and bear god',
      'Fixed family bonuses to account for The Family Guy talent']
  },
  {
    ver: '3.1.36',
    gameVer: '1.73',
    date: '23/01/2023',
    features: [],
    fixes: ['Fixed atom collider bug when freshly opened']
  },
  {
    ver: '3.1.35',
    gameVer: '1.73',
    date: '11/01/2023',
    features: ['Added images and data from version 1.73'],
    fixes: ['Fixed sigil bonuses']
  },
  {
    ver: '3.1.34',
    gameVer: '1.72',
    date: '11/01/2023',
    features: ['Added images and data from version 1.72', <Typography>Added <Link
      href={'https://idleontoolbox.com/account/world-3/atom-collider'}>Atom Collider</Link> page</Typography>],
    fixes: []
  },
  {
    ver: '3.1.33',
    gameVer: '1.71',
    date: '06/01/2023',
    features: ['Added library checkouts counter with breakpoints for 16, 18, 20 on Account -> General page (let me know if the timers are off)',
      'Added percentage completed of the boat trip to the island'],
    fixes: []
  },
  {
    ver: '3.1.32',
    gameVer: '1.71',
    date: '31/12/2022',
    features: [],
    fixes: ['Fixed a bug where accounts without world 5 data would crash']
  },
  {
    ver: '3.1.31',
    gameVer: '1.71',
    date: '30/12/2022',
    features: ['Added max possible nugget roll possible', 'Added the required resources for a boat upgrade'],
    fixes: ['Fixed a bug with islands names in sailing']
  },
  {
    ver: '3.1.30',
    gameVer: '1.71',
    date: '29/12/2022',
    features: ['Added chests, boats and captains display', 'Added crystal chance breakdown',
      'Added divinity style to the activity filter when character is afk in divinity'],
    fixes: ['Added indication for lab by linking Goharut as a god']
  },
  {
    ver: '3.1.29',
    gameVer: '1.71',
    date: '28/12/2022',
    features: ['Added timer for acorns in gaming page'],
    fixes: ['Fixed gaming upgrades bonus and cost']
  },
  {
    ver: '3.1.28',
    gameVer: '1.71',
    date: '27/12/2022',
    features: ['Added a timer for dirty shovel (+ nuggets break points)',
      'Applied most artifacts bonuses all over the website',
      'Added tooltip over printer items showing the boosted value from lab,artifacts,gods',
      'Divinity - now correctly showing unlocked gods'],
    fixes: ['Sigils not calculated with artifacts bonus']
  },
  {
    ver: '3.1.27',
    gameVer: '1.70',
    date: '26/12/2022',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-5/sailing'}>Sailing</Link> page</Typography>,
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-5/divinity'}>Divinity</Link> page</Typography>,
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-5/gaming'}>Gaming</Link> page</Typography>
    ],
    fixes: ['Added refinery speed stamp to refinery calculations', 'Fixed minor bug with un-acquired stamps']
  },
  {
    ver: '3.1.26',
    gameVer: '1.70',
    date: '23/12/2022',
    features: [],
    fixes: ['Added missing meals (from world 5)', 'Added basic logic for deities to activate lab']
  },
  {
    ver: '3.1.25',
    gameVer: '1.70',
    date: '22/12/2022',
    features: [],
    fixes: ['Added world 5 quests npc', 'Added world 5 vials', 'Added world 5 cards', 'Added world 5 death note',
      'Added world 5 bubbles']
  },
  {
    ver: '3.1.24',
    gameVer: '1.70',
    date: '20/12/2022',
    features: [],
    fixes: ['Fixed small calculation error in max worship']
  },
  {
    ver: '3.1.23',
    gameVer: '1.70',
    date: '19/12/2022',
    features: ['Added data and assets for world 5!'],
    fixes: ['Fixed timer in "Stats" filter to count up instead of down (please let me know if there are any issue with timers)']
  },
  {
    ver: '3.1.22',
    gameVer: '1.60',
    date: '21/11/2022',
    features: [],
    fixes: ['Fixed small calculation error in cooking page', 'Added missing Demon Genie icon',
      'Added exp per hour to exp calculator']
  },
  {
    ver: '3.1.21',
    gameVer: '1.60',
    date: '11/10/2022',
    features: [],
    fixes: ['Fixed total mat printed fixed']
  },
  {
    ver: '3.1.20',
    gameVer: '1.60',
    date: '09/10/2022',
    features: ['Added boop to zow/chow view', 'Added total material printed to Account -> General'],
    fixes: []
  },
  {
    ver: '3.1.19',
    gameVer: '1.60',
    date: '15/09/2022',
    features: ['Added additional information to anvil, worship and trap pages'],
    fixes: []
  },
  {
    ver: '3.1.18',
    gameVer: '1.60',
    date: '09/08/2022',
    features: ['Added an option to hide capped meals', 'Added progress indicator for cards',
      'Cards you haven\'t found will appear with low opacity'],
    fixes: []
  },
  {
    ver: '3.1.17',
    gameVer: '1.60',
    date: '30/07/2022',
    features: [],
    fixes: ['Fixed AFK time in stats', 'Fixed obols ordering']
  },
  {
    ver: '3.1.16',
    gameVer: '1.60',
    date: '12/07/2022',
    features: ['Updated data to patch 1.60'],
    fixes: []
  },
  {
    ver: '3.1.15',
    gameVer: '1.59',
    date: '08/07/2022',
    features: ['Added number of ladles needed for level up in meals page'],
    fixes: ['Fixed meal speed calculations', 'Fixed overflowing ladle calculations']
  },
  {
    ver: '3.1.14',
    gameVer: '1.59',
    date: '08/07/2022',
    features: [<Typography>Added total critters calculations to <Link
      href={'https://idleontoolbox.com/account/world-3/traps'}>Traps</Link> page</Typography>],
    fixes: []
  },
  {
    ver: '3.1.13',
    gameVer: '1.59',
    date: '08/07/2022',
    features: ['Added an option to login with email and password (I\'m still not saving anything anywhere so don\'t worry)'],
    fixes: ['Fixed a bug in traps page caused when there\'s no trap box equipped']
  },
  {
    ver: '3.1.12',
    gameVer: '1.59',
    date: '05/07/2022',
    features: [<Typography>Added sections to the <Link
      href={'https://idleontoolbox.com/tools/item-planner'}>item planner</Link> page that allows you to track several
      items separately</Typography>,
      'Updated the website data with 1.59 patch'],
    fixes: []
  },
  {
    ver: '3.1.11',
    gameVer: '1.58',
    date: '02/07/2022',
    features: [],
    fixes: ['Cogstruction: fix for empties cog array']
  },
  {
    ver: '3.1.10',
    gameVer: '1.58',
    date: '28/06/2022',
    features: [<Typography>Added trap type, quantity and exp (by hovering the trap) to the <Link
      href={'https://idleontoolbox.com/account/world-3/traps'}>Traps</Link> page</Typography>],
    fixes: []
  },
  {
    ver: '3.1.8',
    gameVer: '1.58',
    date: '14/06/2022',
    features: ['Added meal speed contribution view'],
    fixes: []
  },
  {
    ver: '3.1.7',
    gameVer: '1.58',
    date: '01/06/2022',
    features: [
      <Typography>Added <Link
        href={'https://idleontoolbox.com/account/world-2/cauldrons'}>Cauldrons</Link> page to view all cauldrons and
        cauldrons upgrades from p2w tab</Typography>
    ],
    fixes: []
  },
  {
    ver: '3.1.6',
    gameVer: '1.58',
    date: '30/05/2022',
    features: ['Updated to version 1.58'],
    fixes: []
  },
  {
    ver: '3.1.5',
    gameVer: '1.57',
    date: '26/05/2022',
    features: [
      <Typography>Added builds from idleon companion under Tools and can be accessed like this <Link
        href={'https://idleontoolbox.com/tools/builds?b=barbarian&c=1'}>https://idleontoolbox.com/tools/builds?b=barbarian&c=1</Link> (The
        new classes are still missing builds, let me know if you want to add some)</Typography>,
      <Typography>Added forge upgrades tab to the <Link
        href={'https://idleontoolbox.com/account/world-1/forge'}>Forge</Link> page</Typography>,
      <Typography>Added claims counter for spices under to the <Link
        href={'https://idleontoolbox.com/account/world-4/cooking'}>Cooking</Link> page</Typography>

    ],
    fixes: []
  },
  {
    ver: '3.1.4',
    gameVer: '1.57',
    date: '26/05/2022',
    features: ['Added coin cost to max calculation for anvil', 'Small refinery visual bug fix'],
    fixes: []
  },
  {
    ver: '3.1.3',
    gameVer: '1.57',
    date: '24/05/2022',
    features: ['Added an option to apply Overflowing ladle (Blood Berserker talent) to meals'],
    fixes: []
  },
  {
    ver: '3.1.2',
    gameVer: '1.57',
    date: '24/05/2022',
    features: ['Apocalypses page under Account tab'],
    fixes: []
  },
  {
    ver: '3.1.1',
    gameVer: '1.57',
    date: '24/05/2022',
    features: [],
    fixes: ['Hopefully fixed lab calculations']
  },
  {
    ver: '3.1.0',
    gameVer: '1.57',
    date: '23/05/2022',
    features: [
      'Updated all data to version 1.57',
      '(Things might still be inaccurate, I\'m still updating the formulas to account for all the new stuff)',
      'Added a light version of a "Public Profile" using pastebin to import your data, instructions can be found on the button above (let me know if you experience any kind of problems in any type of connection)'
    ],
    fixes: []
  },
  {
    ver: '3.0.10',
    gameVer: '1.56.1',
    date: '22/05/2022',
    features: [],
    fixes: [
      'Fixed a bug with dungeons happy hour timer counting up',
      'Fixed a bug with cogstruction data export'
    ]
  },
  {
    ver: '3.0.9',
    gameVer: '1.56.1',
    date: '21/05/2022',
    features: [],
    fixes: [
      'Fixed sorting meals logic',
      'Fixed meals cost calculations']
  },
  {
    ver: '3.0.8',
    gameVer: '1.56.1',
    date: '21/05/2022',
    features: [
      'Added towers page under Account -> World 3'
    ],
    fixes: []
  },
  {
    ver: '3.0.7',
    gameVer: '1.56.1',
    date: '20/05/2022',
    features: [
      '(Re-)Added the item browser which lets you find an item anywhere in your account'
    ],
    fixes: []
  },
  {
    ver: '3.0.6',
    gameVer: '1.56.1',
    date: '20/05/2022',
    features: [
      'Added \'chance not to consume food\' percentage in \'Stats\' filter'
    ],
    fixes: []
  },
  {
    ver: '3.0.5',
    gameVer: '1.56.1',
    date: '19/05/2022',
    features: [],
    fixes: [
      'Added doubling bonus chips to the calculations of cards and star signs',
      'Fixed a small bug with displaying cards'
    ]
  },
  {
    ver: '3.0.4',
    gameVer: '1.56.1',
    date: '19/05/2022',
    features: [
      'Added minigame and library currency to Account -> General',
      'Small visual update for dungeons'
    ],
    fixes: []
  },
  {
    ver: '3.0.3',
    gameVer: '1.56.1',
    date: '19/05/2022',
    features: ['Quick and dirty storage page'],
    fixes: []
  },
  {
    ver: '3.0.2',
    gameVer: '1.56.1',
    date: '18/05/2022',
    features: [],
    fixes: ['Re-added points distribution in anvil details']
  },
  {
    ver: '3.0.1',
    gameVer: '1.56.1',
    date: '18/05/2022',
    features: [],
    fixes: ['Fixed a visual bug in construction page', 'Fixed calculation of anvil details']
  },
  {
    ver: '3.0.0',
    gameVer: '1.56.1',
    date: '12/05/2022',
    features: ['Reworked the website - the website is now responsive and can be used in mobile as well!',
      'WIP: builds (from idleon companion)'],
    fixes: []
  }
];
