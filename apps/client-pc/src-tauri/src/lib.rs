use std::fs;
use std::path::PathBuf;
use tauri::Manager;

fn resolve_save_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let base_dir = app
        .path()
        .document_dir()
        .or_else(|_| app.path().app_data_dir())
        .map_err(|e| format!("Failed to resolve save directory: {e}"))?;
    Ok(base_dir.join("PokemonAdventure").join("save.pkmsave"))
}

#[tauri::command]
fn read_offline_save(app: tauri::AppHandle) -> Result<Option<Vec<u8>>, String> {
    let path = resolve_save_path(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    let bytes = fs::read(&path).map_err(|e| format!("Failed to read save: {e}"))?;
    Ok(Some(bytes))
}

#[tauri::command]
fn write_offline_save(app: tauri::AppHandle, data: Vec<u8>) -> Result<(), String> {
    let path = resolve_save_path(&app)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create save directory: {e}"))?;
    }
    let tmp = path.with_extension("pkmsave.tmp");
    fs::write(&tmp, &data).map_err(|e| format!("Failed to write temp save: {e}"))?;
    fs::rename(&tmp, &path).map_err(|e| format!("Failed to commit save: {e}"))?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![read_offline_save, write_offline_save])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
