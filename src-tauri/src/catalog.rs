pub const PRODUCTS: [(&str, &str); 12] = [
    ("core", "starlight core"),
    ("anticheat", "starlight anticheat"),
    ("anticheatplus", "starlight anticheatplus"),
    ("duels", "starlight duels"),
    ("duels-bedwars", "starlight duels bedwars"),
    ("duels-lobbyitems", "starlight duels lobby items"),
    ("duels-playercustomkits", "starlight duels player custom kits"),
    ("duels-sumo", "starlight duels sumo"),
    ("edit", "starlight edit"),
    ("holograms", "holograms"),
    ("worlds", "worlds"),
    ("storeplus", "starlight storeplus"),
];
pub fn server_name(slug: &str) -> Result<&'static str, String> {
    PRODUCTS
        .iter()
        .find(|(id, _)| *id == slug)
        .map(|(_, name)| *name)
        .ok_or_else(|| "Neznámý slug.".to_string())
}
