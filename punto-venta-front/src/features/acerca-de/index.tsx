import {
  ArrowLeftRight,
  BarChart3,
  DatabaseBackup,
  FileText,
  Mail,
  Package,
  Phone,
  Printer,
  Receipt,
  ScanBarcode,
  ShieldCheck,
  ShoppingCart,
  Users,
  Vault,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import { useLicencia } from "@/features/licencia/hooks/useLicencia";

const CORREO_CONTACTO = "ce27.laime@gmail.com";
const TELEFONOS_CONTACTO = ["995 305 303", "967 606 021"];

interface ModuloType {
  icono: LucideIcon;
  nombre: string;
  descripcion: string;
}

const MODULOS: ModuloType[] = [
  { icono: ScanBarcode, nombre: "Punto de venta", descripcion: "Vende rápido con lector de código de barras, múltiples métodos de pago y ventas al crédito." },
  { icono: Package, nombre: "Inventario", descripcion: "Productos, categorías, unidades, stock mínimo y ajustes de inventario." },
  { icono: ArrowLeftRight, nombre: "Kardex", descripcion: "Historial de entradas y salidas de cada producto con su saldo." },
  { icono: BarChart3, nombre: "Reportes", descripcion: "Ventas, productos, cuentas por cobrar, inventario y pérdidas, con exportación a Excel." },
  { icono: Vault, nombre: "Caja", descripcion: "Apertura y cierre de caja con el control de ingresos y egresos." },
  { icono: Receipt, nombre: "Comprobantes y cotizaciones", descripcion: "Emite comprobantes, abona deudas y prepara cotizaciones para tus clientes." },
  { icono: ShoppingCart, nombre: "Compras", descripcion: "Órdenes de compra a proveedores con recepción de mercadería." },
  { icono: Users, nombre: "Clientes y proveedores", descripcion: "Directorio con importación desde Excel." },
  { icono: Printer, nombre: "Impresión de tickets", descripcion: "Imprime tickets en impresoras térmicas de 58 y 80 mm." },
  { icono: ShieldCheck, nombre: "Usuarios y permisos", descripcion: "Roles personalizados para controlar qué puede hacer cada persona." },
  { icono: DatabaseBackup, nombre: "Copia de seguridad", descripcion: "Descarga toda la información del negocio cuando quieras." },
  { icono: FileText, nombre: "Funciona sin internet", descripcion: "Tus datos están en tu propia computadora, sin depender de la conexión." },
];

export default function AcercaDe() {
  const { activada, enPrueba, tiempoRestante } = useLicencia();

  return (
    <div className="space-y-6 p-6">
      <EncabezadoPagina
        titulo="Acerca de Punto de Venta"
        descripcion="Un sistema simple para controlar las ventas, el inventario y la caja de tu negocio."
        etiquetas={
          <>
            {activada && <Badge>Licencia activada</Badge>}
            {enPrueba && <Badge variant="outline">Versión de prueba · quedan {tiempoRestante}</Badge>}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULOS.map(({ icono: Icono, nombre, descripcion }) => (
          <Card key={nombre}>
            <CardContent className="flex items-start gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icono className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-semibold">{nombre}</h2>
                <p className="text-sm text-muted-foreground">{descripcion}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="max-w-2xl">
        <CardContent className="space-y-4 p-6">
          <div className="space-y-1">
            <h2 className="font-semibold">Contacto</h2>
            <p className="text-sm text-muted-foreground">
              Escríbenos para soporte, para obtener tu código de activación o si necesitas una función nueva.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <a href={`mailto:${CORREO_CONTACTO}`} className="flex items-center gap-2 hover:underline">
              <Mail className="h-4 w-4 text-primary" />
              {CORREO_CONTACTO}
            </a>
            {TELEFONOS_CONTACTO.map((telefono) => (
              <a key={telefono} href={`tel:${telefono.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:underline">
                <Phone className="h-4 w-4 text-primary" />
                {telefono}
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
