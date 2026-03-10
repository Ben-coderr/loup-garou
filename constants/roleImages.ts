// ──────────────────────────────────────
// Loup Garou Leader — Centralized Role Image Registry
// v3.0: All role images must be imported here.
// Components must NEVER inline-require images directly.
// ──────────────────────────────────────

// Default fallback icons when no image exists for a slug
const FALLBACK_WOLF = require('../assets/roles/Simple_Loup-Garou.png');
const FALLBACK_VILLAGE = require('../assets/roles/Simple_Villageois.png');

// ─── All role images (44 + Loup Noir) ───
const ROLE_IMAGE_MAP: Record<string, any> = {
    // ─── Werewolves ───
    werewolf: require('../assets/roles/Simple_Loup-Garou.png'),
    simple_loup_garou: require('../assets/roles/Simple_Loup-Garou.png'),
    loup_noir: require('../assets/roles/Loup_Noir.png'),
    loup_blanc: require('../assets/roles/Loup_Blanc.png'),
    grand_mechant_loup: require('../assets/roles/Grand-M_chant-Loup.png'),
    infect_pere_des_loups: require('../assets/roles/Infect_P_re_des_Loups.png'),
    loup_garou_blanc: require('../assets/roles/Loup-Garou_Blanc.png'),
    loup_garou_voyant: require('../assets/roles/Loup-Garou_Voyant.png'),

    // Existing mapped role IDs → images
    white_werewolf: require('../assets/roles/Loup_Blanc.png'),
    wolf_cub: require('../assets/roles/Simple_Loup-Garou.png'),
    alpha_werewolf: require('../assets/roles/Simple_Loup-Garou.png'),
    mystic_wolf: require('../assets/roles/Loup-Garou_Voyant.png'),

    // ─── Villager power roles ───
    seer: require('../assets/roles/Voyante.png'),
    voyante: require('../assets/roles/Voyante.png'),
    witch: require('../assets/roles/Sorci_re.png'),
    sorciere: require('../assets/roles/Sorci_re.png'),
    cupid: require('../assets/roles/Cupidon.png'),
    cupidon: require('../assets/roles/Cupidon.png'),
    hunter: require('../assets/roles/Chasseur.png'),
    chasseur: require('../assets/roles/Chasseur.png'),
    bodyguard: require('../assets/roles/Salvateur.png'),
    salvateur: require('../assets/roles/Salvateur.png'),
    little_girl: require('../assets/roles/Petite_Fille.png'),
    petite_fille: require('../assets/roles/Petite_Fille.png'),
    elder: require('../assets/roles/Ancien.png'),
    ancien: require('../assets/roles/Ancien.png'),
    thief: require('../assets/roles/Voleur.png'),
    voleur: require('../assets/roles/Voleur.png'),
    village_idiot: require('../assets/roles/Idiot_du_Village.png'),
    idiot_du_village: require('../assets/roles/Idiot_du_Village.png'),
    scapegoat: require('../assets/roles/Bouc__missaire.png'),
    bouc_emissaire: require('../assets/roles/Bouc__missaire.png'),
    fox: require('../assets/roles/Simple_Villageois.png'), // no dedicated image
    bear_tamer: require('../assets/roles/Montreur_d_Ours.png'),
    montreur_dours: require('../assets/roles/Montreur_d_Ours.png'),
    stuttering_judge: require('../assets/roles/Juge_B_gue.png'),
    juge_begue: require('../assets/roles/Juge_B_gue.png'),
    knight: require('../assets/roles/Chevalier___l__p_e_Rouill_e.png'),
    chevalier: require('../assets/roles/Chevalier___l__p_e_Rouill_e.png'),
    two_sisters: require('../assets/roles/Deux_S_urs.png'),
    deux_soeurs: require('../assets/roles/Deux_S_urs.png'),
    three_brothers: require('../assets/roles/Trois_Fr_res.png'),
    trois_freres: require('../assets/roles/Trois_Fr_res.png'),
    wild_child: require('../assets/roles/Enfant_Sauvage.png'),
    enfant_sauvage: require('../assets/roles/Enfant_Sauvage.png'),
    wolfhound: require('../assets/roles/Chien-Loup.png'),
    chien_loup: require('../assets/roles/Chien-Loup.png'),
    devoted_servant: require('../assets/roles/Simple_Villageois.png'), // no dedicated image
    gypsy: require('../assets/roles/Gitane.png'),
    gitane: require('../assets/roles/Gitane.png'),

    // ─── New v3.0 roles ───
    corbeau: require('../assets/roles/Corbeau.png'),
    joueur_de_flute: require('../assets/roles/Joueur_de_Fl_te.png'),

    // ─── Solo roles ───
    pied_piper: require('../assets/roles/Joueur_de_Fl_te.png'),
    angel: require('../assets/roles/Ange.png'),
    ange: require('../assets/roles/Ange.png'),

    // ─── Basic villager ───
    villager: require('../assets/roles/Simple_Villageois.png'),
    simple_villageois: require('../assets/roles/Simple_Villageois.png'),
    cupids_lover: require('../assets/roles/Simple_Villageois.png'),

    // ─── Bonus / extra images available ───
    abominable_sectaire: require('../assets/roles/Abominable_Sectaire.png'),
    ankou: require('../assets/roles/Ankou.png'),
    capitaine: require('../assets/roles/Capitaine.png'),
    comedien: require('../assets/roles/Com_dien.png'),
    lapin_blanc: require('../assets/roles/Lapin_Blanc.png'),
    marionnettiste: require('../assets/roles/Marionnettiste.png'),
    necromancien: require('../assets/roles/N_cromancien.png'),
    noctambule: require('../assets/roles/Noctambule.png'),
    pyromane: require('../assets/roles/Pyromane.png'),
};

// ──────────────────────────────────────
// Public API
// ──────────────────────────────────────

/**
 * Get the image source for a given role slug.
 * Falls back to a generic wolf/village icon — never crashes.
 *
 * @param slug  - Role ID string (e.g. 'werewolf', 'seer', 'loup_noir')
 * @param fallbackVariant - 'wolf' | 'village' — which fallback to use when slug not found
 */
export function getRoleImage(
    slug: string | undefined,
    fallbackVariant: 'wolf' | 'village' = 'village'
): any {
    if (!slug) return fallbackVariant === 'wolf' ? FALLBACK_WOLF : FALLBACK_VILLAGE;
    const img = ROLE_IMAGE_MAP[slug];
    if (!img) return fallbackVariant === 'wolf' ? FALLBACK_WOLF : FALLBACK_VILLAGE;
    return img;
}

/**
 * Direct access to the full map (e.g. for iterating in catalogues).
 */
export const ROLE_IMAGES = ROLE_IMAGE_MAP;
