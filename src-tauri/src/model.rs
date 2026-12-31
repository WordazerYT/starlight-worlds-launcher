use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    pub install_dir: String,
    pub licenses: BTreeMap<String, License>,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            install_dir: "C:\\server\\plugins".to_string(),
            licenses: BTreeMap::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct License {
    pub key: String,
    pub owner: String,
}

#[derive(Debug, Deserialize)]
pub struct Verification {
    pub valid: bool,
    #[serde(default)]
    pub message: String,
    #[serde(default)]
    pub owner: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct AppState {
    pub settings: Settings,
    pub installed: Vec<String>,
}
