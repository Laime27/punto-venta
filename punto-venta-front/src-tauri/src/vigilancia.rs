use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;
use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_dialog::{DialogExt, MessageDialogKind};

use crate::{backend, licencia, BackendActivo};

const INTERVALO_REVISION: Duration = Duration::from_secs(2);
const REVISIONES_ENTRE_LICENCIAS: u32 = 30;
const REINICIOS_FALLIDOS_PERMITIDOS: u32 = 3;
const EVENTO_SERVIDOR_REINICIADO: &str = "servidor-reiniciado";

static INICIADA: AtomicBool = AtomicBool::new(false);

pub fn iniciar(app: AppHandle) {
    if INICIADA.swap(true, Ordering::SeqCst) {
        return;
    }

    thread::spawn(move || {
        let mut reinicios_fallidos = 0;
        let mut revisiones: u32 = 0;

        loop {
            thread::sleep(INTERVALO_REVISION);

            revisiones += 1;
            if revisiones % REVISIONES_ENTRE_LICENCIAS == 0 && !licencia::permitida(&app) {
                app.state::<BackendActivo>().0.lock().unwrap().take();
                licencia::pedir_activacion(&app);
                continue;
            }

            match revisar_servidor(&app) {
                Ok(()) => reinicios_fallidos = 0,
                Err(error) => {
                    reinicios_fallidos += 1;

                    if reinicios_fallidos >= REINICIOS_FALLIDOS_PERMITIDOS {
                        cerrar_con_error(&app, error);
                        return;
                    }
                }
            }
        }
    });
}

fn revisar_servidor(app: &AppHandle) -> Result<(), String> {
    let estado = app.state::<BackendActivo>();
    let mut activo = estado.0.lock().unwrap();

    let Some(salida) = activo.as_mut().and_then(|servidor| servidor.salida()) else {
        return Ok(());
    };

    *activo = Some(backend::reiniciar(app, salida)?);
    let _ = app.emit(EVENTO_SERVIDOR_REINICIADO, ());

    Ok(())
}

fn cerrar_con_error(app: &AppHandle, error: String) {
    app.dialog()
        .message(format!("El sistema dejó de responder y no se pudo recuperar. Vuelve a abrirlo.\n\n{error}"))
        .title("Punto de Venta")
        .kind(MessageDialogKind::Error)
        .blocking_show();
    app.exit(1);
}
