import { Printer, ScanBarcode } from "lucide-react"
import { useSearchParams } from "react-router-dom"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ImpresoraSkeleton } from "./components/ImpresoraSkeleton"
import { ImpresoraServicioCard } from "./components/ImpresoraServicioCard"
import { ImpresoraForm } from "./components/ImpresoraForm"
import { ImpresoraFormActions } from "./components/ImpresoraFormActions"
import { useImpresoraFormHook } from "./hooks/useImpresoraFormHook"
import { useDescargarAgenteHook } from "./hooks/useDescargarAgenteHook"
import { EncabezadoPagina } from "@/components/EncabezadoPagina"
import { LectorCelularCard } from "./components/LectorCelularCard"
import {
  DispositivosTabs,
  type DispositivoTab,
} from "./components/DispositivosTabs"

type Seccion = "impresora" | "lector"

const TABS: DispositivoTab<Seccion>[] = [
  { valor: "impresora", etiqueta: "Impresora", icono: Printer },
  { valor: "lector", etiqueta: "Lector de códigos", icono: ScanBarcode },
]

export default function Impresora() {
  const [parametros, setParametros] = useSearchParams()
  const seccion: Seccion =
    parametros.get("seccion") === "lector" ? "lector" : "impresora"

  const cambiarSeccion = (valor: Seccion) => {
    setParametros(valor === "impresora" ? {} : { seccion: valor }, {
      replace: true,
    })
  }

  return (
    <div className="p-6">
      <div className="space-y-6">
        <EncabezadoPagina
          titulo="Dispositivos"
          descripcion="Configure la impresora de tickets y el lector de códigos de barras de esta PC."
        />

        <DispositivosTabs
          tabs={TABS}
          activo={seccion}
          onCambiar={cambiarSeccion}
        />

        {seccion === "impresora" ? <SeccionImpresora /> : <LectorCelularCard />}
      </div>
    </div>
  )
}

function SeccionImpresora() {
  const {
    form,
    onSubmit,
    cargando,
    guardando,
    hayCambios,
    cancelar,
    seleccionarAncho,
    impresoras,
    agente,
    prueba,
  } = useImpresoraFormHook()
  const instalador = useDescargarAgenteHook()

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_3fr]">
      <ImpresoraServicioCard
        conectado={agente.conectado}
        verificando={agente.verificando}
        cantidadImpresoras={impresoras.instaladas}
        descargando={instalador.descargando}
        onDescargar={instalador.descargar}
      />

      {cargando ? (
        <ImpresoraSkeleton />
      ) : (
        <form onSubmit={onSubmit}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Impresora de tickets</CardTitle>
              <CardDescription>
                Elija la impresora y el ancho del papel. Use "Imprimir prueba"
                para comprobar antes de guardar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ImpresoraForm
                form={form}
                opciones={impresoras.opciones}
                refrescando={agente.refrescando}
                agenteConectado={agente.conectado}
                onRefrescar={impresoras.refrescar}
                onSeleccionarAncho={seleccionarAncho}
              />
            </CardContent>
            <CardFooter className="border-t pt-6">
              <ImpresoraFormActions
                hayCambios={hayCambios}
                guardando={guardando}
                imprimiendo={prueba.imprimiendo}
                puedeImprimir={prueba.puedeImprimir}
                onCancelar={cancelar}
                onImprimirPrueba={prueba.imprimir}
              />
            </CardFooter>
          </Card>
        </form>
      )}
    </div>
  )
}
