use std::path::PathBuf;

use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;

use crate::model::{AppState, License};
use crate::{api, catalog, store};

#[tauri::command]
pub fn load_state(app: AppHandle) -> Result<AppState, String> {
    Ok(store::state(store::load(&app)?))
}

#[tauri::command]
pub async fn redeem_key(app: AppHandle, key: String) -> Result<AppState, String> {
    let key = key.trim().to_string();
    if key.is_empty() {
        return Err("Zadej licenční klíč.".into());
    }
    let mut settings = store::load(&app)?;
    let mut found = false;
    let mut message = String::new();
    for (slug, product) in catalog::PRODUCTS {
        let result = api::verify(product, &key).await?;
        if result.valid {
            let license = License {
                key: key.clone(),
                owner: result.owner.unwrap_or_default(),
            };
            settings.licenses.insert(slug.to_string(), license);
            found = true;
        } else if result.message != "Unknown product." {
            message = result.message;
        }
    }
    if !found {
        return Err(if message.is_empty() {
            "Server nezná žádný produkt, zkontroluj názvy v catalog.rs.".into()
        } else {
            message
        });
    }
    store::save(&app, &settings)?;
    Ok(store::state(settings))
}

#[tauri::command]
pub fn remove_license(app: AppHandle, slug: String) -> Result<AppState, String> {
    let mut settings = store::load(&app)?;
    settings.licenses.remove(&slug);
    store::save(&app, &settings)?;
    Ok(store::state(settings))
}

#[tauri::command]
pub fn set_folder(app: AppHandle, dir: String) -> Result<AppState, String> {
    let mut settings = store::load(&app)?;
    settings.install_dir = dir.trim().to_string();
    store::save(&app, &settings)?;
    Ok(store::state(settings))
}

#[tauri::command]
pub async fn pick_folder(app: AppHandle) -> Result<AppState, String> {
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
    let mut settings = store::load(&app)?;
    if let Some(path) = picked {
        let path = path.into_path().map_err(|e| e.to_string())?;
        settings.install_dir = path.to_string_lossy().into_owned();
        store::save(&app, &settings)?;
    }
    Ok(store::state(settings))
}

#[tauri::command]
pub async fn download_plugin(app: AppHandle, slug: String) -> Result<String, String> {
    let product = catalog::server_name(&slug)?;
    let settings = store::load(&app)?;
    let license = settings
        .licenses
        .get(&slug)
        .ok_or("Pro tento modul nemáš licenci.")?;
    if settings.install_dir.is_empty() {
        return Err("Vyber složku pluginů.".into());
    }
    let bytes = api::download(product, &license.key).await?;
    let dir = PathBuf::from(&settings.install_dir);
    tokio::fs::create_dir_all(&dir)
        .await
        .map_err(|e| e.to_string())?;
    let dest = dir.join(format!("{slug}.jar"));
    tokio::fs::write(&dest, bytes)
        .await
        .map_err(|e| e.to_string())?;
    Ok(dest.to_string_lossy().into_owned())
}
