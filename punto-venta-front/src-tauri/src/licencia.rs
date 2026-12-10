use std::fs;
use std::path::PathBuf;
use std::thread;
use std::time::{SystemTime, UNIX_EPOCH};

use serde::Serialize;
use sha2::{Digest, Sha256};
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};

use crate::BackendActivo;

const DIAS_PRUEBA: i64 = 7;
const SEGUNDOS_POR_DIA: i64 = 86_400;
const TOLERANCIA_RELOJ: i64 = 300;
const HASH_CODIGO: &str = "11070803560ffe9acd158a96c2f58ce61b4ae1dd2915ac36ca6cc1b103a28c5a";
const SELLO: &str = "0cc1c5ca71c7d5e9f4688542265ff780";
const ARCHIVO_LICENCIA: &str = "licencia.dat";
const ARCHIVO_BASE: &str = "punto-venta.sqlite";
pub const VENTANA_ACTIVACION: &str = "activacion";

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EstadoLicencia {
    pub activada: bool,
    pub vigente: bool,
    pub segundos_restantes: i64,
}

struct Registro {
    inicio: i64,
    ultimo: i64,
    activada: bool,
}

impl Registro {
    fn nuevo(activada: bool) -> Self {
        let ahora = ahora();
        Self { inicio: ahora, ultimo: ahora, activada }
    }

    fn vencido() -> Self {
        Self { inicio: 0, ultimo: 0, activada: false }
    }

    fn firma(&self) -> String {
        huella(&format!("{SELLO}|{}|{}|{}", self.inicio, self.ultimo, self.activada))
    }

    fn serializar(&self) -> String {
        format!("{}|{}|{}|{}", self.inicio, self.ultimo, self.activada, self.firma())
    }

    fn leer(texto: &str) -> Option<Self> {
        let partes: Vec<&str> = texto.trim().split('|').collect();

        if partes.len() != 4 {
            return None;
        }

        let registro = Self {
            inicio: partes[0].parse().ok()?,
            ultimo: partes[1].parse().ok()?,
            activada: partes[2].parse().ok()?,
        };

        (registro.firma() == partes[3]).then_some(registro)
    }
}

fn ahora() -> i64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs() as i64).unwrap_or(0)
}

fn huella(texto: &str) -> String {
    Sha256::digest(texto.as_bytes()).iter().map(|byte| format!("{byte:02x}")).collect()
}

fn carpeta_datos(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_data_dir().ok().map(|ruta| dunce::simplified(&ruta).to_path_buf())
}

fn guardar(app: &AppHandle, registro: &Registro) {
    if let Some(carpeta) = carpeta_datos(app) {
        let _ = fs::create_dir_all(&carpeta);
        let _ = fs::write(carpeta.join(ARCHIVO_LICENCIA), registro.serializar());
    }
}

fn cargar(app: &AppHandle) -> Registro {
    let Some(carpeta) = carpeta_datos(app) else {
        return Registro::vencido();
    };

    match fs::read_to_string(carpeta.join(ARCHIVO_LICENCIA)) {
        Ok(texto) => Registro::leer(&texto).unwrap_or_else(Registro::vencido),
        Err(_) if carpeta.join(ARCHIVO_BASE).exists() => Registro::vencido(),
        Err(_) => {
            let registro = Registro::nuevo(false);
            guardar(app, &registro);
            registro
        }
    }
}

pub fn estado(app: &AppHandle) -> EstadoLicencia {
    if cfg!(debug_assertions) {
        return EstadoLicencia { activada: true, vigente: true, segundos_restantes: 0 };
    }

    let mut registro = cargar(app);

    if registro.activada {
        return EstadoLicencia { activada: true, vigente: true, segundos_restantes: 0 };
    }

    let ahora = ahora();
    let reloj_atrasado = ahora + TOLERANCIA_RELOJ < registro.ultimo;
    let segundos_restantes = if reloj_atrasado {
        0
    } else {
        (registro.inicio + DIAS_PRUEBA * SEGUNDOS_POR_DIA - ahora).max(0)
    };

    if !reloj_atrasado && ahora > registro.ultimo {
        registro.ultimo = ahora;
        guardar(app, &registro);
    }

    EstadoLicencia { activada: false, vigente: segundos_restantes > 0, segundos_restantes }
}

pub fn permitida(app: &AppHandle) -> bool {
    estado(app).vigente
}

pub fn pedir_activacion(app: &AppHandle) {
    if let Some(principal) = app.get_webview_window("main") {
        let _ = principal.hide();
    }
    if let Some(carga) = app.get_webview_window("carga") {
        let _ = carga.close();
    }
    if let Some(activacion) = app.get_webview_window(VENTANA_ACTIVACION) {
        let _ = activacion.set_focus();
        return;
    }

    let _ = WebviewWindowBuilder::new(app, VENTANA_ACTIVACION, WebviewUrl::App("activacion.html".into()))
        .title("Punto de Venta")
        .inner_size(460.0, 380.0)
        .center()
        .resizable(false)
        .build();
}

fn activar(app: &AppHandle, codigo: &str) -> Result<(), String> {
    let limpio: String = codigo
        .chars()
        .filter(|caracter| !caracter.is_whitespace() && *caracter != '-')
        .collect::<String>()
        .to_uppercase();

    if huella(&limpio) != HASH_CODIGO {
        return Err("El código no es válido. Revísalo e inténtalo de nuevo.".to_string());
    }

    guardar(app, &Registro::nuevo(true));
    Ok(())
}

#[tauri::command]
pub fn estado_licencia(app: AppHandle) -> EstadoLicencia {
    estado(&app)
}

#[tauri::command]
pub fn activar_licencia(app: AppHandle, codigo: String) -> Result<(), String> {
    activar(&app, &codigo)?;

    let sin_servidor = app.state::<BackendActivo>().0.lock().unwrap().is_none();

    if sin_servidor {
        let app = app.clone();
        thread::spawn(move || crate::arrancar_servidor(app));
    }

    Ok(())
}
