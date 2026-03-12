const fs = require('fs');

const eng = {
    tabs: { play: "Play", history: "History", rules: "Rules", settings: "Settings" },
    history: {
        ww_win: "Werewolves won",
        village_win: "Village won",
        turns: "turns",
        duration: "Duration",
        survivors: "Survivors",
        mayor: "Mayor",
        archives: "ARCHIVES",
        title: "History",
        games_played_zero: "0 games played",
        games_played_one: "1 game played",
        games_played_other: "{count} games played",
        empty_title: "No games",
        empty_desc: "Finish a game and it will appear here for your records."
    },
    rules: {
        faction_village: "Village",
        faction_wolves: "Wolves",
        faction_solo: "Solo",
        faction_all: "All",
        wake_order: "Wakes #{order}",
        encyclopedia: "ENCYCLOPEDIA",
        title: "Rules",
        roles_available: "{count} roles available",
        search_placeholder: "Search for a role...",
        empty_title: "No role found",
        empty_desc: "Try modifying your search or filters."
    }
};

const fr = {
    tabs: { play: "Jouer", history: "Historique", rules: "Règles", settings: "Paramètres" },
    history: {
        ww_win: "Les Loups-Garous ont gagné",
        village_win: "Le Village a gagné",
        turns: "tours",
        duration: "Durée",
        survivors: "Survivants",
        mayor: "Maire",
        archives: "ARCHIVES",
        title: "Historique",
        games_played_zero: "0 partie jouée",
        games_played_one: "1 partie jouée",
        games_played_other: "{count} parties jouées",
        empty_title: "Aucune partie",
        empty_desc: "Terminez une partie et elle apparaîtra ici pour vos archives."
    },
    rules: {
        faction_village: "Village",
        faction_wolves: "Loups",
        faction_solo: "Solo",
        faction_all: "Tous",
        wake_order: "Réveil #{order}",
        encyclopedia: "ENCYCLOPEDIA",
        title: "Règles",
        roles_available: "{count} rôles disponibles",
        search_placeholder: "Rechercher un rôle...",
        empty_title: "Aucun rôle trouvé",
        empty_desc: "Essayez de modifier votre recherche ou vos filtres."
    }
};

const ar = {
    tabs: { play: "العب", history: "التاريخ", rules: "القواعد", settings: "الإعدادات" },
    history: {
        ww_win: "فاز المستذئبون",
        village_win: "فازت القرية",
        turns: "جولات",
        duration: "المدة",
        survivors: "الناجون",
        mayor: "العمدة",
        archives: "الأرشيف",
        title: "التاريخ",
        games_played_zero: "0 لعبة لعبت",
        games_played_one: "لعبة واحدة لعبت",
        games_played_other: "{count} ألعاب لعبت",
        empty_title: "لا توجد ألعاب",
        empty_desc: "أنهِ لعبة وستظهر هنا في سجلاتك."
    },
    rules: {
        faction_village: "القرية",
        faction_wolves: "الذئاب",
        faction_solo: "فردي",
        faction_all: "الكل",
        wake_order: "يستيقظ #{order}",
        encyclopedia: "الموسوعة",
        title: "القواعد",
        roles_available: "{count} أدوار متاحة",
        search_placeholder: "ابحث عن دور...",
        empty_title: "لم يتم العثور على دور",
        empty_desc: "حاول تعديل بحثك أو عوامل التصفية."
    }
};

const ex_eng = {
    join_multiplayer: "Join Game",
    join_multiplayer_desc: "Local multiplayer via WiFi/Hotspot",
    features_title: "Features"
};
const ex_fr = {
    join_multiplayer: "Rejoindre une partie",
    join_multiplayer_desc: "Multijoueur local via WiFi/Hotspot",
    features_title: "Fonctionnalités"
};
const ex_ar = {
    join_multiplayer: "الانضمام للعبة",
    join_multiplayer_desc: "لعب جماعي محلي عبر WiFi/نقطة اتصال",
    features_title: "الميزات"
};

['en', 'fr', 'ar'].forEach(lang => {
    const file = `i18n/${lang}.json`;
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    
    // assign new blocks
    const dict = eval(lang);
    data.tabs = dict.tabs;
    data.history = dict.history;
    data.rules = dict.rules;
    
    // append to home
    const ex_dict = eval(`ex_${lang}`);
    data.home = { ...data.home, ...ex_dict };
    
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
});
