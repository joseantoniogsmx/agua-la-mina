package mx.agua.backend.dto.request;

import java.util.List;

public class IniciarRutaRequest {

    private List<Integer> pedidoIds;
    private Integer repartidorId;

    public IniciarRutaRequest() {
    }

    public List<Integer> getPedidoIds() {
        return pedidoIds;
    }

    public void setPedidoIds(List<Integer> pedidoIds) {
        this.pedidoIds = pedidoIds;
    }

    public Integer getRepartidorId() { return repartidorId; }

    public void setRepartidorId(Integer repartidorId) { this.repartidorId = repartidorId; }

}