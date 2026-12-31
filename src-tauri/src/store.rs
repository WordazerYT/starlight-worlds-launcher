use std::path::{Path, PathBuf};

use tauri::{AppHandle, Manager};

use crate::catalog;
use crate::model::{AppState, Settings};

fn settings_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("settings.json"))
}

pub fn load(app: &AppHandle) -> Result<Settings, String> {
    let path = settings_path(app)?;
    if !path.exists() {
        return Ok(Settings::default());
    }
    let raw = std::fs::read_to_string(path).map_err(|e| e.to_string())?;
    serde_json::from_str(&raw).map_err(|e| e.to_string())
}

pub fn save(app: &AppHandle, settings: &Settings) -> Result<(), String> {
    let raw = serde_json::to_string_pretty(settings).map_err(|e| e.to_string())?;
    std::fs::write(settings_path(app)?, raw).map_err(|e| e.to_string())
}

pub fn state(settings: Settings) -> AppState {
    let installed = catalog::PRODUCTS
        .iter()
        .filter(|(slug, _)| {
            Path::new(&settings.install_dir)
                .join(format!("{slug}.jar"))
                .is_file()
        })
        .map(|(slug, _)| slug.to_string())
        .collect();
    AppState {
        settings,
        installed,
    }
}
