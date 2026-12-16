package mx.agua.backend.service;

import jakarta.transaction.Transactional;
import mx.agua.backend.dto.request.CrearPedidoRequest;
import mx.agua.backend.dto.request.DetallePedidoRequest;
import mx.agua.backend.model.Cliente;
import mx.agua.backend.model.DetallePedido;
import mx.agua.backend.model.Pedido;
import mx.agua.backend.model.PedidoEstado;
import mx.agua.backend.model.Producto;
import mx.agua.backend.repository.ClienteRepository;
import mx.agua.backend.repository.PedidoRepository;
import mx.agua.backend.repository.ProductoRepository;
import mx.agua.backend.repository.PedidoEliminadoRepository;
import mx.agua.backend.repository.IncidenciaEntregaRepository;
import mx.agua.backend.repository.PagoPedidoRepository;
import mx.agua.backend.model.PedidoEliminado;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class PedidoV2Service {

    private final PedidoRepository pedidoRepository;
    private final ClienteRepository clienteRepository;
    private final ProductoRepository productoRepository;
    private final PedidoEliminadoRepository pedidoEliminadoRepository;
    private final IncidenciaEntregaRepository incidenciaRepository;
    private final PagoPedidoRepository pagoRepository;

    public PedidoV2Service(
            PedidoRepository pedidoRepository,
            ClienteRepository clienteRepository,
            ProductoRepository productoRepository,
            PedidoEliminadoRepository pedidoEliminadoRepository,
            IncidenciaEntregaRepository incidenciaRepository,
            PagoPedidoRepository pagoRepository) {

        this.pedidoRepository = pedidoRepository;
        this.clienteRepository = clienteRepository;
        this.productoRepository = productoRepository;
        this.pedidoEliminadoRepository = pedidoEliminadoRepository;
        this.incidenciaRepository = incidenciaRepository;
        this.pagoRepository = pagoRepository;
    }

    /**
     * Crea un pedido nuevo.
     *
     * Todo pedido nuevo comienza en estado PENDIENTE.
     */
    @Transactional
    public Pedido crearPedido(CrearPedidoRequest request) {

        validarRequest(request);

        Cliente cliente =
                obtenerCliente(request.getClienteId());

        Pedido pedido = new Pedido();

        pedido.setCliente(cliente);
        pedido.setPrioridad(request.getPrioridad());
        pedido.setNotas(request.getNotas());
        pedido.setEstado(PedidoEstado.PENDIENTE);

        calcularDetallesYTotal(
                pedido,
                request
        );

        return pedidoRepository.save(pedido);
    }

    /**
     * Obtiene un pedido por su ID.
     */
    @Transactional
    public Pedido obtenerPedido(Integer id) {

        return pedidoRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Pedido no encontrado"
                        )
                );
    }

    /**
     * Actualiza un pedido.
     *
     * Solo se pueden modificar pedidos PENDIENTES.
     */
    @Transactional
    public Pedido actualizarPedido(
            Integer id,
            CrearPedidoRequest request) {

        validarRequest(request);

        Pedido pedido = obtenerPedido(id);

        validarPedidoPendiente(
                pedido,
                "Solo se pueden modificar pedidos pendientes; los pedidos en ruta, entregados o cancelados conservan su historial."
        );

        Cliente cliente =
                obtenerCliente(request.getClienteId());

        pedido.setCliente(cliente);
        pedido.setPrioridad(request.getPrioridad());
        pedido.setNotas(request.getNotas());

        /*
         * Se reemplazan los detalles completos del pedido.
         *
         * Pedido utiliza orphanRemoval = true, por lo que
         * los detalles anteriores serán eliminados.
         */
        pedido.getDetalles().clear();

        calcularDetallesYTotal(
                pedido,
                request
        );

        return pedidoRepository.save(pedido);
    }

    /**
     * Elimina físicamente solo pedidos pendientes, exclusivamente mediante
     * la ruta protegida para ADMINISTRADOR. Antes conserva una copia de auditoría.
     */
    @Transactional
    public void eliminarPedidoPendiente(Integer id, String username) {
        Pedido pedido = obtenerPedido(id);
        if (pedido.getEstado() != PedidoEstado.PENDIENTE) {
            throw new IllegalStateException("Solo se pueden eliminar pedidos en estado PENDIENTE.");
        }
        if (pedido.getEnvio() != null) {
            throw new IllegalStateException("El pedido está asociado a un envío. Retíralo de la ruta antes de eliminarlo.");
        }
        if (pagoRepository.existsByPedidoId(id)) {
            throw new IllegalStateException("El pedido tiene cobros asociados y no puede eliminarse.");
        }

        PedidoEliminado registro = new PedidoEliminado();
        registro.setPedidoIdOriginal(pedido.getId());
        registro.setClienteNombre(pedido.getCliente() == null ? null : pedido.getCliente().getNombre());
        registro.setTotal(pedido.getTotal());
        registro.setFechaPedido(pedido.getFecha());
        registro.setEliminadoPor(username);
        registro.setDetalleSnapshot(pedido.getDetalles().stream()
                .map(d -> {
                    String producto = "Producto";
                    if (d.getProducto() != null) {
                        producto = d.getProducto().getMarca();
                        if (producto == null || producto.isBlank()) producto = d.getProducto().getNombre();
                    }
                    return producto + " x " + d.getCantidad();
                })
                .collect(java.util.stream.Collectors.joining("; ")));
        pedidoEliminadoRepository.save(registro);

        // Las incidencias permanecen en el historial, pero sin FK al pedido eliminado.
        incidenciaRepository.desvincularPedido(id);
        pedidoRepository.delete(pedido);
    }

    @Transactional(Transactional.TxType.SUPPORTS)
    public java.util.List<PedidoEliminado> listarPedidosEliminados() {
        return pedidoEliminadoRepository.findAllByOrderByEliminadoEnDesc();
    }

    /**
     * Valida los datos básicos de una solicitud.
     */
    private void validarRequest(
            CrearPedidoRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "La información del pedido es obligatoria."
            );
        }

        if (request.getClienteId() == null) {
            throw new IllegalArgumentException(
                    "El cliente es obligatorio."
            );
        }

        if (request.getDetalles() == null
                || request.getDetalles().isEmpty()) {

            throw new IllegalArgumentException(
                    "El pedido debe contener al menos un producto."
            );
        }
    }

    /**
     * Obtiene el cliente asociado al pedido.
     */
    private Cliente obtenerCliente(
            Integer clienteId) {

        return clienteRepository.findById(clienteId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Cliente no encontrado"
                        )
                );
    }

    /**
     * Construye los detalles y calcula el total del pedido.
     */
    private void calcularDetallesYTotal(
            Pedido pedido,
            CrearPedidoRequest request) {

        BigDecimal total = BigDecimal.ZERO;

        for (DetallePedidoRequest item :
                request.getDetalles()) {

            if (item == null) {
                throw new IllegalArgumentException(
                        "Existe un detalle de pedido inválido."
                );
            }

            if (item.getProductoId() == null) {
                throw new IllegalArgumentException(
                        "Cada detalle debe tener un producto."
                );
            }

            if (item.getCantidad() == null
                    || item.getCantidad() <= 0) {

                throw new IllegalArgumentException(
                        "La cantidad debe ser mayor que cero."
                );
            }

            int prestados =
                    item.getPrestados() == null
                            ? 0
                            : item.getPrestados();

            if (prestados < 0) {
                throw new IllegalArgumentException(
                        "Los garrafones prestados no pueden ser negativos."
                );
            }

            if (prestados > item.getCantidad()) {
                throw new IllegalArgumentException(
                        "Los garrafones prestados no pueden superar la cantidad solicitada."
                );
            }

            Producto producto =
                    productoRepository
                            .findById(
                                    item.getProductoId()
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Producto no encontrado: "
                                                    + item.getProductoId()
                                    )
                            );

            BigDecimal subtotal =
                    producto.getPrecio()
                            .multiply(
                                    BigDecimal.valueOf(
                                            item.getCantidad()
                                    )
                            );

            DetallePedido detalle =
                    new DetallePedido();

            detalle.setProducto(producto);
            detalle.setCantidad(
                    item.getCantidad()
            );
            detalle.setPrestados(prestados);
            detalle.setPrecioUnitario(
                    producto.getPrecio()
            );
            detalle.setSubtotal(subtotal);

            pedido.agregarDetalle(detalle);

            total = total.add(subtotal);
        }

        pedido.setTotal(total);
    }

    /**
     * Verifica que un pedido pueda ser modificado
     * o eliminado.
     */
    private void validarPedidoPendiente(
            Pedido pedido,
            String mensaje) {

        if (pedido.getEstado()
                != PedidoEstado.PENDIENTE) {

            throw new IllegalStateException(
                    mensaje
            );
        }
    }
}