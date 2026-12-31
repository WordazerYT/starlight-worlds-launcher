use tauri_plugin_dialog::DialogExt;

use crate::api;
use crate::catalog;
use crate::model::{AppState, License, Product, Settings};
use crate::store;

#[tauri::command]
pub fn load_state(app: tauri::AppHandle) -> Result<AppState, String> {
    let settings = store::load(&app)?;
    let installed = store::installed_slugs(&settings.install_dir);
    Ok(AppState {
        settings,
        installed,
        catalog: catalog::products(),
    })
}

#[tauri::command]
pub fn save_settings(app: tauri::AppHandle, settings: Settings) -> Result<(), String> {
    store::save(&app, &settings)
}

#[tauri::command]
pub async fn verify_key(app: tauri::AppHandle, key: String) -> Result<License, String> {
    let mut settings = store::load(&app)?;
    if settings.api_base.trim().is_empty() {
        return Err("Nastav adresu API.".into());
    }
    let license = api::verify_key(&settings.api_base, key.trim()).await?;
    settings.license_key = key.trim().to_string();
    settings.valid = license.valid;
    settings.message = license.message.clone();
    settings.owner = license.owner.clone();
    store::save(&app, &settings)?;
    Ok(license)
}

#[tauri::command]
pub async fn refresh_products(app: tauri::AppHandle) -> Result<Vec<Product>, String> {
    let settings = store::load(&app)?;
    if settings.api_base.trim().is_empty() {
        return Ok(catalog::products());
    }
    api::fetch_products(&settings.api_base).await
}

#[tauri::command]
pub async fn download_plugin(app: tauri::AppHandle, slug: String) -> Result<String, String> {
    catalog::require(&slug)?;
    let settings = store::load(&app)?;
    if !settings.valid {
        return Err("Nejdřív ověř licenci.".into());
    }
    if settings.api_base.trim().is_empty() {
        return Err("Nastav adresu API.".into());
    }
    if settings.install_dir.trim().is_empty() {
        return Err("Vyber složku pluginů.".into());
    }
    let dest = std::path::PathBuf::from(&settings.install_dir).join(format!("{slug}.jar"));
    let owner = if settings.owner.trim().is_empty() {
        None
    } else {
        Some(settings.owner.as_str())
    };
    api::download_jar(&settings.api_base, &slug, owner, &dest).await?;
    Ok(dest.to_string_lossy().to_string())
}

#[tauri::command]
pub async fn pick_folder(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let dialog_app = app.clone();
    let picked = tokio::task::spawn_blocking(move || {
        dialog_app
            .dialog()
            .file()
            .set_title("Složka pluginů")
            .blocking_pick_folder()
    })
    .await
    .map_err(|e| e.to_string())?;
    let Some(path) = picked else {
        return Ok(None);
    };
    let folder = path
        .into_path()
        .map_err(|e| e.to_string())?
        .to_string_lossy()
        .to_string();
    let mut settings = store::load(&app)?;
    settings.install_dir = folder.clone();
    store::save(&app, &settings)?;
    Ok(Some(folder))
}
