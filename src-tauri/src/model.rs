use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub api_base: String,
    pub install_dir: String,
    pub license_key: String,
    pub owner: String,
    pub valid: bool,
    pub message: String,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            api_base: String::new(),
            install_dir: "C:\\server\\plugins".to_string(),
            license_key: String::new(),
            owner: String::new(),
            valid: false,
            message: String::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct License {
    pub valid: bool,
    #[serde(default)]
    pub message: String,
    #[serde(default)]
    pub owner: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Product {
    pub slug: String,
    pub name: String,
    pub version: String,
    pub description: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppState {
    pub settings: Settings,
    pub installed: Vec<String>,
    pub catalog: Vec<Product>,
}
