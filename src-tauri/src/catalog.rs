use crate::model::Product;

pub struct Entry {
    pub slug: &'static str,
    pub name: &'static str,
    pub version: &'static str,
    pub description: &'static str,
}

const ENTRIES: &[Entry] = &[
    Entry {
        slug: "core",
        name: "Core",
        version: "3.4.1",
        description: "Jádro sítě, příkazy a sdílené API.",
    },
    Entry {
        slug: "anticheat",
        name: "AntiCheat",
        version: "2.9.0",
        description: "Detekce pohybu, dosahu a automatizace.",
    },
    Entry {
        slug: "anticheatplus",
        name: "AntiCheat+",
        version: "1.6.2",
        description: "Heuristiky, replay a přísnější prahy.",
    },
    Entry {
        slug: "duels",
        name: "Duels",
        version: "4.1.0",
        description: "Fronta, arény a zápasy 1v1.",
    },
    Entry {
        slug: "duels-bedwars",
        name: "Duels Bedwars",
        version: "2.2.4",
        description: "Rychlé bedwars kolo pro dva.",
    },
    Entry {
        slug: "duels-lobbyitems",
        name: "Duels Lobby Items",
        version: "1.3.0",
        description: "Předměty v lobby, které otevírají fronty.",
    },
    Entry {
        slug: "duels-playercustomkits",
        name: "Duels Custom Kits",
        version: "1.8.1",
        description: "Hráč si složí vlastní kit před duelem.",
    },
    Entry {
        slug: "duels-sumo",
        name: "Duels Sumo",
        version: "1.4.7",
        description: "Sraz soupeře z platformy.",
    },
    Entry {
        slug: "edit",
        name: "Edit",
        version: "5.0.3",
        description: "Výběry, schémata a staff úpravy.",
    },
    Entry {
        slug: "holograms",
        name: "Holograms",
        version: "2.0.5",
        description: "Plovoucí texty, animace, placeholdery.",
    },
    Entry {
        slug: "worlds",
        name: "Worlds",
        version: "3.1.2",
        description: "Načítání, reset a pravidla světů.",
    },
    Entry {
        slug: "storeplus",
        name: "Store+",
        version: "2.7.0",
        description: "Kategorie, košík a doručení příkazem.",
    },
];

pub fn require(slug: &str) -> Result<&'static Entry, String> {
    ENTRIES
        .iter()
        .find(|entry| entry.slug == slug)
        .ok_or_else(|| "Neznámý slug.".to_string())
}

pub fn products() -> Vec<Product> {
    ENTRIES
        .iter()
        .map(|entry| Product {
            slug: entry.slug.to_string(),
            name: entry.name.to_string(),
            version: entry.version.to_string(),
            description: entry.description.to_string(),
        })
        .collect()
}
