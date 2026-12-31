#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod api;
mod catalog;
mod commands;
mod model;
mod store;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            commands::load_state,
            commands::redeem_key,
            commands::remove_license,
            commands::set_folder,
            commands::pick_folder,
            commands::download_plugin,
        ])
        .run(tauri::generate_context!())
        .expect("starlight plugins");
}
