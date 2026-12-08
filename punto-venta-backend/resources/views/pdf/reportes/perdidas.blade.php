@extends('pdf.reportes.layout')

@section('contenido')
    @php($ind = $datos['indicadores'])

    @include('pdf.reportes.partials.kpis', ['indicadores' => [
        ['titulo' => 'Valor perdido (a costo)', 'valor' => $simbolo . ' ' . number_format($ind['valor_total'], 2), 'tono' => 'negativo'],
        ['titulo' => 'Unidades perdidas', 'valor' => number_format($ind['total_unidades'], 2)],
        ['titulo' => 'Ajustes registrados', 'valor' => $ind['total_ajustes']],
        ['titulo' => 'Productos afectados', 'valor' => $ind['productos_afectados']],
    ]])

    <div class="seccion">Pérdida por tipo de ajuste</div>
    @include('pdf.reportes.partials.barras', ['filas' => $datos['por_tipo'], 'etiqueta' => 'tipo', 'valor' => 'valor', 'color' => '#e34948'])

    <div class="seccion">Detalle de pérdidas</div>
    <table class="tabla">
        <thead>
            <tr>
                <th>Fecha</th>
                <th>Producto</th>
                <th>Tipo</th>
                <th class="num">Unidades</th>
                <th class="num">Costo unit.</th>
                <th class="num">Total perdido</th>
                <th>Observación</th>
            </tr>
        </thead>
        <tbody>
            @forelse($detalle as $fila)
                <tr>
                    <td>{{ \Illuminate\Support\Carbon::parse($fila['fecha'])->format('d/m/Y') }}</td>
                    <td>{{ $fila['nombre'] }}<br><small>{{ $fila['codigo_barras'] }}</small></td>
                    <td>{{ $fila['tipo'] }}</td>
                    <td class="num">{{ number_format($fila['unidades'], 2) }}</td>
                    <td class="num">{{ $simbolo }} {{ number_format($fila['costo_unitario'], 2) }}</td>
                    <td class="num negativo">{{ $simbolo }} {{ number_format($fila['total'], 2) }}</td>
                    <td>{{ $fila['observacion'] }}</td>
                </tr>
            @empty
                <tr><td colspan="7" class="vacio">Sin pérdidas en el periodo.</td></tr>
            @endforelse
        </tbody>
    </table>
@endsection
