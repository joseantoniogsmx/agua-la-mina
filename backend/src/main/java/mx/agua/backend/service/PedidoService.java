package mx.agua.backend.service;

import mx.agua.backend.dto.CrearPedidoRequest;
import mx.agua.backend.model.Cliente;
import mx.agua.backend.model.DetallePedido;
import mx.agua.backend.model.Pedido;
import mx.agua.backend.model.PedidoEstado;
import mx.agua.backend.model.Producto;
import mx.agua.backend.repository.ClienteRepository;
import mx.agua.backend.repository.DetallePedidoRepository;
import mx.agua.backend.repository.PedidoRepository;
import mx.agua.backend.repository.ProductoRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final ClienteRepository clienteRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final EnvioService envioService;


    public PedidoService(
            PedidoRepository pedidoRepository,
            ProductoRepository productoRepository,
            ClienteRepository clienteRepository,
            DetallePedidoRepository detallePedidoRepository,
            EnvioService envioService
    ) {
        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository;
        this.clienteRepository = clienteRepository;
        this.detallePedidoRepository = detallePedidoRepository;
        this.envioService = envioService;
    }


    /**
     * Genera una ruta simple:
     * primero pedidos URGENTES y después NORMALES,
     * ambos ordenados por fecha.
     *
     * Este método pertenece al modelo anterior
     * de generación automática de rutas.
     */
    public List<Pedido> generarRuta() {

        List<Pedido> urgentes =
                pedidoRepository.findByEstadoAndPrioridadOrderByFechaAsc(
                        PedidoEstado.PENDIENTE,
                        "URGENTE"
                );

        List<Pedido> normales =
                pedidoRepository.findByEstadoAndPrioridadOrderByFechaAsc(
                        PedidoEstado.PENDIENTE,
                        "NORMAL"
                );

        List<Pedido> ruta = new ArrayList<>();

        ruta.addAll(urgentes);
        ruta.addAll(normales);

        int orden = 1;

        for (Pedido pedido : ruta) {

            pedido.setOrdenRuta(orden++);
            pedido.setEstado(PedidoEstado.EN_RUTA);

            pedidoRepository.save(pedido);
        }

        return ruta;
    }


    /**
     * Crea un nuevo pedido.
     */
    public Pedido crearPedido(
            CrearPedidoRequest request
    ) {

        Cliente cliente = clienteRepository
                .findById(request.getClienteId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Cliente no encontrado"
                        )
                );

        if (Boolean.FALSE.equals(cliente.getActivo())) {
            throw new IllegalStateException(
                    "El cliente está dado de baja y no puede recibir nuevos pedidos."
            );
        }

        Pedido pedido = new Pedido();

        pedido.setCliente(cliente);
        pedido.setPrioridad(request.getPrioridad());
        pedido.setNotas(request.getNotas());

        BigDecimal totalGeneral =
                BigDecimal.ZERO;


        for (var detalleDTO : request.getDetalles()) {

            Producto producto =
                    productoRepository
                            .findById(
                                    detalleDTO.getProductoId()
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Producto no encontrado"
                                    )
                            );

            if (Boolean.FALSE.equals(producto.getActivo())) {
                throw new IllegalStateException(
                        "El producto " + producto.getNombre() + " está desactivado y no puede agregarse a un pedido."
                );
            }

            BigDecimal subtotal =
                    producto.getPrecio()
                            .multiply(
                                    BigDecimal.valueOf(
                                            detalleDTO.getCantidad()
                                    )
                            );


            DetallePedido detalle =
                    new DetallePedido();

            detalle.setPedido(pedido);
            detalle.setProducto(producto);
            detalle.setCantidad(
                    detalleDTO.getCantidad()
            );
            detalle.setPrestados(
                    detalleDTO.getPrestados()
            );
            detalle.setPrecioUnitario(
                    producto.getPrecio()
            );
            detalle.setSubtotal(
                    subtotal
            );


            pedido.agregarDetalle(detalle);


            totalGeneral =
                    totalGeneral.add(subtotal);
        }


        pedido.setTotal(totalGeneral);


        Pedido pedidoGuardado =
                pedidoRepository.save(pedido);


        return pedidoGuardado;
    }


    /**
     * Marca un pedido en ruta como entregado.
     *
     * La transición permitida es:
     *
     * EN_RUTA -> ENTREGADO
     *
     * Después de entregar el pedido se verifica
     * si todos los pedidos de su envío también
     * fueron entregados.
     */
    public Pedido marcarComoEntregado(
            Integer id
    ) {

        Pedido pedido =
                pedidoRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Pedido no encontrado"
                                )
                        );


        if (
                pedido.getEstado()
                        != PedidoEstado.EN_RUTA
        ) {

            throw new IllegalStateException(
                    "El pedido no está en ruta y no puede marcarse como entregado."
            );
        }


        pedido.setEstado(
                PedidoEstado.ENTREGADO
        );


        Pedido pedidoGuardado =
                pedidoRepository.save(pedido);


        /*
         * Si el pedido pertenece a un envío,
         * comprobamos si ese envío ya puede cerrarse.
         */
        if (pedido.getEnvio() != null) {

            envioService.verificarCierreEnvio(
                    pedido.getEnvio().getId()
            );
        }


        return pedidoGuardado;
    }

}