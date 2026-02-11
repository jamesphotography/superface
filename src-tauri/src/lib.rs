use std::path::Path;

#[tauri::command]
fn process_image(path: String) -> Result<String, String> {
    let file_path = Path::new(&path);
    let metadata = std::fs::metadata(file_path).map_err(|e| format!("无法读取文件: {}", e))?;
    let file_name = file_path
        .file_name()
        .unwrap_or_default()
        .to_string_lossy();
    let file_size = metadata.len();

    Ok(format!(
        "✅ 成功读取文件: {}\n📦 文件大小: {} bytes ({:.2} MB)",
        file_name,
        file_size,
        file_size as f64 / 1_048_576.0
    ))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![process_image])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
