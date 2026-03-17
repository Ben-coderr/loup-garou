// ──────────────────────────────────────
// Loup Garou Leader — Centralized Role Image Registry
// v3.0: All role images must be imported here.
// Components must NEVER inline-require images directly.
// ──────────────────────────────────────

// Default fallback icons when no image exists for a slug
const FALLBACK_WOLF = require('../assets/roles/simple_loup_garou.png');
const FALLBACK_VILLAGE = require('../assets/roles/simple_villageois.png');

// ─── All role images (44 + Loup Noir) ───
const ROLE_IMAGE_MAP: Record<string, any> = {
    // ─── Werewolves ───
    werewolf: require('../assets/roles/simple_loup_garou.png'),
    simple_loup_garou: require('../assets/roles/simple_loup_garou.png'),
    loup_noir: require('../assets/roles/loup_noir.png'),
    loup_blanc: require('../assets/roles/loup_blanc.png'),
    grand_mechant_loup: require('../assets/roles/grand_mechant_loup.png'),
    infect_pere_des_loups: require('../assets/roles/infect_pere_des_loups.png'),
    loup_garou_blanc: require('../assets/roles/loup_garou_blanc.png'),
    loup_garou_voyant: require('../assets/roles/loup_garou_voyant.png'),
    // Addendum A new wolf roles (TODO: replace with dedicated images when available)
    loup_rouge: require('../assets/roles/simple_loup_garou.png'),  // TODO: role_loup_rouge.png
    loup_bleu:  require('../assets/roles/simple_loup_garou.png'),  // TODO: role_loup_bleu.png

    // Existing mapped role IDs → images
    white_werewolf: require('../assets/roles/loup_blanc.png'),
    wolf_cub: require('../assets/roles/simple_loup_garou.png'),
    alpha_werewolf: require('../assets/roles/simple_loup_garou.png'),
    mystic_wolf: require('../assets/roles/loup_garou_voyant.png'),

    // ─── Villager power roles ───
    seer: require('../assets/roles/voyante.png'),
    voyante: require('../assets/roles/voyante.png'),
    witch: require('../assets/roles/sorciere.png'),
    sorciere: require('../assets/roles/sorciere.png'),
    cupid: require('../assets/roles/cupidon.png'),
    cupidon: require('../assets/roles/cupidon.png'),
    hunter: require('../assets/roles/chasseur.png'),
    chasseur: require('../assets/roles/chasseur.png'),
    bodyguard: require('../assets/roles/salvateur.png'),
    salvateur: require('../assets/roles/salvateur.png'),
    little_girl: require('../assets/roles/petite_fille.png'),
    petite_fille: require('../assets/roles/petite_fille.png'),
    elder: require('../assets/roles/ancien.png'),
    ancien: require('../assets/roles/ancien.png'),
    thief: require('../assets/roles/voleur.png'),
    voleur: require('../assets/roles/voleur.png'),
    village_idiot: require('../assets/roles/idiot_du_village.png'),
    idiot_du_village: require('../assets/roles/idiot_du_village.png'),
    scapegoat: require('../assets/roles/bouc_emissaire.png'),
    bouc_emissaire: require('../assets/roles/bouc_emissaire.png'),
    fox: require('../assets/roles/fox.jpg'),
    bear_tamer: require('../assets/roles/montreur_dours.png'),
    montreur_dours: require('../assets/roles/montreur_dours.png'),
    stuttering_judge: require('../assets/roles/juge_begue.png'),
    juge_begue: require('../assets/roles/juge_begue.png'),
    knight: require('../assets/roles/chevalier_rouille.png'),
    chevalier: require('../assets/roles/chevalier_rouille.png'),
    two_sisters: require('../assets/roles/deux_soeurs.png'),
    deux_soeurs: require('../assets/roles/deux_soeurs.png'),
    three_brothers: require('../assets/roles/trois_freres.png'),
    trois_freres: require('../assets/roles/trois_freres.png'),
    wild_child: require('../assets/roles/enfant_sauvage.png'),
    enfant_sauvage: require('../assets/roles/enfant_sauvage.png'),
    wolfhound: require('../assets/roles/chien_loup.png'),
    chien_loup: require('../assets/roles/chien_loup.png'),
    devoted_servant: require('../assets/roles/simple_villageois.png'), // no dedicated image
    gypsy: require('../assets/roles/gitane.png'),
    gitane: require('../assets/roles/gitane.png'),

    // ─── New v3.0 roles ───
    corbeau: require('../assets/roles/corbeau.png'),
    joueur_de_flute: require('../assets/roles/joueur_de_flute.png'),
    // Addendum A: Commissaire (Villager faction, TODO: replace with role_commissaire.png)
    commissaire: require('../assets/roles/simple_villageois.png'),  // TODO: role_commissaire.png

    // ─── Solo roles ───
    pied_piper: require('../assets/roles/joueur_de_flute.png'),
    angel: require('../assets/roles/ange.png'),
    ange: require('../assets/roles/ange.png'),

    // ─── Basic villager ───
    villager: require('../assets/roles/simple_villageois.png'),
    simple_villageois: require('../assets/roles/simple_villageois.png'),
    cupids_lover: require('../assets/roles/simple_villageois.png'),

    // ─── Bonus / extra images available ───
    abominable_sectaire: require('../assets/roles/abominable_sectaire.png'),
    ankou: require('../assets/roles/ankou.png'),
    capitaine: require('../assets/roles/capitaine.png'),
    comedien: require('../assets/roles/comedien.png'),
    lapin_blanc: require('../assets/roles/lapin_blanc.png'),
    marionnettiste: require('../assets/roles/marionnettiste.png'),
    necromancien: require('../assets/roles/necromancien.png'),
    noctambule: require('../assets/roles/noctambule.png'),
    pyromane: require('../assets/roles/pyromane.png'),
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
