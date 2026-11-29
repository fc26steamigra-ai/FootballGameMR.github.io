/* MR FOOTBALL 27 — editable game configuration. */
window.MR_GAME_CONFIG = {
  "version": 1,
  "theme": {
    "background": "#080e18",
    "panel": "#111d2c",
    "card": "#142538",
    "sidebar": "#0b1320",
    "text": "#f3f7fc",
    "muted": "#8497ad",
    "accent": "#64c9f2",
    "secondary": "#f0ce85",
    "wallpaper": "",
    "wallpaperMode": "cover",
    "snow": true,
    "snowChar": "❄",
    "snowDensity": 24
  },
  "packs": [
    {
      "id": "elite",
      "name": "ЭЛИТНЫЙ НАБОР",
      "subtitle": "РЕДКИЙ НАБОР",
      "description": "Игрок высокого рейтинга.",
      "cost": 60,
      "currency": "gems",
      "min": 70,
      "max": 93,
      "source": "base",
      "icon": "✦",
      "style": "ice",
      "enabled": true
    },
    {
      "id": "gold",
      "name": "ЗОЛОТОЙ НАБОР",
      "subtitle": "СТАНДАРТНЫЙ",
      "description": "Игрок 55–85 рейтинга.",
      "cost": 35,
      "currency": "gems",
      "min": 55,
      "max": 85,
      "source": "base",
      "icon": "★",
      "style": "gold",
      "enabled": true
    },
    {
      "id": "starter",
      "name": "СТАРТОВЫЙ НАБОР",
      "subtitle": "ДЛЯ НОВИЧКОВ",
      "description": "Игрок 40–72 рейтинга.",
      "cost": 15,
      "currency": "gems",
      "min": 40,
      "max": 72,
      "source": "base",
      "icon": "✦",
      "style": "silver",
      "enabled": true
    }
  ],
  "currencies": {
    "eventTokensName": "жетонов события",
    "eventTokensIcon": "✧",
    "newYearTokensName": "жетонов New Year",
    "newYearTokensIcon": "🎟"
  },
  "tournamentDailyLimit": 2,
  "marketPlayers": [],
  "tournaments": [
    {
      "id": "daily_a",
      "name": "АЗИАТСКОЕ ТУРНЕ",
      "tag": "ASIA TOUR",
      "teams": [
        "Seoul Tigers",
        "Tokyo United",
        "Bangkok City",
        "Shanghai Stars",
        "Jakarta FC",
        "Osaka Blue"
      ],
      "easy": {
        "kind": "gems",
        "amount": 2,
        "label": "2 самоцвета"
      },
      "hard": {
        "kind": "coins",
        "amount": 15000,
        "label": "15 000 монет"
      },
      "enabled": true
    },
    {
      "id": "daily_b",
      "name": "ЗИМНЕЕ ТУРНЕ",
      "tag": "WINTER TOUR",
      "teams": [
        "Nordic Wolves",
        "Alpine FC",
        "Frostberg",
        "Helsinki North",
        "Riga Athletic",
        "Prague Ice"
      ],
      "easy": {
        "kind": "coins",
        "amount": 5000,
        "label": "5 000 монет"
      },
      "hard": {
        "kind": "coins",
        "amount": 15000,
        "label": "15 000 монет"
      },
      "enabled": true
    }
    ,{
      "id": "youth_cup",
      "name": "КУБОК МОЛОДЫХ",
      "tag": "YOUNG TALENTS",
      "teams": ["Lisbon Academy", "Porto Juniors", "Braga Future", "Valencia B", "Lyon Next", "Ajax Youth"],
      "easy": {"kind":"gems","amount":3,"label":"3 самоцвета"},
      "hard": {"kind":"coins","amount":20000,"label":"20 000 монет"},
      "enabled": true
    },
    {
      "id": "north_star_cup",
      "name": "КУБОК СЕВЕРНЫХ ЗВЁЗД",
      "tag": "NORTH STAR CUP",
      "teams": ["Oslo Aurora", "Stockholm IF", "Tallinn Wolves", "Copenhagen 09", "Vilnius Stars", "Reykjavik FC"],
      "easy": {"kind":"gems","amount":2,"label":"2 самоцвета"},
      "hard": {"kind":"coins","amount":18000,"label":"18 000 монет"},
      "enabled": true
    }
  ],
  "weeklyTasks": [
    {
      "id": "wk_matches",
      "title": "Сыграй 3 матча",
      "desc": "Заверши три матча",
      "stat": "matches",
      "goal": 3,
      "rewardType": "coins",
      "reward": 25000,
      "enabled": true
    },
    {
      "id": "wk_goals",
      "title": "Забей 5 голов",
      "desc": "Забей пять голов",
      "stat": "goals",
      "goal": 5,
      "rewardType": "gems",
      "reward": 150,
      "enabled": true
    },
    {
      "id": "wk_packs",
      "title": "Открой 2 набора",
      "desc": "Открой два набора в магазине",
      "stat": "packs",
      "goal": 2,
      "rewardType": "eventTokens",
      "reward": 100,
      "enabled": true
    },
    {
      "id": "wk_wins",
      "title": "Выиграй 5 матчей",
      "desc": "Одержи пять побед",
      "stat": "wins",
      "goal": 5,
      "rewardType": "coins",
      "reward": 50000,
      "enabled": true
    },
    {
      "id": "wk_buys",
      "title": "Подпиши игрока",
      "desc": "Купи футболиста на рынке",
      "stat": "buys",
      "goal": 1,
      "rewardType": "gems",
      "reward": 200,
      "enabled": true
    },
    {
      "id": "wk_points",
      "title": "Набери 500 очков события",
      "desc": "Заработай очки события",
      "stat": "eventPoints",
      "goal": 500,
      "rewardType": "eventTokens",
      "reward": 150,
      "enabled": true
    }
  ],
  "events": [],
  "dailyTasks": [
    {
      "id": "day_matches",
      "title": "Сыграй 1 матч",
      "desc": "Заверши любой матч",
      "stat": "matches",
      "goal": 1,
      "rewardType": "winterGems",
      "reward": 5,
      "enabled": true
    },
    {
      "id": "day_goals",
      "title": "Забей 2 гола",
      "desc": "Забей два мяча за матчи",
      "stat": "goals",
      "goal": 2,
      "rewardType": "winterGems",
      "reward": 8,
      "enabled": true
    },
    {
      "id": "day_wins",
      "title": "Одержи победу",
      "desc": "Выиграй один матч",
      "stat": "wins",
      "goal": 1,
      "rewardType": "winterGems",
      "reward": 10,
      "enabled": true
    }
  ]
};
