import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/errorHandler"

interface OpcionCreada {
  id: number
  nombre: string
}

interface CreacionRapidaConfig<TDatos> {
  crear: (datos: TDatos) => Promise<OpcionCreada>
  consultas: string[]
  mensajeExito: string
  mensajeError: string
  alCrear: (creada: OpcionCreada) => void
}

export function useCreacionRapida<TDatos>({
  crear,
  consultas,
  mensajeExito,
  mensajeError,
  alCrear,
}: CreacionRapidaConfig<TDatos>) {
  const queryClient = useQueryClient()
  const [abierto, setAbierto] = useState(false)
  const [creadas, setCreadas] = useState<OpcionCreada[]>([])

  const { mutateAsync } = useMutation({
    mutationFn: crear,
    onSuccess: (creada) => {
      toast.success(mensajeExito)
      consultas.forEach((consulta) => queryClient.invalidateQueries({ queryKey: [consulta] }))
      setCreadas((anteriores) => [...anteriores, creada])
      alCrear(creada)
      setAbierto(false)
    },
    onError: (error) => toast.error(getErrorMessage(error, mensajeError)),
  })

  const guardar = (datos: TDatos) => mutateAsync(datos).then(() => undefined, () => undefined)

  return {
    abierto,
    abrir: () => setAbierto(true),
    cerrar: () => setAbierto(false),
    guardar,
    creadas,
    ultimaCreada: creadas.at(-1) ?? null,
  }
}
