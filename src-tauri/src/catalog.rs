pub const PRODUCTS: [(&str, &str); 12] = [
    ("core", "core"),
    ("anticheat", "anticheat"),
    ("anticheatplus", "anticheatplus"),
    ("duels", "duels"),
    ("duels-bedwars", "duels-bedwars"),
    ("duels-lobbyitems", "duels-lobbyitems"),
    ("duels-playercustomkits", "duels-playercustomkits"),
    ("duels-sumo", "duels-sumo"),
    ("edit", "edit"),
    ("holograms", "holograms"),
    ("worlds", "worlds"),
    ("storeplus", "storeplus"),
];

pub fn server_name(slug: &str) -> Result<&'static str, String> {
    PRODUCTS
        .iter()
        .find(|(id, _)| *id == slug)
        .map(|(_, name)| *name)
        .ok_or_else(|| "Neznámý slug.".to_string())
}
