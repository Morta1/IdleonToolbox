export const navBarHeight = 56;
export const profileBannerHeight = 40;
export const simulatedCompanionsKey = 'simulatedCompanions';
export const petsViewKey = 'petsView';

// The task board pages tab by world. Spelled out rather than imported from utility/helpers'
// worldsArray: this file must stay free of the website-data graph that helpers pulls in.
const WORLD_TABS = ['World 1', 'World 2', 'World 3', 'World 4', 'World 5', 'World 6', 'World 7'];

export const PAGES = {
  GENERAL: {
    dashboard: { icon: 'data/GalleryBell' },
    characters: { icon: 'etc/Character' },
    guilds: { icon: 'etc/Guild' },
    leaderboards: { icon: 'etc/Crown' },
    wiki: { icon: 'data/TalentBook1' }
  },
  ACCOUNT: {
    'misc': {
      icon: 'data/CharSlot',
      categories: [
        { label: 'general', icon: 'data/ClassIcons1' },
        { label: 'storage', icon: 'data/InvStorage42', tabs: ['Items', 'Slots'] },
        { label: 'quests', icon: 'data/Quest62' },
        { label: 'dungeons', icon: 'data/DungeonA7', tabs: ['Passives', 'Rng Items', 'Traits'] },
        { label: 'friendsStats', icon: 'etc/Friends' },
        {
          label: 'constellations',
          icon: 'data/StarTitle1',
          tabs: ['Constellations', 'Star Signs'],
          nestedTabs: [
            { tab: 'Star Signs', nestedTab: 'chronus' },
            { tab: 'Star Signs', nestedTab: 'hydron' },
            { tab: 'Star Signs', nestedTab: 'seraph' }
          ]
        },
        { label: 'upgradeVault', icon: 'data/VaultBut' },
        { label: 'randomEvents', icon: 'etc/Mega_Grumblo' },
        { label: 'eventShop', icon: 'etc/Event_Currency' },
        { label: 'dailyGifts', icon: 'data/DG_Gift0' },
        // "Guilds" on the bar is another page. The name the nav draws: the URL and a stored pin go by label.
        { label: 'guild', display: 'My guild', icon: 'etc/Guild', tabs: ['Members', 'Bonuses'] },
        { label: 'tournament', icon: 'data/TournyRank2', tabs: ['Companions', 'Matches', 'Leaderboard', 'Season Rewards'] }
      ]
    },
    'prem-currency': {
      icon: 'data/PremiumGem',
      categories: [
        { label: 'gemShop', icon: 'data/PremiumGem' },
        { label: 'pets', icon: 'data/PremiumGem', style: { filter: 'hue-rotate(280deg)' }, tabs: ['Pets', 'Pet Mart'] },
        { label: 'bundles', icon: 'data/PremiumGem', style: { filter: 'hue-rotate(180deg)' }, tabs: ['Bundles', 'Pet Mart', 'Starter Pack'] }
      ]
    },
    'class-specific': {
      icon: 'data/ClassSwapB',
      categories: [
        { label: 'apocalypses', icon: 'data/UISkillIcon110' },
        { label: 'grimoire', icon: 'data/GrimoireUpg18', tabs: ['Upgrades', 'Upgrade Optimizer', 'Monsters'] },
        {
          label: 'compass',
          icon: 'data/UISkillIcon421',
          tabs: ['Upgrades', 'Upgrade Optimizer', 'Abominations', 'Medallions', 'Portals']
        },
        {
          label: 'tesseract',
          icon: 'data/StatusArc0',
          tabs: ['Upgrades', 'Upgrade Optimizer', 'Maps']
        },
        {
          // The skill is the Royal Armory; Royal Guardian is the class that unlocks it. Every other
          // entry here is named after its skill, so this one used to be the odd one out and players
          // hunting for "Compass" or "Grimoire" equivalents couldn't place it. The old
          // /royal-guardian route still resolves - pages/account/class-specific/royal-guardian.jsx
          // is a redirect stub.
          //
          // camelCase, not "royal armory": AccountDrawer.jsx's sub-category label conversion
          // (line ~81) only splits on capital letters, not spaces - every other multi-word
          // category label here (friendsStats, randomEvents, eventShop, upgradeVault) follows the
          // same convention so the drawer link and the /royal-armory route agree.
          label: 'royalArmory',
          icon: 'data/UISkillIcon226',
          tabs: ['Armory', 'Outposts', 'Resources', 'Upgrade Optimizer', 'Royal Statues', 'Orblet Market']
        },
        { label: 'speedrun', icon: 'data/UISkillIcon45' }
      ]
    },
    'task board': {
      icon: 'etc/TasksStar',
      categories: [
        // The game lists no World 7 achievement yet (achievements.json stops at slot 419): its tab comes back with them
        { label: 'achievements', icon: 'data/TaskAchBorder1', tabs: WORLD_TABS.slice(0, 6) },
        { label: 'tasks', icon: 'etc/TasksStar', tabs: WORLD_TABS },
        { label: 'merits', icon: 'etc/Merit_4', tabs: WORLD_TABS },
        { label: 'unlocks', icon: 'data/PetLockB0', tabs: ['Tab 1', 'Tab 2', 'Tab 3', 'Tab 4', 'Tab 5', 'Tab 6', 'Tab 7'] }
      ]
    },
    'clickers': {
      icon: 'etc/Bubba_0',
      categories: [
        { label: 'owl', icon: 'etc/Owl' },
        { label: 'kangaroo', icon: 'data/RooA', tabs: ['Upgrades', 'Tar Upgrades', 'Bonuses'] },
        { label: 'bubba', icon: 'etc/Bubba' }
      ]
    },
    'world 1': {
      icon: 'data/BadgeG2',
      categories: [
        { label: 'anvil', icon: 'data/ClassIcons43' },
        { label: 'forge', icon: 'data/ForgeD', tabs: ['Slots', 'Upgrades'] },
        { label: 'bribes', icon: 'data/BribeW' },
        { label: 'stamps', icon: 'data/StampA34' },
        { label: 'oreMunchers', icon: 'afk_targets/Ore_Muncher' },
        { label: 'resourceFund', icon: 'data/Pigbank', tabs: ['Mining', 'Class'] }
      ]
    },
    'world 2': {
      icon: 'data/BadgeD2',
      categories: [
        { label: 'bubbles', icon: 'data/aBrewOptionA0' },
        { label: 'Cauldrons', icon: 'data/aStirringStick0' },
        { label: 'vials', icon: 'data/aVials1' },
        { label: 'sigils', icon: 'data/LabBonus12' },
        { label: 'arcadeShop', icon: 'data/PachiBall1' },
        { label: 'islands', icon: 'data/Island1' },
        {
          label: 'killroy',
          icon: 'etc/Killroy_Skull',
          tabs: ['Schedule', 'Upgrades', 'Permanent Upgrades', 'Monsters']
        },
        { label: 'weeklyBosses', icon: 'etc/SWR_Containment', tabs: ['Weeks', 'Prizes', 'Battle solver'] },
        { label: 'voteBallot', icon: 'etc/VoteBallot', tabs: ['Bonus', 'Meritocracy'] }
      ]
    },
    'world 3': {
      icon: 'data/BadgeI2',
      categories: [
        { label: 'Printer', icon: 'data/ConTower0' },
        { label: 'refinery', icon: 'data/TaskSc6' },
        { label: 'atomCollider', icon: 'data/ConTower8' },
        { label: 'Equinox', icon: 'data/Quest78', tabs: ['Upgrades', 'Challenges'] },
        { label: 'buildings', icon: 'data/ConTower7' },
        { label: 'deathNote', icon: 'data/ConTower2' },
        { label: 'worship', icon: 'data/ClassIcons50', tabs: ['Charge', 'Totems'] },
        { label: 'prayers', icon: `data/PrayerSel` },
        { label: 'Traps', icon: 'data/TrapBoxSet1' },
        { label: 'saltLick', icon: 'data/ConTower3' },
        { label: 'construction', icon: 'data/ClassIcons49', tabs: ['Main', 'Cog makers', 'Cog stat calculator'] },
        { label: 'armorSmithy', icon: 'etc/Armor_Set_Smithy' },
        { label: 'hatRack', icon: 'data/HatHelpA' }
      ]
    },
    'world 4': {
      icon: 'data/Ladle',
      categories: [
        { label: 'cooking', icon: 'data/ClassIcons51', tabs: ['Meals', 'Kitchens', 'Ribbons', 'Mastery'] },
        {
          label: 'breeding', icon: 'data/ClassIcons52',
          tabs: ['Mobs', 'Territory', 'Upgrades', 'Arena'],
          nestedTabs: [
            { tab: 'Mobs', nestedTab: 'Shinies' },
            { tab: 'Mobs', nestedTab: 'Breedability' },
            { tab: 'Mobs', nestedTab: 'All' }
          ]
        },
        {
          label: 'laboratory',
          icon: 'data/ClassIcons53',
          tabs: ['Main frame', 'Console', 'Chips And Jewels Rotation']
        },
        { label: 'rift', icon: 'data/Mface75', tabs: ['Tasks', 'Bonuses', 'Skill Mastery', 'Construct Mastery'] },
        { label: 'tome', icon: 'etc/Tome_0', tabs: ['Overview', 'Rankings'] },
        { label: 'capeVine', icon: 'data/CapeHelpA' }
      ]
    },
    'world 5': {
      icon: 'data/GemP24',
      categories: [
        {
          label: 'sailing',
          icon: 'data/ClassIcons54',
          tabs: [
            { tab: 'Artifacts', icon: 'data/Arti29' },
            { tab: 'Trades', icon: 'etc/Blob_Trade' },
            { tab: 'Boats and Captains', icon: 'etc/Boat_Frame_5' },
            { tab: 'Loot Pile', icon: 'data/SailT0' },
            { tab: 'Chests', icon: 'data/SailChest5' },
            { tab: 'Optimizer', icon: 'etc/Boat_Frame_7' }]
        },
        { label: 'divinity', icon: 'data/ClassIcons55', tabs: ['Gods', 'Coral Kid Upgrades', 'Styles'] },
        {
          label: 'gaming',
          icon: 'data/ClassIcons56',
          tabs: ['Imports', 'Superbits', 'Mutations', 'Log book', 'Palette']
        },
        {
          label: 'hole',
          icon: 'data/Quest90',
          tabs: [
            { tab: 'Explore', icon: 'etc/Villager_0' },
            { tab: 'Engineer', icon: 'etc/Villager_1' },
            { tab: 'Bonuses', icon: 'etc/Villager_2' },
            { tab: 'Measure', icon: 'etc/Villager_3' },
            { tab: 'Study', icon: 'etc/Villager_4' }
          ],
          nestedTabs: [
            { tab: 'Explore', icon: 'etc/Cavern_0', nestedTab: 'The well' },
            { tab: 'Explore', icon: 'etc/Cavern_1', nestedTab: 'Motherlode' },
            { tab: 'Explore', icon: 'etc/Cavern_2', nestedTab: 'The den' },
            { tab: 'Explore', icon: 'etc/Cavern_3', nestedTab: 'Bravery' },
            { tab: 'Explore', icon: 'etc/Cavern_4', nestedTab: 'The bell' },
            { tab: 'Explore', icon: 'etc/Cavern_5', nestedTab: 'The harp' },
            { tab: 'Explore', icon: 'etc/Cavern_6', nestedTab: 'The Lamp' },
            { tab: 'Explore', icon: 'etc/Cavern_7', nestedTab: 'The hive' },
            { tab: 'Explore', icon: 'etc/Cavern_8', nestedTab: 'Grotto' },
            { tab: 'Explore', icon: 'etc/Cavern_9', nestedTab: 'Justice' },
            { tab: 'Explore', icon: 'etc/Cavern_10', nestedTab: 'The Jars', nestedTabs: ['Jars', 'Collectibles'] },
            { tab: 'Explore', icon: 'etc/Cavern_11', nestedTab: 'Evertree' },
            { tab: 'Explore', icon: 'etc/Cavern_12', nestedTab: 'Wisdom' },
            { tab: 'Explore', icon: 'etc/Cavern_13', nestedTab: 'Gambit' },
            { tab: 'Explore', icon: 'etc/Cavern_14', nestedTab: 'The Temple' },
            { tab: 'Explore', icon: 'etc/Cavern_15', nestedTab: 'The Fountain' },
            { tab: 'Explore', icon: 'etc/Cavern_16', nestedTab: 'The Bottomless Trench' },
            { tab: 'Explore', icon: 'etc/Cavern_17', nestedTab: 'Crystal Glunko Cove' }
          ]
        },
        { label: 'slab', icon: 'etc/Slab' }
      ]
    },
    'world 6': {
      icon: 'etc/sneaking-temp',
      categories: [
        {
          label: 'farming',
          icon: 'data/ClassIcons57',
          tabs: ['Plot', 'Market', 'Exotic Market', 'Exotic Rotation', 'Rank database', 'Rank Optimizer', 'Crop', 'Stickers']
        },
        {
          label: 'sneaking',
          icon: 'data/ClassIcons58',
          tabs: ['Inventory', 'Jade Emporium', 'Upgrades', 'Charms', 'Mastery', 'Gemstones', 'Hats', 'Detection']
        },
        { label: 'summoning', icon: 'data/ClassIcons59', tabs: ['Upgrades', 'Winner Bonuses', 'Battles', 'Stones'] },
        { label: 'beanstalk', icon: 'etc/beanstalk1' },
        { label: 'emperor', icon: 'data/Boss6' }
      ]
    },
    'world 7': {
      icon: 'etc/Spelunking',
      categories: [
        {
          label: 'spelunking', icon: 'etc/Spelunking',
          tabs: [
            { tab: 'Upgrades' },
            { tab: 'Lore' },
            { tab: 'Elixirs' },
            { tab: 'Characters' },
            { tab: 'Upgrade Optimizer' }
          ],
          nestedTabs: [
            { tab: 'Lore', nestedTab: 'Chapters' },
            { tab: 'Lore', nestedTab: 'Bosses' }
          ]
        },
        { label: 'research', icon: 'data/ClassIcons61', tabs: ['Grid', 'Observations', 'Posty Notes', 'Optimizer'] },
        { label: 'Gallery', icon: 'data/GalleryPodiumA3', tabs: ['Trophies', 'Nametags'] },
        { label: 'LegendTalents', icon: 'etc/Whallamus', tabs: [] },
        { label: 'coralReef', icon: 'data/ReefA1', tabs: ['Reef Upgrades', 'Dancing Coral'] },
        { label: 'zenithMarket', icon: 'etc/Cluster', tabs: [] },
        { label: 'clamWork', icon: 'data/ClamPearl0', tabs: ['Upgrades', 'Upgrade Optimizer', 'Scurge', 'Scurge Optimizer', 'Compensations'] },
        { label: 'adviceFish', icon: 'data/W7_fish', tabs: [] },
        { label: 'minehead', icon: 'data/MineHead0', tabs: ['Upgrades', 'Opponents'] },
        { label: 'glimbo', icon: 'afk_targets/Glimbo', tabs: [] },
        { label: 'sushiStation', icon: 'data/Sushi6', tabs: ['Sushi', 'Upgrades', 'Bonuses', 'Sushi Bonuses'] },
        { label: 'jellyOperator', icon: 'data/JellyUnit0', tabs: ['Layout', 'Obstructions', 'Upgrades', 'Upgrade Optimizer', 'Cells'] },
        { label: 'menagerie', icon: 'data/LumiJel', tabs: ['Missions', 'Unlocks', 'Boosts', 'Jellies'] },
        { label: 'theButton', icon: 'etc/ButtonG', tabs: [] }

      ]
    }

  },
  TOOLS: {
    'cardSearch': {
      icon: 'data/2CardsA0'
    },
    'builds': {
      icon: 'data/SmithingHammerChisel_x1'
    },
    'itemPlanner': {
      icon: 'data/EquipmentWeapons1'
    },
    'itemBrowser': {
      icon: 'data/EquipmentWeapons2'
    },
    'materialTracker': {
      icon: 'data/Refinery1'
    },
    'activeStuffCalculator': {
      icon: 'data/Grasslands1'
    },
    'samplingCompanion': {
      icon: 'data/EquipmentHats69'
    },
    'formulas': {
      icon: 'data/EquipmentStatues29'
    },
    'godPlanner': {
      icon: 'data/DivGod1'
    },
    'guaranteedDropCalculator': {
      icon: 'data/TreeInterior1b'
    },
    'boneJoeCalculator': {
      icon: 'data/BoneJoePickle'
    },
    'wardrobe': {
      icon: 'data/EquipmentHats1'
    }
  }
}