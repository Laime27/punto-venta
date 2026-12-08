import { useState, useEffect, useRef, type KeyboardEvent } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useDebounce } from "@/hooks/useDebounce"
import { listarSelectProductos } from "@/features/producto/services/ProductoService"
import { type ProductoBuscadoType } from "../../types/PosType"
import { toast } from "sonner"
import { usePosContextoo } from "../../context/PosContexto"

const normalizarResultados = (respuesta: unknown): ProductoBuscadoType[] => {
  if (Array.isArray(respuesta)) return respuesta
  const data = (respuesta as { data?: unknown } | null)?.data
  return Array.isArray(data) ? data : []
}

const esCampoEditable = (elemento: EventTarget | null) => {
  if (!(elemento instanceof HTMLElement)) return false
  return elemento.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(elemento.tagName)
}

const hayVentanaAbierta = () => Boolean(document.querySelector('[role="dialog"], [role="alertdialog"]'))

export function useBuscadorProducto() {
  const { funciones: { agregarProductoAlCarrito } } = usePosContextoo()
  const queryClient = useQueryClient()

  const [busqueda, setBusqueda] = useState("")
  const busquedaDebounce = useDebounce(busqueda, 300)
  const [estaAbierto, setEstaAbierto] = useState(false)
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(0)
  const [productoAConfigurar, setProductoAConfigurar] = useState<ProductoBuscadoType | null>(null)
  const [buscandoCodigo, setBuscandoCodigo] = useState(false)

  const contenedorRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { data: resultadosRaw = [], isLoading: estaCargando } = useQuery({
    queryKey: ["productos-select", busquedaDebounce],
    queryFn: () => listarSelectProductos(busquedaDebounce),
    enabled: busquedaDebounce.trim().length > 0,
  })

  const resultados = normalizarResultados(resultadosRaw)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Si el usuario escribe (o pasa el lector de códigos) sin estar en un campo, el texto va directo al buscador
  useEffect(() => {
    const manejarTeclaGlobal = (e: globalThis.KeyboardEvent) => {
      if (e.key === "F3") {
        e.preventDefault()
        inputRef.current?.focus()
        return
      }

      const esCaracter = e.key.length === 1 && e.key !== " "
      if (!esCaracter || e.ctrlKey || e.altKey || e.metaKey) return
      if (esCampoEditable(e.target) || hayVentanaAbierta()) return

      e.preventDefault()
      inputRef.current?.focus()
      setBusqueda((actual) => actual + e.key)
    }
    window.addEventListener("keydown", manejarTeclaGlobal)
    return () => window.removeEventListener("keydown", manejarTeclaGlobal)
  }, [])

  useEffect(() => {
    const manejarClickAfuera = (event: MouseEvent) => {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(event.target as Node)
      ) {
        setEstaAbierto(false)
      }
    }
    document.addEventListener("mousedown", manejarClickAfuera)
    return () => document.removeEventListener("mousedown", manejarClickAfuera)
  }, [])

  useEffect(() => {
    if (resultados.length > 0) {
      setEstaAbierto(true)
      setIndiceSeleccionado(0)
    } else {
      setEstaAbierto(false)
    }
  }, [resultados])

  const enfocarBuscador = () => {
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  // Con "termino" solo se limpia si el texto no cambió mientras se buscaba (lecturas seguidas del lector)
  const limpiarBusqueda = (termino?: string) => {
    setBusqueda((actual) => (termino === undefined || actual.trim() === termino ? "" : actual))
    setEstaAbierto(false)
    enfocarBuscador()
  }

  const agregarAlCarrito = (producto: ProductoBuscadoType, termino?: string) => {
    if (producto.stock <= 0) {
      toast.error("Producto sin stock")
      return
    }
    if (producto.precio_venta == null || producto.precio_venta === 0) {
      toast.error("Producto sin precio de venta")
      return
    }

    const permiteDecimales = producto.unidad?.permite_decimales;
    if (permiteDecimales === true ) {
      setProductoAConfigurar(producto);
      setEstaAbierto(false);
      return;
    }

    agregarProductoAlCarrito(producto)
    limpiarBusqueda(termino)
  }

  // El lector de códigos escribe el código y presiona Enter de inmediato, antes de que termine la búsqueda normal
  const buscarYAgregar = async (termino: string) => {
    setBuscandoCodigo(true)
    try {
      const encontrados = normalizarResultados(
        await queryClient.fetchQuery({
          queryKey: ["productos-select", termino],
          queryFn: () => listarSelectProductos(termino),
        })
      )
      const exacto = encontrados.find((producto) => producto.codigo_barras === termino)
      const elegido = exacto ?? (encontrados.length === 1 ? encontrados[0] : null)

      if (elegido) {
        agregarAlCarrito(elegido, termino)
      } else if (encontrados.length === 0) {
        toast.error(`No se encontró ningún producto con "${termino}"`)
        inputRef.current?.select()
      } else {
        setEstaAbierto(true)
      }
    } catch {
      toast.error("No se pudo buscar el producto")
    } finally {
      setBuscandoCodigo(false)
    }
  }

  const cerrarConfiguracion = () => {
    setProductoAConfigurar(null)
    enfocarBuscador()
  }

  const manejarTeclado = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      const termino = busqueda.trim()
      if (!termino || buscandoCodigo) return

      const resultadosAlDia = estaAbierto && resultados.length > 0 && busquedaDebounce.trim() === termino
      if (resultadosAlDia) agregarAlCarrito(resultados[indiceSeleccionado], termino)
      else void buscarYAgregar(termino)
      return
    }

    if (e.key === "Escape") {
      if (estaAbierto) setEstaAbierto(false)
      else setBusqueda("")
      return
    }

    if (!estaAbierto || resultados.length === 0) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setIndiceSeleccionado((prev) =>
        prev < resultados.length - 1 ? prev + 1 : prev
      )
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setIndiceSeleccionado((prev) => (prev > 0 ? prev - 1 : prev))
    }
  }

  return {
    estado: {
      busqueda,
      resultados,
      estaAbierto,
      estaCargando: estaCargando || buscandoCodigo,
      indiceSeleccionado,
      productoAConfigurar,
    },
    modificadores: {
      setBusqueda,
      setEstaAbierto,
      setIndiceSeleccionado,
      setProductoAConfigurar,
    },
    referencias: {
      contenedorRef,
      inputRef,
    },
    funciones: {
      agregarAlCarrito,
      manejarTeclado,
      limpiarBusqueda,
      cerrarConfiguracion,
    },
  }
}
