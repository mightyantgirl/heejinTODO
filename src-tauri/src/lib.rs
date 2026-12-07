#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    // 메모 속 링크(target="_blank")를 누르면 기본 브라우저로 열어요
    .plugin(tauri_plugin_opener::init())
    // PC를 켜면 자동 실행, 전역 단축키
    .plugin(tauri_plugin_autostart::Builder::new().build())
    .plugin(tauri_plugin_global_shortcut::Builder::new().build())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
