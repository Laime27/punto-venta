use std::fs;
use std::path::Path;

use percent_encoding::percent_decode_str;
use tauri::ipc::{InvokeBody, Request};
use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;

const CABECERA_NOMBRE: &str = "x-nombre-archivo";

#[tauri::command]
pub async fn guardar_archivo(app: AppHandle, request: Request<'_>) -> Result<Option<String>, String> {
    let InvokeBody::Raw(contenido) = request.body() else {
        return Err("El archivo recibido no es válido.".to_string());
    };

    let nombre = obtener_nombre(&request)?;
    let extension = Path::new(&nombre)
        .extension()
        .and_then(|valor| valor.to_str())
        .unwrap_or_default()
        .to_string();

    let mut dialogo = app.dialog().file().set_title("Guardar archivo").set_file_name(&nombre);

    if !extension.is_empty() {
        dialogo = dialogo.add_filter(extension.to_uppercase(), &[extension.as_str()]);
    }

    let Some(destino) = dialogo.blocking_save_file() else {
        return Ok(None);
    };

    let ruta = destino.into_path().map_err(|error| error.to_string())?;
    fs::write(&ruta, contenido).map_err(|error| error.to_string())?;

    Ok(Some(ruta.display().to_string()))
}

fn obtener_nombre(request: &Request<'_>) -> Result<String, String> {
    let cabecera = request
        .headers()
        .get(CABECERA_NOMBRE)
        .and_then(|valor| valor.to_str().ok())
        .ok_or("Falta el nombre del archivo.")?;

    percent_decode_str(cabecera)
        .decode_utf8()
        .map(|nombre| nombre.into_owned())
        .map_err(|error| error.to_string())
}
