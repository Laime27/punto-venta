use std::sync::Mutex;

use serde::Serialize;
use tauri::ipc::Channel;
use tauri::{AppHandle, Manager, State};
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::BackendActivo;

#[derive(Default)]
pub struct ActualizacionPendiente(Mutex<Option<Update>>);

#[derive(Serialize)]
pub struct DatosActualizacion {
    version: String,
    notas: Option<String>,
}

#[derive(Clone, Serialize)]
pub struct ProgresoDescarga {
    descargado: u64,
    total: Option<u64>,
}

#[tauri::command]
pub async fn buscar_actualizacion(
    app: AppHandle,
    pendiente: State<'_, ActualizacionPendiente>,
) -> Result<Option<DatosActualizacion>, String> {
    let actualizacion = app
        .updater()
        .map_err(|error| error.to_string())?
        .check()
        .await
        .map_err(|error| error.to_string())?;

    let datos = actualizacion.as_ref().map(|nueva| DatosActualizacion {
        version: nueva.version.clone(),
        notas: nueva.body.clone(),
    });

    *pendiente.0.lock().unwrap() = actualizacion;
    Ok(datos)
}

#[tauri::command]
pub async fn instalar_actualizacion(
    app: AppHandle,
    pendiente: State<'_, ActualizacionPendiente>,
    al_progresar: Channel<ProgresoDescarga>,
) -> Result<(), String> {
    let actualizacion = pendiente
        .0
        .lock()
        .unwrap()
        .take()
        .ok_or("No hay ninguna actualización pendiente.")?;

    let mut descargado = 0;
    let instalador = actualizacion
        .download(
            |bytes, total| {
                descargado += bytes as u64;
                let _ = al_progresar.send(ProgresoDescarga { descargado, total });
            },
            || {},
        )
        .await
        .map_err(|error| error.to_string())?;

    app.state::<BackendActivo>().0.lock().unwrap().take();

    if let Err(error) = actualizacion.install(instalador) {
        log::error!("No se pudo instalar la actualización: {error}");
        app.restart();
    }

    Ok(())
}
