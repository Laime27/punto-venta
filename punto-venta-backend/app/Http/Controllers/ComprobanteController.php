<?php

namespace App\Http\Controllers;

use App\Http\Requests\AbonarCreditoRequest;
use App\Http\Requests\AnularComprobanteRequest;
use App\Http\Requests\ComprobanteRequest;
use App\Http\Resources\Comprobante\ComprobanteResource;
use App\Services\Comprobante\ComprobanteAnulacionService;
use App\Services\Comprobante\ComprobanteCreditoService;
use App\Services\Comprobante\ComprobantePostService;
use App\Services\Comprobante\ComprobanteService;
use App\Services\Comprobante\ComprobanteTicketService;
use Illuminate\Http\Request;

class ComprobanteController extends Controller
{
    public function __construct(
        protected ComprobanteService $comprobanteService,
        protected ComprobantePostService $comprobantePostService,
        protected ComprobanteAnulacionService $comprobanteAnulacionService,
        protected ComprobanteCreditoService $comprobanteCreditoService,
        protected ComprobanteTicketService $comprobanteTicketService,
    ) {}

    public function index(Request $request)
    {
        $listado = $this->comprobanteService->listarComprobantes($request);

        return response()->json([
            'metricas' => $listado['metricas'],
            'comprobantes' => ComprobanteResource::paginado($listado['comprobantes']),
        ]);
    }

    public function show($id)
    {
        return response()->json(new ComprobanteResource($this->comprobanteService->mostrar($id)));
    }

    public function ticket($id)
    {
        $pdf = $this->comprobanteTicketService->generar((int) $id);

        return response($pdf, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="ticket-' . $id . '.pdf"',
        ]);
    }

    public function registrarVenta(ComprobanteRequest $request)
    {
        $comprobante = $this->comprobantePostService->registrarVenta($request->validated());

        return response()->json(new ComprobanteResource($comprobante), 201);
    }

    public function anular(AnularComprobanteRequest $request, $id)
    {
        $comprobante = $this->comprobanteAnulacionService->anular($id, $request->motivo_anulacion);

        return response()->json(new ComprobanteResource($comprobante));
    }

    public function abonarCredito(AbonarCreditoRequest $request, $id)
    {
        $this->comprobanteCreditoService->registrarAbono($id, $request->validated());

        return response()->noContent();
    }
}
