package mx.agua.backend.service;

import mx.agua.backend.dto.response.*;
import mx.agua.backend.model.*;
import mx.agua.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;

@Service
public class OperacionPedidoService {
    private static final String CLAVE_PAGOS_PARCIALES = "PAGOS_PARCIALES_HABILITADOS";
    private static final String CLAVE_METODOS_PAGO = "METODOS_PAGO_HABILITADOS";
    private static final List<String> METODOS_DISPONIBLES = List.of("EFECTIVO", "TRANSFERENCIA", "TARJETA", "OTRO");

    private final PedidoRepository pedidoRepository;
    private final UsuarioRepository usuarioRepository;
    private final PagoPedidoRepository pagoRepository;
    private final IncidenciaEntregaRepository incidenciaRepository;
    private final ConfiguracionRepository configuracionRepository;
    private final EnvioRepository envioRepository;
    private final EnvioService envioService;

    public OperacionPedidoService(PedidoRepository pedidoRepository,
                                  UsuarioRepository usuarioRepository,
                                  PagoPedidoRepository pagoRepository,
                                  IncidenciaEntregaRepository incidenciaRepository,
                                  ConfiguracionRepository configuracionRepository,
                                  EnvioRepository envioRepository,
                                  EnvioService envioService) {
        this.pedidoRepository = pedidoRepository;
        this.usuarioRepository = usuarioRepository;
        this.pagoRepository = pagoRepository;
        this.incidenciaRepository = incidenciaRepository;
        this.configuracionRepository = configuracionRepository;
        this.envioRepository = envioRepository;
        this.envioService = envioService;
    }

    @Transactional
    public Pedido cancelarPedido(Integer pedidoId, String motivo, String username) {
        if (motivo == null || motivo.isBlank()) {
            throw new IllegalArgumentException("El motivo de cancelación es obligatorio.");
        }
        Pedido pedido = obtenerPedido(pedidoId);
        if (pedido.getEstado() == PedidoEstado.ENTREGADO) {
            throw new IllegalStateException("No se puede cancelar un pedido que ya fue entregado.");
        }
        if (pedido.getEstado() == PedidoEstado.CANCELADO) {
            throw new IllegalStateException("El pedido ya está cancelado.");
        }
        pedido.setEstado(PedidoEstado.CANCELADO);
        pedido.setMotivoCancelacion(motivo.trim());
        pedido.setFechaCancelacion(LocalDateTime.now());
        pedido.setCanceladoPor(username);
        Pedido cancelado = pedidoRepository.save(pedido);
        if (pedido.getEnvio() != null) envioService.verificarCierreEnvio(pedido.getEnvio().getId());
        return cancelado;
    }

    @Transactional
    public PagoPedidoResponse registrarPago(Integer pedidoId, BigDecimal importe, String metodo, String username) {
        Pedido pedido = obtenerPedido(pedidoId);
        if (pedido.getEstado() != PedidoEstado.ENTREGADO) {
            throw new IllegalStateException("Solo se pueden registrar cobros de pedidos entregados.");
        }
        if (importe == null || importe.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("El importe debe ser mayor que cero.");
        }
        if (metodo == null || metodo.isBlank()) {
            throw new IllegalArgumentException("Selecciona el método de pago.");
        }
        String metodoNormalizado = metodo.trim().toUpperCase();
        if (!metodosPagoHabilitados().contains(metodoNormalizado)) {
            throw new IllegalArgumentException("Ese método de pago no está habilitado por administración.");
        }
        BigDecimal pagado = pagoRepository.totalPagado(pedidoId);
        BigDecimal saldo = pedido.getTotal().subtract(pagado);
        if (importe.compareTo(saldo) > 0) {
            throw new IllegalArgumentException("El importe supera el saldo pendiente de $" + saldo.toPlainString() + ".");
        }
        boolean parciales = pagosParcialesHabilitados();
        if (importe.compareTo(saldo) < 0 && !parciales) {
            throw new IllegalStateException("Los abonos y pagos parciales están deshabilitados. Habilítalos desde administración para utilizarlos.");
        }
        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("No se encontró el usuario de la sesión."));
        PagoPedido pago = new PagoPedido();
        pago.setPedido(pedido);
        pago.setImporte(importe);
        pago.setMetodo(metodoNormalizado);
        pago.setRegistradoPor(usuario);
        return convertirPago(pagoRepository.save(pago));
    }

    @Transactional(readOnly = true)
    public List<PagoPedidoListadoResponse> listarPagos() {
        return convertirListadoPagos(pagoRepository.findAllByOrderByFechaDesc());
    }

    @Transactional(readOnly = true)
    public List<PagoPedidoListadoResponse> listarPagos(LocalDate desde, LocalDate hasta) {
        if (desde == null || hasta == null) {
            throw new IllegalArgumentException("Debes indicar la fecha inicial y final.");
        }
        if (hasta.isBefore(desde)) {
            throw new IllegalArgumentException("La fecha final no puede ser anterior a la inicial.");
        }
        // El límite superior exclusivo incluye todos los cobros del último día.
        LocalDateTime inicio = desde.atStartOfDay();
        LocalDateTime finExclusivo = hasta.plusDays(1).atStartOfDay();
        return convertirListadoPagos(
                pagoRepository.findByFechaGreaterThanEqualAndFechaLessThanOrderByFechaDesc(inicio, finExclusivo)
        );
    }

    private List<PagoPedidoListadoResponse> convertirListadoPagos(List<PagoPedido> pagos) {
        return pagos.stream()
                .map(pago -> new PagoPedidoListadoResponse(
                        pago.getId(),
                        pago.getPedido().getId(),
                        pago.getPedido().getCliente() == null ? null : pago.getPedido().getCliente().getNombre(),
                        pago.getPedido().getTotal(),
                        pago.getImporte(),
                        pago.getMetodo(),
                        pago.getFecha(),
                        pago.getRegistradoPor() == null ? null : pago.getRegistradoPor().getNombre()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public ResumenPagosPedidoResponse obtenerPagos(Integer pedidoId) {
        Pedido pedido = obtenerPedido(pedidoId);
        List<PagoPedidoResponse> pagos = pagoRepository.findByPedidoIdOrderByFechaAsc(pedidoId)
                .stream().map(this::convertirPago).toList();
        BigDecimal totalPagado = pagoRepository.totalPagado(pedidoId);
        BigDecimal saldo = pedido.getTotal().subtract(totalPagado).max(BigDecimal.ZERO);
        return new ResumenPagosPedidoResponse(pedidoId, pedido.getTotal(), totalPagado, saldo,
                pagosParcialesHabilitados(), pagos);
    }

    @Transactional
    public IncidenciaEntregaResponse registrarIncidencia(Integer pedidoId, Integer envioId,
                                                         String tipo, String descripcion, String username) {
        if ((pedidoId == null && envioId == null) || (pedidoId != null && envioId != null)) {
            throw new IllegalArgumentException("La incidencia debe asociarse a un pedido o a un envío, no a ambos.");
        }
        if (tipo == null || tipo.isBlank() || descripcion == null || descripcion.isBlank()) {
            throw new IllegalArgumentException("El tipo y la descripción de la incidencia son obligatorios.");
        }
        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("No se encontró el usuario de la sesión."));
        IncidenciaEntrega incidencia = new IncidenciaEntrega();
        if (pedidoId != null) incidencia.setPedido(obtenerPedido(pedidoId));
        if (envioId != null) {
            Envio envio = obtenerEnvio(envioId);
            incidencia.setEnvio(envio);
        }
        incidencia.setTipo(tipo.trim().toUpperCase());
        incidencia.setDescripcion(descripcion.trim());
        incidencia.setRegistradoPor(usuario);
        return convertirIncidencia(incidenciaRepository.save(incidencia));
    }

    @Transactional(readOnly = true)
    public List<IncidenciaEntregaResponse> listarIncidencias() {
        return incidenciaRepository.findAllByOrderByFechaDesc().stream().map(this::convertirIncidencia).toList();
    }

    @Transactional(readOnly = true)
    public List<IncidenciaEntregaResponse> listarIncidenciasPedido(Integer pedidoId) {
        obtenerPedido(pedidoId);
        return incidenciaRepository.findByPedidoIdOrderByFechaDesc(pedidoId).stream().map(this::convertirIncidencia).toList();
    }

    @Transactional
    public boolean configurarPagosParciales(boolean habilitados) {
        Configuracion setting = configuracionRepository.findById(CLAVE_PAGOS_PARCIALES).orElseGet(Configuracion::new);
        setting.setClave(CLAVE_PAGOS_PARCIALES);
        setting.setValor(Boolean.toString(habilitados));
        configuracionRepository.save(setting);
        return habilitados;
    }

    @Transactional(readOnly = true)
    public boolean pagosParcialesHabilitados() {
        return configuracionRepository.findById(CLAVE_PAGOS_PARCIALES)
                .map(Configuracion::getValor)
                .map(Boolean::parseBoolean)
                .orElse(false);
    }



    @Transactional(readOnly = true)
    public List<String> metodosPagoHabilitados() {
        return configuracionRepository.findById(CLAVE_METODOS_PAGO)
                .map(Configuracion::getValor)
                .filter(valor -> valor != null && !valor.isBlank())
                .map(valor -> valor.lines().flatMap(linea -> java.util.Arrays.stream(linea.split(",")))
                        .map(String::trim).filter(METODOS_DISPONIBLES::contains).distinct().toList())
                .filter(metodos -> metodos.contains("EFECTIVO"))
                .orElse(List.of("EFECTIVO"));
    }

    @Transactional
    public List<String> configurarMetodosPago(List<String> metodos) {
        if (metodos == null) throw new IllegalArgumentException("Debes indicar los métodos de pago habilitados.");
        List<String> normalizados = metodos.stream().filter(java.util.Objects::nonNull)
                .map(m -> m.trim().toUpperCase()).distinct().toList();
        if (!normalizados.contains("EFECTIVO")) {
            throw new IllegalArgumentException("El efectivo debe permanecer habilitado.");
        }
        if (!METODOS_DISPONIBLES.containsAll(normalizados)) {
            throw new IllegalArgumentException("Se recibió un método de pago no reconocido.");
        }
        Configuracion setting = configuracionRepository.findById(CLAVE_METODOS_PAGO).orElseGet(Configuracion::new);
        setting.setClave(CLAVE_METODOS_PAGO);
        setting.setValor(String.join(",", normalizados));
        configuracionRepository.save(setting);
        return normalizados;
    }

    private static final String ALERTA_META = "ALARMA_META_DIARIA_HABILITADA";
    private static final String ALERTA_SIN_RUTA = "ALARMA_PEDIDO_SIN_RUTA_HABILITADA";
    private static final String MINUTOS_SIN_RUTA = "MINUTOS_PEDIDO_SIN_RUTA";

    @Transactional(readOnly = true)
    public java.util.Map<String, Object> obtenerConfiguracionAlertas() {
        boolean meta = configuracionRepository.findById(ALERTA_META).map(Configuracion::getValor).map(Boolean::parseBoolean).orElse(false);
        boolean sinRuta = configuracionRepository.findById(ALERTA_SIN_RUTA).map(Configuracion::getValor).map(Boolean::parseBoolean).orElse(false);
        int minutos = configuracionRepository.findById(MINUTOS_SIN_RUTA).map(Configuracion::getValor).map(v -> {
            try { return Integer.parseInt(v); } catch (NumberFormatException ex) { return 10; }
        }).orElse(10);
        return java.util.Map.of("alarmaMetaDiariaHabilitada", meta,
                "alarmaPedidoSinRutaHabilitada", sinRuta, "minutosPedidoSinRuta", minutos);
    }

    @Transactional
    public java.util.Map<String, Object> configurarAlertas(java.util.Map<String, Object> body) {
        if (body == null) throw new IllegalArgumentException("No se recibió la configuración.");
        Object metaObj = body.get("alarmaMetaDiariaHabilitada");
        Object rutaObj = body.get("alarmaPedidoSinRutaHabilitada");
        Object minutosObj = body.get("minutosPedidoSinRuta");
        if (!(metaObj instanceof Boolean) || !(rutaObj instanceof Boolean))
            throw new IllegalArgumentException("Indica si cada alarma estará habilitada o deshabilitada.");
        int minutos;
        try { minutos = Integer.parseInt(String.valueOf(minutosObj)); }
        catch (Exception ex) { throw new IllegalArgumentException("El tiempo debe ser un número entero de minutos."); }
        if (minutos < 1 || minutos > 240) throw new IllegalArgumentException("El tiempo debe estar entre 1 y 240 minutos.");
        guardarConfiguracion(ALERTA_META, metaObj.toString());
        guardarConfiguracion(ALERTA_SIN_RUTA, rutaObj.toString());
        guardarConfiguracion(MINUTOS_SIN_RUTA, Integer.toString(minutos));
        return obtenerConfiguracionAlertas();
    }

    private void guardarConfiguracion(String clave, String valor) {
        Configuracion setting = configuracionRepository.findById(clave).orElseGet(Configuracion::new);
        setting.setClave(clave);
        setting.setValor(valor);
        configuracionRepository.save(setting);
    }

    @Transactional(readOnly = true)
    public boolean repartidorTienePedido(Integer pedidoId, String username) {
        Pedido pedido = obtenerPedido(pedidoId);
        return pedido.getEnvio() != null && pedido.getEnvio().getRepartidor() != null
                && username.equals(pedido.getEnvio().getRepartidor().getUsername());
    }

    @Transactional(readOnly = true)
    public boolean repartidorTieneEnvio(Integer envioId, String username) {
        Envio envio = obtenerEnvio(envioId);
        return envio.getRepartidor() != null && username.equals(envio.getRepartidor().getUsername());
    }

    private Pedido obtenerPedido(Integer id) {
        return pedidoRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado."));
    }

    private Envio obtenerEnvio(Integer id) {
        return envioRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Envío no encontrado."));
    }

    private PagoPedidoResponse convertirPago(PagoPedido pago) {
        return new PagoPedidoResponse(pago.getId(), pago.getImporte(), pago.getMetodo(), pago.getFecha(),
                pago.getRegistradoPor() == null ? null : pago.getRegistradoPor().getNombre());
    }

    private IncidenciaEntregaResponse convertirIncidencia(IncidenciaEntrega i) {
        return new IncidenciaEntregaResponse(i.getId(), i.getPedido() == null ? null : i.getPedido().getId(),
                i.getEnvio() == null ? null : i.getEnvio().getId(), i.getTipo(), i.getDescripcion(), i.getFecha(),
                i.getEstado(), i.getRegistradoPor() == null ? null : i.getRegistradoPor().getNombre());
    }
}
