#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod api;
mod catalog;
mod commands;
mod model;
mod store;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            if let Err(err) = store::ensure(app.handle()) {
                eprintln!("{err}");
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::load_state,
            commands::save_settings,
            commands::verify_key,
            commands::refresh_products,
            commands::download_plugin,
            commands::pick_folder,
        ])
        .run(tauri::generate_context!())
        .expect("starlight worlds");
}
