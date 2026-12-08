import axiosLib from "axios";
import type { AgenteImprimirPayload, ImpresorasInstaladasResponse } from "../types/ImpresoraType";

const agente = axiosLib.create({
  baseURL: import.meta.env.VITE_PRINT_AGENT_URL,
  timeout: 5000,
});

export const listarImpresorasInstaladas = async () => {
  const { data } = await agente.get<ImpresorasInstaladasResponse>("/api/list");
  return data;
};

export const imprimirPdfEnAgente = async ({ printerName, file }: AgenteImprimirPayload) => {
  const fd = new FormData();
  fd.append("printerName", printerName);
  fd.append("file", file, "ticket.pdf");

  await agente.post("/api/print-ticket", fd, { timeout: 30000 });
};

export const ARCHIVO_INSTALADOR_AGENTE = "PrintService.exe";
const RUTA_INSTALADOR_AGENTE = `${import.meta.env.BASE_URL}descargas/${ARCHIVO_INSTALADOR_AGENTE}`;

export const obtenerInstaladorAgente = async (): Promise<Blob> => {
  const respuesta = await fetch(RUTA_INSTALADOR_AGENTE);
  const tipo = respuesta.headers.get("content-type") ?? "";

  if (!respuesta.ok || tipo.includes("text/html")) {
    throw new Error("El instalador del servicio de impresión no está incluido en esta versión.");
  }

  return respuesta.blob();
};
