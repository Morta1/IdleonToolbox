import { getRawShopItems } from '@parsers/shops';
import { getRawRefinerySalts } from '@parsers/misc';
import { getPrinterExclusions } from '@parsers/world-3/printer';
import { getClassTalentPicker, getCrystalCountdownSkills } from '@parsers/talents';
import { MINE_CURRENCY_UPGRADE_INDICES } from '@parsers/world-7/minehead';
import { REEF_ICONS } from '@parsers/world-7/coralReef';
import { ORBLET_UPGRADE_KEYS } from '@parsers/class-specific/royalGuardian';
import { ATOM_KEYS } from '@parsers/world-3/atomCollider';
import { bellOptions } from '@utility/migrations';
import { getOreMuncherUpgradeIcons } from '@parsers/world-1/oreMunchers';
import { LAMP_WISH_ICONS } from '@parsers/world-5/caverns/the-lamp';

export const baseTrackers = {
  version: 83,
  account: {
    General: {
      tasks: {
        checked: true,
        options: [{
          name: 'tasks',
          type: 'array',
          category: 'Worlds',
          props: { value: [1, 2, 3, 4].toSimpleObject() },
          checked: true
        }]
      },
      materialTracker: { checked: true, options: [] },
      guild: { checked: true, options: [{ name: 'daily', checked: true }, { name: 'weekly', checked: true }] },
      shops: {
        checked: true,
        options: [{
          name: 'shops', type: 'array', props: { value: getRawShopItems(), type: 'img' }, checked: true
        }]
      },
      etc: {
        checked: true,
        options: [
          { name: 'dungeonTraits', checked: true },
          { name: 'weeklyDungeonBoost', checked: true },
          { name: 'randomEvents', checked: true },
          { name: 'dailyGift', checked: true },
          { name: 'unopenedGifts', checked: true },
          { name: 'hoops', checked: true },
          { name: 'darts', checked: true },
          { name: 'eventPlays', checked: false },
          { name: 'keys', checked: true },
          {
            name: 'miniBosses',
            type: 'input',
            props: { label: 'Bosses threshold', value: 2, minValue: 1 },
            checked: true
          },
          {
            name: 'bossRespawns',
            type: 'array',
            checked: true,
            helperText: 'Alert when Dr Defecaus or Baba Yaga is up, based on the timers. Each boss can be turned off on its own',
            props: { value: { drDefecaus: true, babaYaga: true } }
          },
          { name: 'newCharacters', checked: true },
          { name: 'gemsFromBosses', checked: true },
          { name: 'familyObols', checked: true },
          { name: 'freeCompanion', checked: true },
          { name: 'petMartGems', checked: true },
          {
            name: 'tournamentRegister',
            checked: true,
            helperText: 'Alert when you have not registered for the current Pet Tournament'
          },
          {
            name: 'tournamentRogBonus',
            checked: true,
            helperText: 'Alert before Pet Tournament registration when Compounding Outposting is on Construction or Spelunking Stamina'
          },
          {
            name: 'raidRegister',
            checked: true,
            helperText: 'Alert when you have not registered for the current Raid'
          },
          {
            name: 'dailyCrystals',
            checked: true,
            helperText: 'Alert when daily guaranteed crystal kills remain'
          },
          {
            name: 'arcanistDailyDrops',
            type: 'array',
            category: 'arcanistDailyDrops',
            checked: true,
            helperText: 'Alert when Arcanist weapon or ring drops remain for today. Each drop type can be turned off on its own',
            props: { value: { weapon: true, ring: true } }
          },
          {
            name: 'topOfTheMornin',
            checked: true,
            helperText: 'Alert when Top of the Mornin\' kills remain for today'
          },
          {
            name: 'glimmerwickCandle',
            checked: true,
            helperText: 'Alert when you own a Glimmerwick Candle and haven\'t wished on it today'
          }
        ]
      }
    },
    'World 1': {
      stamps: {
        checked: true,
        options: [
          { name: 'gildedStamps', checked: true },
          { name: 'showGildedWhenNoAtomDiscount', checked: false },
          {
            name: 'affordableStampLevels',
            type: 'input',
            checked: true,
            helperText: 'Stamps you can level with your account coins',
            props: {
              label: 'Max coin spend',
              value: 25,
              minValue: 1,
              maxValue: 100,
              endAdornment: '%',
              helperText: ''
            }
          },
          {
            name: 'exaltedStamps',
            checked: true,
            helperText: 'Alert when you have compass exalted stamps you haven\'t applied yet'
          }
        ]
      },
      statues: {
        checked: true,
        options: [{ name: 'readyToUpgrade', checked: true }]
      },
      owl: {
        checked: true,
        options: [{ name: 'featherRestart', checked: true }, { name: 'megaFeatherRestart', checked: true }]
      },
      forge: {
        checked: true,
        options: [{ name: 'emptySlots', checked: true }]
      },
      oreMunchers: {
        checked: true,
        options: [
          { name: 'affordableUpgrades', checked: true },
          {
            name: 'upgrades', type: 'array', checked: true,
            props: { value: Object.fromEntries(Object.keys(getOreMuncherUpgradeIcons()).map((name) => [name, true])), type: 'select' }
          }
        ]
      },
      resourceFund: {
        checked: true,
        options: [{ name: 'affordableUpgrades', checked: true }]
      }
    },
    'World 2': {
      alchemy: {
        checked: true,
        options: [
          { name: 'bargainTag', checked: true, category: 'liquidShop' },
          { name: 'gems', checked: true },
          { name: 'sigils', checked: true, category: 'sigils' },
          {
            name: 'liquids',
            category: 'liquids',
            type: 'input',
            props: { label: 'Liquid percent', value: 90, maxValue: 100, minValue: 0 },
            checked: true
          },
          {
            name: 'liquidUpgrades',
            type: 'input',
            props: { label: 'Levels threshold', value: 5, minValue: 1 },
            checked: false
          },
          { name: 'vials', category: 'vials', checked: true },
          { name: 'vialsAttempts', checked: true },
          {
            name: 'p2wUpgrades',
            checked: true,
            helperText: 'Cauldron and liquid p2w upgrades you can level with your account coins'
          },
          { name: 'subtractGreenStacks', checked: true },
          { name: 'alternateParticles', checked: true }
        ]
      },
      islands: {
        checked: true,
        options: [
          {
            name: 'unclaimedDays',
            type: 'input',
            props: { label: 'Threshold', value: 1, minValue: 1 },
            checked: true
          },
          { name: 'shimmerIsland', checked: true },
          { name: 'garbageUpgrade', checked: true },
          {
            name: 'collectibleGarbage',
            type: 'input',
            props: { label: 'Threshold', value: 80, minValue: 1, maxValue: 100 },
            checked: true,
            helperText: 'A single collection is capped at 100 garbage, anything above it is lost'
          },
          {
            name: 'crystalIsland',
            type: 'input',
            props: { label: 'Days', value: 13, minValue: 1, maxValue: 14 },
            checked: true,
            helperText: 'Alert when Crystal Island has this many unclaimed days. It caps at 14 days, and a capped island spawns fewer giant crystal mobs (15) than 13 days does (27)'
          }
        ]
      },
      postOffice: {
        checked: true,
        options: [
          {
            name: 'dailyShipments', type: 'array',
            category: 'dailyShipments', checked: true, props: { value: [1, 2, 3, 4, 5, 6].toSimpleObject() }
          },
          { name: 'showAlertOnlyWhen0Shields', checked: false, helperText: 'Daily shipments alert' }
        ]
      },
      arcade: {
        checked: true, options: [
          { name: 'balls', checked: true },
          {
            name: 'unmaxedRotation',
            checked: true,
            helperText: 'Alert when the current arcade shop rotation has upgrades below max level'
          },
          {
            name: 'includeSuper',
            checked: false,
            helperText: 'Also alert when a rotation upgrade is maxed but not Super-upgraded (Lv 101)'
          },
          {
            name: 'includeOmega',
            checked: false,
            helperText: 'Also alert when a rotation upgrade is not Omega-upgraded yet (Lv 102)'
          }
        ]
      },
      weeklyBosses: {
        checked: true,
        options: [
          {
            name: 'daily',
            checked: true,
            helperText: 'Alert when you haven\'t reset the W2 boss raid today (bonus class exp and damage)'
          },
          {
            name: 'trophy',
            checked: true,
            helperText: 'Alert until you\'ve beaten 5 skulls this week, the point where trophies stop dropping'
          }
        ]
      },
      killRoy: {
        checked: true,
        options: [
          { name: 'general', checked: true, helperText: 'Alert when Killroy is available' },
          {
            name: 'underHundredKills',
            checked: true,
            helperText: 'Alert when current Killroy has monsters below 100 kills (for equinox)'
          },
          { name: 'skulls', checked: true, helperText: 'Alert when you have unspent killroy skulls' }
        ]
      },
      kangaroo: {
        checked: true,
        options: [
          {
            name: 'shinyThreshold',
            type: 'input',
            props: { label: 'Shiny Catch %', value: 100, minValue: 100 },
            checked: true
          },
          { name: 'fisherooReset', checked: true },
          { name: 'greatestCatch', checked: true },
          { name: 'respecCost', checked: true }]
      }
    },
    'World 3': {
      printer: {
        checked: true,
        options: [
          {
            name: 'includeResource',
            type: 'array',
            props: { value: getPrinterExclusions(), type: 'img' },
            checked: true,
            category: 'atoms',
            helperText: 'Exclude'
          },
          { name: 'showAlertWhenFull', checked: false }]
      },
      deathNote: {
        checked: true,
        options: [{ name: 'celestialSkull', checked: true }]
      },
      library: {
        checked: true,
        options: [{
          name: 'books',
          type: 'input',
          props: { label: 'Book threshold', value: 20, minValue: 1 },
          checked: true
        }]
      },
      construction: {
        checked: true, options: [
          { name: 'flags', checked: true },
          { name: 'buildings', checked: true },
          { name: 'idleShrines', checked: true },
          {
            name: 'materials', type: 'array', props: { value: getRawRefinerySalts(), type: 'img' },
            checked: true,
            category: 'Materials'
          },
          {
            name: 'matsThreshold',
            type: 'input',
            props: { label: 'Materials lead time', value: 0, minValue: 0, endAdornment: 'h' },
            checked: true,
            helperText: 'Alert this many hours before a salt runs out of materials (0 alerts only once they are gone)'
          },
          {
            name: 'rankUp', type: 'array', props: { value: getRawRefinerySalts(), type: 'img' },
            checked: true,
            category: 'Refinery Rank up'
          },
          {
            name: 'saltBalance', type: 'array', props: { value: getRawRefinerySalts(), type: 'img' },
            checked: true,
            category: 'Refinery salt balance'
          },
          {
            name: 'saltBalanceDirection',
            type: 'array',
            category: 'Alert when a salt is',
            props: { value: { 'At or past its limit': true, 'Below its limit': false } },
            checked: true,
            helperText: 'The limit is the highest rank the previous salt can keep fuelled'
          }
        ]
      },
      hatRack: {
        checked: true,
        options: [{ name: 'hatsMissing', checked: true }]
      },
      worship: {
        checked: true,
        options: [{ name: 'dailyAllQuick', checked: true }]
      },
      equinox: {
        checked: true, options: [
          { name: 'bar', checked: true },
          { name: 'challenges', checked: true },
          {
            name: 'foodLust',
            type: 'input',
            props: { label: 'Stacks threshold', value: 14, minValue: 1, maxValue: 14 },
            checked: true,
            helperText: 'Alerts once you hold this many stacks, capped at your Food Lust level, so the default only alerts when Food Lust is maxed'
          }
        ]
      },
      atomCollider: {
        checked: true, options: [{
          name: 'stampReducer',
          type: 'input',
          props: { label: 'Threshold', value: 90, maxValue: 90, minValue: 0, endAdornment: '%' },
          checked: true
        }, {
          name: 'upgradeable',
          type: 'array',
          category: 'Alert when your particles can upgrade these atoms',
          props: { value: Object.fromEntries(ATOM_KEYS.map((key) => [key, true])) },
          checked: true
        }]
      },
      traps: {
        checked: true,
        options: [{ name: 'trapsOverdue', checked: true }]
      }
    },
    'World 4': {
      breeding: {
        checked: true,
        options: [
          { name: 'eggs', checked: true },
          {
            name: 'eggsRarity',
            type: 'input',
            props: {
              label: 'Eggs rarity',
              value: 1,
              minValue: 1,
              maxValue: 11,
              helperText: '1=Base, 2=Copper, 3=Iron ... 9=Starfire, 10=Dreadlo, 11=Godshard'
            },
            checked: false
          },
          { name: 'shinies', type: 'input', props: { label: 'Level threshold', value: 5 }, checked: true },
          { name: 'breedability', type: 'input', props: { label: 'Level threshold', value: 5 }, checked: true }
        ]
      },
      cooking: {
        checked: true,
        options: [
          { name: 'spices', checked: true },
          {
            name: 'ribbons',
            type: 'input',
            props: {
              label: 'Ribbons threshold',
              value: 0,
              maxValue: 28,
              minValue: 0,
              helperText: 'Empty ribbon slots'
            },
            checked: true
          },
          { name: 'ribbonPairs', checked: false },
          { name: 'meals', checked: true, category: 'meals' },
          { name: 'alertOnlyCookedMeal', checked: false },
          { name: 'cookingMastery', checked: true },
          {
            name: 'mealLadleCost',
            type: 'input',
            props: { label: 'Ladles threshold', value: 1, minValue: 0, helperText: 'Next level cost in ladles' },
            checked: false
          },
          { name: 'includeOverflowingLadle', checked: false }
        ]
      },
      laboratory: {
        checked: true, options: [
          { name: 'chipsRotation', checked: true },
          { name: 'jewelsRotation', checked: true }
        ]
      },
      tome: {
        checked: true,
        options: [
          {
            name: 'nametagClaim',
            checked: true,
            helperText: 'Alert when Tome ranking nametags are available to claim'
          }
        ]
      },
      capeVine: {
        checked: true,
        options: [
          { name: 'capesMissing', checked: true },
          { name: 'goldenVine', checked: true }
        ]
      }
    },
    'World 5': {
      gaming: {
        checked: true, options: [
          { name: 'sprouts', checked: true },
          { name: 'drops', checked: true },
          {
            name: 'squirrel',
            type: 'input',
            props: { label: 'Hours threshold', value: 1, minValue: 1 },
            checked: true
          },
          { name: 'shovel', type: 'input', props: { label: 'Hours threshold', value: 1, minValue: 1 }, checked: true },
          { name: 'bogLog', checked: true },
          {
            name: 'snail',
            type: 'input',
            props: { label: 'Success chance threshold', value: 90, minValue: 1, maxValue: 100 },
            checked: true
          }
        ]
      },
      sailing: {
        checked: true,
        options: [
          { name: 'captains', checked: true },
          {
            name: 'alwaysAlertEnderCaptains',
            checked: false,
            helperText: 'Alert on every Ender captain in the shop, even when all your captains are already Ender and its stats are not higher. Works without Better captain in the shop'
          },
          { name: 'chests', checked: true }
        ]
      },
      hole: {
        checked: true,
        options: [
          {
            name: 'buckets', type: 'input',
            props: { label: 'Sediment threshold', value: 1000, minValue: 0, helperText: 'Set 0 for max' },
            checked: true
          },
          { name: 'motherlode', checked: true },
          { name: 'evertree', checked: true },
          { name: 'bottomlessTrench', checked: true },
          {
            name: 'braveryPercent',
            checked: true,
            type: 'input',
            props: { label: 'Max linear multi threshold', value: 0, minValue: 0, maxValue: 100, helperText: '%' }
          },
          ...bellOptions,
          {
            name: 'theHarp',
            checked: true,
            type: 'input',
            props: { label: 'Power threshold', value: 100, minValue: 1, helperText: '%' }
          },
          { name: 'theHive', checked: true },
          { name: 'grotto', checked: true },
          {
            // Only the Opals wish starts on: most others are cheap enough to be affordable nearly all the time
            name: 'lampWishes', type: 'array', checked: true,
            props: { value: Object.fromEntries(Object.keys(LAMP_WISH_ICONS).map((icon) => [icon, icon === 'HoleLampUpg2'])), type: 'img' }
          },
          { name: 'gambit', checked: true },
          {
            name: 'justicePercent',
            checked: true,
            type: 'input',
            props: { label: 'Max linear multi threshold', value: 0, minValue: 0, maxValue: 100, helperText: '%' }
          },
          { name: 'villagersLevelUp', checked: true },
          {
            name: 'wisdomPercent',
            checked: true,
            type: 'input',
            props: { label: 'Max linear multi threshold', value: 0, minValue: 0, maxValue: 100, helperText: '%' }
          },
          {
            name: 'jars',
            checked: true,
            type: 'input',
            props: { label: 'Jars threshold', value: 120, minValue: 1, maxValue: 120, helperText: 'Max of 120 jars' }
          },
          { name: 'studyLevelUp', checked: true },
          { name: 'jarsFull', checked: true },
          {
            name: 'lanterns',
            checked: true,
            type: 'input',
            props: {
              label: 'Remaining lanterns threshold',
              value: 1,
              minValue: 1,
              maxValue: 12,
              helperText: 'Daily cap is 12'
            }
          }
        ]
      }
    },
    'World 6': {
      sneaking: {
        checked: true,
        options: [
          {
            name: 'lastLooted',
            type: 'input',
            props: { label: 'Last looted', value: 120, minValue: 0, helperText: 'in minutes' },
            checked: true
          },
          { name: 'remainingPristineRolls', checked: true },
          { name: 'remainingSymbolRolls', checked: true }
        ]
      },
      beanstalk: {
        checked: true,
        options: [{
          name: 'readyToPlant',
          checked: true,
          helperText: 'Alert when you own enough of a golden food to rank it up on the beanstalk'
        }]
      },
      farming: {
        checked: true,
        options: [
          {
            name: 'plots',
            type: 'input',
            props: { label: 'OG Threshold', value: 0, minValue: 0, helperText: '1=x2, 2=x4, 3=x8, 4=x16' },
            checked: true
          },
          {
            name: 'finishedPlots',
            type: 'input',
            checked: false,
            helperText: 'How long you\'ll wait for a plot to double. Plots slower than this get flagged - collect them to start the doubling over',
            props: { label: 'Hours', value: 168, minValue: 1, maxValue: 8760, helperText: '' }
          },
          {
            name: 'totalCrops',
            type: 'input',
            props: { label: 'Crop Threshold', value: 1, minValue: 1, helperText: '' },
            checked: false
          },
          { name: 'missingPlots', checked: true },
          {
            name: 'beanTrade',
            type: 'input',
            props: { label: 'Bean trade value', value: 1, minValue: 1, helperText: '' },
            checked: false
          },
          { name: 'exoticPurchases', checked: true },
          {
            name: 'rankPoints',
            type: 'input',
            props: { label: 'Points Threshold', value: 1, minValue: 1, helperText: '' },
            checked: true
          }
        ]
      },
      summoning: {
        checked: true,
        options: [
          {
            name: 'familiar',
            checked: true,
            type: 'input',
            props: { label: 'Threshold', value: 10, minValue: 0, helperText: '' }
          },
          { name: 'battleAttempts', checked: true },
          {
            name: 'familiarExp',
            checked: true,
            type: 'input',
            props: { label: 'Hours', value: 24, minValue: 1, helperText: '' }
          },
          { name: 'familiarLevelUp', checked: false },
          { name: 'doublers', checked: true }
        ]
      },
      etc: {
        checked: true,
        options: [
          {
            name: 'emperor',
            type: 'input',
            props: { label: 'Attempts', value: 19 },
            checked: true,
            helperText: 'Alerts at this number, or earlier if your next daily refill would be lost'
          }
        ]
      }
    },
    'World 7': {
      royalGuardian: {
        checked: true,
        options: [
          {
            name: 'idleOutposts',
            checked: true,
            helperText: 'Alert when an outpost is connected to an empty resource and another in range still has some'
          },
          {
            name: 'unwiredOutposts',
            checked: true,
            helperText: 'Alert when an outpost has no resource connected, and one is in range'
          },
          {
            name: 'idleSupportCamps',
            checked: true,
            helperText: 'Alert when a support camp isn\'t boosting any outpost'
          },
          {
            name: 'unspentPts',
            type: 'input',
            props: { label: 'Unspent PTS per outpost', value: 12, minValue: 1 },
            checked: true,
            helperText: 'Alert when a single outpost holds this many unspent PTS or more'
          },
          {
            name: 'claimableMaps',
            checked: true,
            helperText: 'Alert when a map has met its kill requirement and an outpost can be claimed'
          },
          {
            name: 'idleUnits',
            checked: true,
            helperText: 'Alert when units are clearing a map you have already claimed, or aren\'t assigned anywhere, while their world still has a map left to clear'
          },
          {
            name: 'overkillWorkers',
            type: 'input',
            props: { label: 'Hours to empty within', value: 24, minValue: 1 },
            checked: true,
            helperText: 'Alert when an outpost has more Workers than it needs to empty its resource within this many hours. Workers only add collection rate, so the spare ones could be Traders or Surveyors and earn rank EXP instead. Also lists outposts whose resources are all empty with nothing better in range: all their Workers are spare'
          },
          {
            name: 'overkillBeforeReset',
            checked: true,
            helperText: 'Measure that alert against the time left until the daily reset instead of the hours above. A resource only restocks and gains a level if it is already empty when the reset lands, so this is the deadline that actually matters. Falls back to the hours above if your save is older than the reset'
          },
          {
            name: 'missingWorkers',
            checked: true,
            helperText: 'Alert when a resource will not empty before the daily reset: outposts that can fix it by retraining Traders or Surveyors as Workers, resources whose outposts must retrain together, and resources that need a Savage Stronghold. A resource only restocks and gains a level if it is already empty when the reset lands. Uses the hours above instead when that alert measures against them'
          },
          {
            name: 'idleGuards',
            checked: true,
            helperText: 'Alert when an outpost has Guards whose range it does not need. Guards only add range, so they could be Traders or Surveyors and earn rank EXP instead'
          },
          {
            name: 'parkedGuards',
            checked: false,
            helperText: 'Alert when an outpost has Guards that only reach an empty resource, so they could be Traders or Surveyors until the daily reset. Swapping them drops that connection, so it has to be rewired after every reset'
          },
          {
            name: 'sharedNodes',
            type: 'input',
            props: { label: 'Hours to empty within', value: 24, minValue: 1 },
            checked: true,
            helperText: 'Alert when two outposts are wired to the same resource and one of them empties it within this many hours on its own, so the other is spending a connection slot for nothing. Only when that outpost has another resource with something left in range to move the slot to'
          },
          {
            name: 'tradeRank',
            type: 'input',
            props: { label: 'Trade rank', value: 10, minValue: 1, perWorld: {} },
            checked: false,
            helperText: 'Alert when an outpost reaches this Trade rank while Traders are still assigned to it, so you can move them elsewhere'
          },
          {
            name: 'intelRank',
            type: 'input',
            props: { label: 'Intel rank', value: 10, minValue: 1, perWorld: {} },
            checked: false,
            helperText: 'Alert when an outpost reaches this Intel rank while Surveyors are still assigned to it, so you can move them elsewhere'
          },
          {
            name: 'commandRank',
            type: 'input',
            props: { label: 'Command rank', value: 6, minValue: 1, perWorld: {} },
            checked: false,
            helperText: 'Alert when an outpost reaches this Command rank while Commanders are still sent to it, so you can move them elsewhere'
          },
          {
            name: 'militaryRank',
            type: 'input',
            props: { label: 'Military rank', value: 10, minValue: 1, perWorld: {} },
            checked: false,
            helperText: 'Alert when an outpost reaches this Military rank while Knights are still sent to it, so you can move them elsewhere'
          },
          {
            name: 'purityRank',
            type: 'input',
            props: { label: 'Purity rank', value: 10, minValue: 1, perWorld: {} },
            checked: false,
            helperText: 'Alert when an outpost reaches this Purity rank while Priests are still sent to it, so you can move them elsewhere'
          },
          {
            name: 'restockLocked',
            checked: true,
            helperText: 'Alert until you buy Resource Replenish in the armory, the one-time upgrade that refills empty resources every day. It goes away once bought'
          },
          {
            name: 'orbletMarket',
            type: 'array',
            category: 'Alert when your Orblets can buy these Orblet Market upgrades',
            props: { value: Object.fromEntries(ORBLET_UPGRADE_KEYS.map((key) => [key, true])) },
            checked: true
          }
        ]
      },
      gallery: {
        checked: true,
        options: [{ name: 'trophiesMissing', checked: true }, { name: 'nametagsMissing', checked: true }]
      },
      spelunking: {
        checked: true,
        options: [
          { name: 'pageReads', checked: true },
          {
            name: 'fullStaminaCharacters',
            type: 'input',
            props: { label: 'Characters threshold', value: 1, minValue: 1 },
            checked: true
          },
          {
            name: 'staminaPercent',
            type: 'input',
            props: { label: 'Stamina %', value: 50, minValue: 1, maxValue: 100 },
            checked: false
          },
          {
            name: 'staminaPercentCharacters',
            type: 'input',
            props: { label: 'Characters threshold', value: 1, minValue: 1 },
            checked: true
          },
          {
            name: 'overstimLevel',
            type: 'input',
            props: { label: 'Overstim level threshold', value: 1, minValue: 1 },
            checked: true
          }
        ]
      },
      legendTalents: {
        checked: true,
        options: [{ name: 'pointsLeftToSpend', checked: true }, { name: 'cheaperMasterclassUpgrades', checked: true }]
      },
      zenithMarket: {
        checked: true,
        options: [
          { name: 'doubleCluster', checked: true },
          {
            name: 'clusterFarming',
            type: 'array',
            category: 'Alert when Cluster Farming is',
            props: { value: { Off: true, On: false } },
            checked: true
          }
        ]
      },
      construction: {
        checked: true,
        options: [{ name: 'jeweledCogs', checked: true }]
      },
      coralReef: {
        checked: true,
        options: [
          {
            name: 'reefUpgrades',
            type: 'array',
            category: 'Alert when you can afford these reef upgrades',
            props: { value: Object.fromEntries(Object.keys(REEF_ICONS).map((icon) => [icon, true])), type: 'img' },
            checked: true
          }
        ]
      },
      minehead: {
        checked: true,
        options: [
          { name: 'dailyTries', checked: true },
          {
            name: 'currencyUpgrades',
            type: 'array',
            category: 'Alert when you can afford these mine currency upgrades',
            props: {
              value: Object.fromEntries(MINE_CURRENCY_UPGRADE_INDICES.map((index) => [`MineUpg${index}`, true])),
              type: 'img'
            },
            checked: true
          }
        ]
      },
      research: {
        checked: true,
        options: [
          {
            name: 'insightLevel',
            type: 'input',
            props: { label: 'Insight level threshold', value: 3, minValue: 1 },
            checked: true
          },
          { name: 'observationRollsLeft', checked: true },
          { name: 'unspentGridPoints', checked: true }
        ]
      },
      sushiStation: {
        checked: true,
        options: [
          { name: 'fuelFull', checked: true },
          {
            name: 'shakerUses',
            type: 'array',
            props: { value: { SushiUpg17: true, SushiUpg18: true, SushiUpg19: true }, type: 'img' },
            checked: true
          },
          { name: 'knowledgeLevelUp', checked: true },
        ]
      },
      jellyOperator: {
        checked: true,
        options: [
          {
            name: 'operationsLeft',
            type: 'input',
            checked: true,
            helperText: 'Alert when you have at least this many Jelly operations left for today',
            props: { label: 'Min operations', value: 1, minValue: 1, helperText: '' }
          },
          { name: 'slotsToBuy', checked: true, helperText: 'Alert when you can unlock more Jelly slots' },
          { name: 'emptySlots', checked: true, helperText: 'Alert when open Jelly slots have no cell on them' },
          { name: 'virusesUnplaced', checked: true, helperText: 'Alert when you can place more Viruses' }
        ]
      },
      menagerie: {
        checked: true,
        options: [
          { name: 'claimableMissions', checked: true, helperText: 'Alert when a Menagerie mission is ready to claim' },
          { name: 'affordableUnlocks', checked: true, helperText: 'Alert when you can afford a Menagerie unlock' },
          { name: 'lumiBoost', checked: true, helperText: 'Alert when you can afford the Lumi/hr boost' },
          { name: 'missionBoost', checked: true, helperText: 'Alert when you can afford the extra missions boost' },
          {
            name: 'affordableBoosts',
            checked: false,
            helperText: 'Alert when you can afford a Menagerie boost level'
          },
          {
            name: 'pinkJelly',
            type: 'input',
            checked: true,
            helperText: 'Alert when you can afford a Pink jelly upgrade with your coins',
            props: { label: 'Max coin spend', value: 25, minValue: 1, maxValue: 100, endAdornment: '%', helperText: '' }
          },
          {
            name: 'blueJelly',
            type: 'input',
            checked: true,
            helperText: 'Alert when you have at least this many ladles to give the Blue jelly',
            props: { label: 'Min ladles', value: 1, minValue: 1, helperText: '' }
          },
          {
            name: 'redJelly',
            type: 'input',
            checked: true,
            helperText: 'Alert when the Red jelly reading multi reaches this value',
            props: { label: 'Reading multi', value: 1, minValue: 1, endAdornment: 'x', helperText: '' }
          },
          {
            name: 'silverJelly',
            type: 'array',
            checked: true,
            helperText: 'Alert when you can afford a Silver jelly upgrade with Obol Fragments',
            props: { value: { 'Obol MISC multi': true, 'Fragments per auto trash': true } }
          },
          { name: 'yellowJelly', checked: true, helperText: 'Alert when a Yellow jelly construction purchase is ready' },
          {
            name: 'unusedDoublers',
            type: 'array',
            checked: true,
            helperText: 'Alert when you have doublers, Black Stars, Organic Labels or Omnijade left to place',
            props: {
              value: {
                blackStars: true,
                organicLabels: true,
                minehead: true,
                sushi: true,
                jellyOperator: true,
                omnijade: true
              }
            }
          }
        ]
      },
      clamWork: {
        checked: true,
        options: [{
          name: 'promotionAffordable',
          checked: true,
          helperText: 'Pearls are spent even when the promotion fails, and a successful one resets your pearls and every clam upgrade'
        }]
      },
      theButton: {
        checked: true,
        options: [
          { name: 'instaSkipAvailable', checked: true },
          { name: 'taskReady', checked: true }
        ]
      }
    }
  },
  characters: {
    cards: { checked: true, options: [{ name: 'cardSet', checked: true }, { name: 'passiveCards', checked: true }] },
    // Each rule is { characters: [names], foods: [item raw names] }; no rules means no alerts.
    food: { checked: true, options: [{ name: 'foodRules', type: 'rules', checked: true, props: { value: [] } }] },
    anvil: {
      checked: true,
      options: [
        {
          name: 'unspentPoints',
          type: 'input',
          props: { label: 'Points Threshold', value: 1, minValue: 1, helperText: '' },
          checked: true
        },
        { name: 'missingHammers', checked: true },
        {
          name: 'anvilOverdue',
          type: 'input',
          props: { label: 'Minutes', value: 30, minValue: 1, helperText: 'alert X minutes before' },
          checked: true
        }
      ]
    },
    worship: {
      checked: true,
      options: [{ name: 'unendingEnergy', checked: true }, { name: 'ruckSack', checked: true }, {
        name: 'chargeOverdue',
        checked: true
      }]
    },
    traps: {
      checked: true,
      options: [{ name: 'missingTraps', checked: true }, { name: 'trapsOverdue', checked: true }]
    },
    quests: {
      checked: true,
      options: [{
        name: 'picnicDaily',
        checked: true,
        helperText: 'Alert when a character hasn\'t completed any of the Picnic Stowaway daily quests today'
      }]
    },
    alchemy: { checked: true, options: [{ name: 'missingBubbles', checked: true }, { name: 'noActivity', checked: true }] },
    obols: { checked: true, options: [{ name: 'missingObols', checked: true }] },
    postOffice: {
      checked: true,
      options: [{
        name: 'unspentPoints',
        checked: true,
        type: 'input',
        props: { label: 'Number of boxes', value: 1 }
      }]
    },
    starSigns: { checked: true, options: [{ name: 'missingStarSigns', checked: true }] },
    crystalCountdown: {
      checked: true, options: [
        { name: 'showMaxed', checked: true },
        { name: 'showNonMaxed', checked: true },
        {
          category: 'skills',
          name: 'skills',
          type: 'array',
          props: { value: getCrystalCountdownSkills(), type: 'img' },
          checked: true
        }
      ]
    },
    tools: { checked: true, options: [] },
    divinityStyle: { checked: true, options: [] },
    divinityLink: { checked: true, options: [] },
    rightHand: { checked: true, options: [] },
    talents: {
      checked: true,
      options: [{
        name: 'talents',
        type: 'array',
        category: 'cooldowns',
        checked: true,
        props: {
          value: {
            printerGoBrrr: true,
            refineryThrottle: true,
            craniumCooking: true,
            'itsYourBirthday!': true,
            voidTrialRerun: true,
            arenaSpirit: true,
            tasteTest: true
          }
        }
      }, {
        category: 'Misc',
        name: 'alwaysShowTalents',
        checked: false
      }, {
        name: 'superTalentLeftToSpend',
        checked: true
      }, {
        name: 'unmaxedTalents',
        checked: true,
        type: 'input',
        props: { label: 'Points threshold', value: 1, minValue: 1 },
        helperText: 'Alert when a talent tab has at least this many points you can spend on talents below max level'
      }, {
        name: 'libraryUpgradableTalents',
        checked: false,
        helperText: 'Alert when a maxed class talent could still be raised by a Talent Book Library book'
      }, {
        name: 'ignoredTalents',
        type: 'array',
        checked: true,
        props: { ...getClassTalentPicker(), type: 'search' }
      }]
    },
    equipment: {
      checked: true,
      options: [{ name: 'availableUpgradesSlots', checked: true }, {
        name: 'emptyGearSlots',
        type: 'array',
        category: 'emptyGearSlots',
        checked: true,
        helperText: 'Alert when a gear slot is empty. Only the first equipment page is checked - tools, food and the second page are ignored',
        props: { value: { weapon: true, armor: true, amulet: false, rings: false } }
      }]
    },
    bags: {
      checked: true,
      options: [{
        name: 'unmaxedBags',
        checked: true,
        helperText: 'Alert when a carry capacity bag isn\'t at its max tier'
      }]
    },
    classSpecific: {
      checked: true,
      options: [
        {
          name: 'wrongItems',
          checked: true,
          helperText: 'Alert when using class-specific form items while outside form'
        },
        {
          name: 'betterWeapon',
          checked: true,
          helperText: 'Alert when there\'s a better form class-specific weapon in your inventory'
        },
        {
          name: 'betterRing',
          type: 'array',
          category: 'betterRing',
          checked: true,
          helperText: 'Alert when there\'s a better form class-specific ring (same type) in your inventory. Only the checked stats count towards "better" - Wind Walker rings roll a single stat and are always compared on it',
          props: { value: { arcanistAccuracy: true, extraTachyons: true } }
        }
      ]
    }
  },
  timers: {
    General: {
      daily: { checked: true, options: [] },
      weekly: { checked: true, options: [] },
      serverWeekly: { checked: true, options: [] },
      companions: { checked: true, options: [] },
      crystalIsland: { checked: false, options: [] },
      syphonCharge: { checked: true, options: [] },
      closestFullWorship: { checked: true, options: [] },
      dungeonHappyHour: { checked: true, options: [] },
      randomEvents: { checked: true, options: [] },
      sailingTrades: { checked: true, options: [] }
    },
    Etc: {
      library: { checked: true, options: [] },
      minibosses: {
        checked: true,
        options: [{
          name: 'bosses',
          type: 'array',
          props: {
            value: {
              drDefecaus: true,
              babaYaga: true,
              dilapidatedSlush: true,
              mutatedMush: true,
              domeoMagmus: true,
              dementedSpiritlord: true
            }
          },
          checked: true,
          helperText: 'Only the selected bosses are shown'
        }]
      },
      bonusTimeLeft: { checked: true, options: [] },
      meritocracyTimeLeft: { checked: true, options: [] }
    },
    Clickers: {
      featherRestart: { checked: true, options: [], category: 'Orion' },
      megaFeatherRestart: { checked: true, options: [] },
      fisherooReset: { checked: true, options: [{ name: 'respecCost', checked: true }], category: 'Poppy' },
      greatestCatch: { checked: true, options: [{ name: 'respecCost', checked: true }] },
      megaFleshRestart: { checked: true, options: [{ name: 'emulsifiedRizz', checked: false }], category: 'Bubba' },
      smokerMax: { checked: true, options: [] },
      dicePriceReset: { checked: false, options: [] },
    },
    'World 3': {
      printer: { checked: true, options: [] },
      closestTrap: { checked: true, options: [] },
      closestFlag: { checked: true, options: [] },
      closestBuilding: { checked: true, options: [] },
      closestSalt: {
        checked: true,
        options: [{
          name: 'salts',
          type: 'array',
          props: { value: getRawRefinerySalts(), type: 'img' },
          checked: true,
          helperText: 'Only the selected salts are considered when picking the closest one'
        }]
      },
      equinox: { checked: true, options: [] }
    },
    'World 5': {
      bravery: { checked: true, options: [] },
      justice: { checked: true, options: [] },
      wisdom: { checked: true, options: [] },
      villagers: {
        checked: true,
        options: [{
          name: 'villagers',
          type: 'array',
          props: { value: { explore: true, engineer: true, bonuses: true, measure: true, studies: true } },
          checked: true
        }]
      },
      coinFill: { checked: true, options: [] },
      marbleFill: { checked: true, options: [] }
    },
    'World 6': {
      cropsReady: { checked: true, options: [] }
    },
    'World 7': {
      researchLevelUp: { checked: true, options: [] },
      sushiFuelFull: { checked: true, options: [] },
      observationInsight: { checked: true, options: [] },
      royalNodeCap: { checked: true, options: [] },
      overstim: { checked: true, options: [] },
      yellowJelly: { checked: true, options: [] }
    }
  }
}
