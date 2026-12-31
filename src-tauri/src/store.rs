use std::path::PathBuf;

use tauri::Manager;

use crate::catalog;
use crate::model::Settings;

fn settings_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("settings.json"))
}

pub fn ensure(app: &tauri::AppHandle) -> Result<(), String> {
    let path = settings_path(app)?;
    if path.exists() {
        return Ok(());
    }
    let raw = serde_json::to_string_pretty(&Settings::default()).map_err(|e| e.to_string())?;
    std::fs::write(path, raw).map_err(|e| e.to_string())
}

pub fn load(app: &tauri::AppHandle) -> Result<Settings, String> {
    let path = settings_path(app)?;
    if !path.exists() {
        return Ok(Settings::default());
    }
    let raw = std::fs::read_to_string(path).map_err(|e| e.to_string())?;
    serde_json::from_str(&raw).map_err(|e| e.to_string())
}

pub fn save(app: &tauri::AppHandle, settings: &Settings) -> Result<(), String> {
    let path = settings_path(app)?;
    let raw = serde_json::to_string_pretty(settings).map_err(|e| e.to_string())?;
    std::fs::write(path, raw).map_err(|e| e.to_string())
}

pub fn installed_slugs(dir: &str) -> Vec<String> {
    catalog::products()
        .into_iter()
        .filter(|product| {
            std::path::Path::new(dir)
                .join(format!("{}.jar", product.slug))
                .is_file()
        })
        .map(|product| product.slug)
        .collect()
}
