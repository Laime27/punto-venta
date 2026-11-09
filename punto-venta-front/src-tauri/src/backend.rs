use std::fs::{self, File, OpenOptions};
use std::io::Write;
use std::net::{SocketAddr, TcpStream};
use std::os::windows::io::AsRawHandle;
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, ExitStatus, Stdio};
use std::thread;
use std::time::{Duration, Instant};

use chrono::Local;
use tauri::{AppHandle, Manager};
use win32job::{ExtendedLimitInfo, Job};

const PUERTO: u16 = 8765;
const SIN_CONSOLA: u32 = 0x0800_0000;
const RESPALDOS_A_CONSERVAR: usize = 5;
const TAMANO_MAXIMO_REGISTRO: u64 = 5 * 1024 * 1024;
const ESPERA_MAXIMA: Duration = Duration::from_secs(30);
const INTERVALO_ESPERA: Duration = Duration::from_millis(200);
const OPCIONES_PHP: [&str; 4] = ["-d", "variables_order=EGPCS", "-d", "memory_limit=512M"];
const CARPETAS_STORAGE: [&str; 6] = [
    "app/public",
    "app/private",
    "framework/cache/data",
    "framework/sessions",
    "framework/views",
    "logs",
];

pub struct Backend {
    proceso: Child,
    _trabajo: Job,
}

impl Backend {
    pub fn salida(&mut self) -> Option<ExitStatus> {
        self.proceso.try_wait().ok().flatten()
    }
}

impl Drop for Backend {
    fn drop(&mut self) {
        let _ = self.proceso.kill();
        let _ = self.proceso.wait();
    }
}

struct Rutas {
    php: PathBuf,
    laravel: PathBuf,
    storage: PathBuf,
    base: PathBuf,
    clave: PathBuf,
    version: PathBuf,
    respaldos: PathBuf,
    registro: PathBuf,
}

impl Rutas {
    fn resolver(app: &AppHandle) -> Result<Self, String> {
        let recursos = dunce::simplified(&app.path().resource_dir().map_err(texto)?).to_path_buf();
        let datos = dunce::simplified(&app.path().app_data_dir().map_err(texto)?).to_path_buf();

        Ok(Self {
            php: recursos.join("php").join("php.exe"),
            laravel: recursos.join("laravel-backend"),
            registro: datos.join("storage/logs/servidor.log"),
            storage: datos.join("storage"),
            base: datos.join("punto-venta.sqlite"),
            clave: datos.join("app.key"),
            version: datos.join("version.txt"),
            respaldos: datos.join("respaldos"),
        })
    }

    fn crear_carpetas(&self) -> Result<(), String> {
        for carpeta in CARPETAS_STORAGE {
            fs::create_dir_all(self.storage.join(carpeta)).map_err(texto)?;
        }
        fs::create_dir_all(&self.respaldos).map_err(texto)
    }

    fn comando_php(&self, clave_app: &str) -> Command {
        let mut comando = Command::new(&self.php);

        comando
            .current_dir(&self.laravel)
            .creation_flags(SIN_CONSOLA)
            .args(OPCIONES_PHP)
            .env("APP_ENV", "production")
            .env("APP_DEBUG", "false")
            .env("APP_KEY", clave_app)
            .env("APP_URL", format!("http://127.0.0.1:{PUERTO}"))
            .env("APP_LOCALE", "es")
            .env("DB_CONNECTION", "sqlite")
            .env("DB_DATABASE", &self.base)
            .env("CACHE_STORE", "file")
            .env("SESSION_DRIVER", "file")
            .env("QUEUE_CONNECTION", "sync")
            .env("LOG_CHANNEL", "daily")
            .env("LARAVEL_STORAGE_PATH", &self.storage);

        comando
    }

    fn artisan(&self, clave_app: &str, argumentos: &[&str]) -> Result<String, String> {
        let salida = self
            .comando_php(clave_app)
            .arg("artisan")
            .args(argumentos)
            .output()
            .map_err(texto)?;

        let estandar = String::from_utf8_lossy(&salida.stdout).into_owned();

        if salida.status.success() {
            return Ok(estandar);
        }

        Err(format!("{estandar}\n{}", String::from_utf8_lossy(&salida.stderr)))
    }

    fn obtener_clave(&self) -> Result<String, String> {
        if let Ok(clave) = fs::read_to_string(&self.clave) {
            return Ok(clave.trim().to_string());
        }

        let clave = self.artisan("", &["key:generate", "--show"])?.trim().to_string();
        fs::write(&self.clave, &clave).map_err(texto)?;
        Ok(clave)
    }

    fn requiere_preparacion(&self, version: &str) -> bool {
        let instalada = fs::read_to_string(&self.version).unwrap_or_default();

        instalada.trim() != version || !self.base.exists() || !self.clave.exists()
    }

    fn preparar_base(&self, clave_app: &str, version: &str) -> Result<(), String> {
        let respaldo = self.respaldar_base(version)?;

        let resultado = self
            .artisan(clave_app, &["migrate", "--force"])
            .and_then(|_| self.artisan(clave_app, &["db:seed", "--force"]));

        if let Err(error) = resultado {
            self.restaurar_base(respaldo.as_deref())?;
            return Err(format!("No se pudo actualizar la base de datos.\n{error}"));
        }

        fs::write(&self.version, version).map_err(texto)?;
        self.limpiar_respaldos()
    }

    fn respaldar_base(&self, version: &str) -> Result<Option<PathBuf>, String> {
        if !self.base.exists() {
            fs::File::create(&self.base).map_err(texto)?;
            return Ok(None);
        }

        let respaldo = self.respaldos.join(format!("antes-de-{version}.sqlite"));
        fs::copy(&self.base, &respaldo).map_err(texto)?;
        Ok(Some(respaldo))
    }

    fn restaurar_base(&self, respaldo: Option<&Path>) -> Result<(), String> {
        match respaldo {
            Some(archivo) => fs::copy(archivo, &self.base).map(|_| ()).map_err(texto),
            None => fs::remove_file(&self.base).map_err(texto),
        }
    }

    fn limpiar_cache(&self) -> Result<(), String> {
        let vistas = self.storage.join("framework/views");
        fs::remove_dir_all(&vistas).map_err(texto)?;
        fs::create_dir_all(&vistas).map_err(texto)?;

        for archivo in fs::read_dir(self.laravel.join("bootstrap/cache")).map_err(texto)?.filter_map(Result::ok) {
            if archivo.path().extension().is_some_and(|extension| extension == "php") {
                fs::remove_file(archivo.path()).map_err(texto)?;
            }
        }
        Ok(())
    }

    fn limpiar_respaldos(&self) -> Result<(), String> {
        let mut respaldos: Vec<_> = fs::read_dir(&self.respaldos)
            .map_err(texto)?
            .filter_map(Result::ok)
            .filter_map(|archivo| Some((archivo.metadata().ok()?.modified().ok()?, archivo.path())))
            .collect();

        respaldos.sort_by(|a, b| b.0.cmp(&a.0));

        for (_, archivo) in respaldos.into_iter().skip(RESPALDOS_A_CONSERVAR) {
            fs::remove_file(archivo).map_err(texto)?;
        }
        Ok(())
    }

    fn iniciar_servidor(&self, clave_app: &str) -> Result<Backend, String> {
        let direccion = SocketAddr::from(([127, 0, 0, 1], PUERTO));

        if TcpStream::connect_timeout(&direccion, INTERVALO_ESPERA).is_ok() {
            return Err(format!("El puerto {PUERTO} está siendo usado por otro programa."));
        }

        self.registrar_evento("Iniciando el servidor interno")?;
        let registro = self.abrir_registro()?;

        let mut proceso = self
            .comando_php(clave_app)
            .current_dir(self.laravel.join("public"))
            .args(["-q", "-S", &format!("127.0.0.1:{PUERTO}")])
            .arg(self.laravel.join("vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php"))
            .stdout(Stdio::from(registro.try_clone().map_err(texto)?))
            .stderr(Stdio::from(registro))
            .spawn()
            .map_err(texto)?;

        let trabajo = vincular_al_programa(&proceso)?;
        let inicio = Instant::now();

        while inicio.elapsed() < ESPERA_MAXIMA {
            if TcpStream::connect_timeout(&direccion, INTERVALO_ESPERA).is_ok() {
                return Ok(Backend { proceso, _trabajo: trabajo });
            }
            if proceso.try_wait().map_err(texto)?.is_some() {
                return Err("El servidor interno se detuvo al iniciar.".to_string());
            }
            thread::sleep(INTERVALO_ESPERA);
        }

        let _ = proceso.kill();
        Err("El servidor interno tardó demasiado en iniciar.".to_string())
    }

    fn abrir_registro(&self) -> Result<File, String> {
        let excede_limite = fs::metadata(&self.registro).is_ok_and(|datos| datos.len() > TAMANO_MAXIMO_REGISTRO);

        if excede_limite {
            let _ = fs::remove_file(&self.registro);
        }

        OpenOptions::new().create(true).append(true).open(&self.registro).map_err(texto)
    }

    fn registrar_evento(&self, mensaje: &str) -> Result<(), String> {
        let mut registro = self.abrir_registro()?;
        let fecha = Local::now().format("%Y-%m-%d %H:%M:%S");

        writeln!(registro, "[{fecha}] {mensaje}").map_err(texto)
    }
}

pub fn iniciar(app: &AppHandle) -> Result<Backend, String> {
    let rutas = Rutas::resolver(app)?;
    rutas.crear_carpetas()?;

    let version = app.package_info().version.to_string();
    let requiere_preparacion = rutas.requiere_preparacion(&version);

    if requiere_preparacion {
        rutas.limpiar_cache()?;
    }

    let clave_app = rutas.obtener_clave()?;

    if requiere_preparacion {
        rutas.preparar_base(&clave_app, &version)?;
    }

    rutas.iniciar_servidor(&clave_app)
}

pub fn reiniciar(app: &AppHandle, salida: ExitStatus) -> Result<Backend, String> {
    let rutas = Rutas::resolver(app)?;
    rutas.registrar_evento(&format!("El servidor interno se detuvo: {salida}"))?;

    let resultado = rutas.obtener_clave().and_then(|clave_app| rutas.iniciar_servidor(&clave_app));

    if let Err(error) = &resultado {
        rutas.registrar_evento(&format!("No se pudo reiniciar el servidor interno: {error}"))?;
    }

    resultado
}

fn vincular_al_programa(proceso: &Child) -> Result<Job, String> {
    let mut limites = ExtendedLimitInfo::new();
    limites.limit_kill_on_job_close();

    let trabajo = Job::create_with_limit_info(&limites).map_err(texto)?;
    trabajo.assign_process(proceso.as_raw_handle() as isize).map_err(texto)?;
    Ok(trabajo)
}

fn texto(error: impl std::fmt::Display) -> String {
    error.to_string()
}
