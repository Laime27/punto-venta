interface CanalTauri<T> {
  onmessage: (mensaje: T) => void;
}

interface TauriGlobal {
  core: {
    invoke<T>(comando: string, datos?: unknown, opciones?: { headers: Record<string, string> }): Promise<T>;
    Channel: new <T>() => CanalTauri<T>;
  };
  event: {
    listen(evento: string, alRecibir: () => void): Promise<() => void>;
  };
}

declare global {
  interface Window {
    __TAURI__?: TauriGlobal;
  }
}

export const esEscritorio = () => window.__TAURI__ !== undefined;

export const invocarEscritorio = <T>(comando: string, datos?: unknown) =>
  window.__TAURI__!.core.invoke<T>(comando, datos);

export const escucharEscritorio = (evento: string, alRecibir: () => void) =>
  window.__TAURI__!.event.listen(evento, alRecibir);

export const crearCanalEscritorio = <T>(alRecibir: (mensaje: T) => void) => {
  const canal = new window.__TAURI__!.core.Channel<T>();
  canal.onmessage = alRecibir;
  return canal;
};

export const guardarEnEscritorio = async (archivo: Blob, nombre: string) =>
  window.__TAURI__!.core.invoke<string | null>("guardar_archivo", new Uint8Array(await archivo.arrayBuffer()), {
    headers: { "x-nombre-archivo": encodeURIComponent(nombre) },
  });

export const abrirEnNavegador = (url: string) => {
  if (!esEscritorio()) {
    window.open(url, "_blank", "noopener");
    return Promise.resolve();
  }
  return window.__TAURI__!.core.invoke<void>("plugin:opener|open_url", { url });
};
