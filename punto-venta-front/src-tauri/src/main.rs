#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod actualizacion;
mod archivos;
mod backend;
mod licencia;
mod vigilancia;

use std::sync::Mutex;
use std::thread;

use backend::Backend;
use tauri::{AppHandle, Manager, RunEvent, WindowEvent};
use tauri_plugin_dialog::{DialogExt, MessageDialogKind};

struct BackendActivo(Mutex<Option<Backend>>);

fn mostrar_sistema(app: &AppHandle) {
    if let Some(principal) = app.get_webview_window("main") {
        let _ = principal.show();
        let _ = principal.set_focus();
    }
    for ventana in ["carga", licencia::VENTANA_ACTIVACION] {
        if let Some(ventana) = app.get_webview_window(ventana) {
            let _ = ventana.close();
        }
    }
}

fn arrancar(app: AppHandle) {
    if licencia::permitida(&app) {
        arrancar_servidor(app);
    } else {
        licencia::pedir_activacion(&app);
    }
}

fn arrancar_servidor(app: AppHandle) {
    match backend::iniciar(&app) {
        Ok(backend) => {
            *app.state::<BackendActivo>().0.lock().unwrap() = Some(backend);
            vigilancia::iniciar(app.clone());
            mostrar_sistema(&app);
        }
        Err(error) => {
            app.dialog()
                .message(error)
                .title("No se pudo iniciar Punto de Venta")
                .kind(MessageDialogKind::Error)
                .blocking_show();
            app.exit(1);
        }
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(BackendActivo(Mutex::new(None)))
        .manage(actualizacion::ActualizacionPendiente::default())
        .invoke_handler(tauri::generate_handler![
            archivos::guardar_archivo,
            actualizacion::buscar_actualizacion,
            actualizacion::instalar_actualizacion,
            licencia::estado_licencia,
            licencia::activar_licencia
        ])
        .on_window_event(|ventana, evento| {
            let cerrada_sin_activar = ventana.label() == licencia::VENTANA_ACTIVACION
                && matches!(evento, WindowEvent::Destroyed)
                && !licencia::permitida(ventana.app_handle());

            if cerrada_sin_activar {
                ventana.app_handle().exit(0);
            }
        })
        .setup(|app| {
            let handle = app.handle().clone();

            if cfg!(debug_assertions) {
                mostrar_sistema(&handle);
            } else {
                thread::spawn(move || arrancar(handle));
            }

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error al construir Tauri")
        .run(|app, evento| {
            if let RunEvent::Exit = evento {
                app.state::<BackendActivo>().0.lock().unwrap().take();
            }
        });
}
