import { useEffect, useMemo, useState } from "react";
import { obtenerProductos } from "../services/productoService";
import "../styles/Facturacion.css";
import { crearVenta } from "../services/ventaService";

function Facturacion() {
  const [productos, setProductos] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [detalleFactura, setDetalleFactura] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [clienteNombre, setClienteNombre] = useState("Cliente General");
  const [metodoPago, setMetodoPago] = useState("CONTADO");

  const cargarProductos = async () => {
    try {
      setCargando(true);
      const data = await obtenerProductos();
      setProductos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar productos:", error);
      alert("No se pudieron cargar los productos");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const productoActual = productos.find((p) => p._id === productoSeleccionado);

  const agregarProducto = () => {
    if (!productoSeleccionado) {
      alert("Selecciona un producto");
      return;
    }

    if (!cantidad || Number(cantidad) <= 0) {
      alert("Ingresa una cantidad válida");
      return;
    }

    const producto = productos.find((p) => p._id === productoSeleccionado);

    if (!producto) {
      alert("Producto no encontrado");
      return;
    }

    const cantidadNumero = Number(cantidad);

    if (cantidadNumero > producto.stock) {
      alert("La cantidad excede el stock disponible");
      return;
    }

    const existeEnDetalle = detalleFactura.find(
      (item) => item._id === producto._id
    );

    if (existeEnDetalle) {
      const nuevaLista = detalleFactura.map((item) => {
        if (item._id === producto._id) {
          const nuevaCantidad = item.cantidad + cantidadNumero;

          if (nuevaCantidad > producto.stock) {
            alert("La cantidad total excede el stock disponible");
            return item;
          }

          return {
            ...item,
            cantidad: nuevaCantidad,
            subtotal: nuevaCantidad * item.precio,
          };
        }
        return item;
      });

      setDetalleFactura(nuevaLista);
    } else {
      const nuevoItem = {
        _id: producto._id,
        nombre: producto.nombre,
        codigo: producto.codigo,
        precio: producto.precio,
        cantidad: cantidadNumero,
        subtotal: producto.precio * cantidadNumero,
      };

      setDetalleFactura([...detalleFactura, nuevoItem]);
    }

    setProductoSeleccionado("");
    setCantidad(1);
  };

  const eliminarItem = (id) => {
    const nuevaLista = detalleFactura.filter((item) => item._id !== id);
    setDetalleFactura(nuevaLista);
  };

  const cambiarCantidadItem = (id, nuevaCantidad) => {
    const cantidadNumero = Number(nuevaCantidad);

    if (cantidadNumero <= 0) return;

    const productoBase = productos.find((p) => p._id === id);
    if (!productoBase) return;

    if (cantidadNumero > productoBase.stock) {
      alert("La cantidad excede el stock disponible");
      return;
    }

    const nuevaLista = detalleFactura.map((item) =>
      item._id === id
        ? {
            ...item,
            cantidad: cantidadNumero,
            subtotal: item.precio * cantidadNumero,
          }
        : item
    );

    setDetalleFactura(nuevaLista);
  };

  const totalFactura = useMemo(() => {
    return detalleFactura.reduce((acc, item) => acc + item.subtotal, 0);
  }, [detalleFactura]);

  const totalItems = useMemo(() => {
    return detalleFactura.reduce((acc, item) => acc + item.cantidad, 0);
  }, [detalleFactura]);

  const guardarFactura = async () => {
    try {
      if (detalleFactura.length === 0) {
        alert("No hay productos en la factura");
        return;
      }

      if (!clienteNombre.trim()) {
        alert("Ingresa el nombre del cliente");
        return;
      }

      const numeroFactura = `FAC-${Date.now()}`;

      const payload = {
        numeroFactura,
        clienteNombre: clienteNombre.trim(),
        items: detalleFactura.map((item) => ({
          producto: item._id,
          nombre: item.nombre,
          codigo: item.codigo,
          precio: item.precio,
          cantidad: item.cantidad,
          subtotal: item.subtotal,
        })),
        subtotal: totalFactura,
        total: totalFactura,
        metodoPago,
        estado: metodoPago === "CREDITO" ? "PENDIENTE" : "PAGADA",
      };

      const respuesta = await crearVenta(payload);

      alert(respuesta.mensaje || "Factura guardada correctamente");

      setDetalleFactura([]);
      setProductoSeleccionado("");
      setCantidad(1);
      setClienteNombre("Cliente General");
      setMetodoPago("CONTADO");

      await cargarProductos();
    } catch (error) {
      console.error("Error al guardar factura:", error);
      console.error("Respuesta backend:", error.response?.data);
      alert(error.response?.data?.mensaje || "No se pudo guardar la factura");
    }
  };

  const formatearLempiras = (valor) => {
    return Number(valor).toLocaleString("es-HN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="facturacion-page">
      <div className="facturacion-header">
        <div>
          <h1>Facturación</h1>
          <p>Agrega productos, controla cantidades y genera el detalle de venta.</p>
        </div>

        <div className="facturacion-resumen">
          <div className="resumen-card">
            <span>Total productos</span>
            <strong>{detalleFactura.length}</strong>
          </div>
          <div className="resumen-card">
            <span>Unidades</span>
            <strong>{totalItems}</strong>
          </div>
          <div className="resumen-card total-card">
            <span>Total factura</span>
            <strong>L. {formatearLempiras(totalFactura)}</strong>
          </div>
        </div>
      </div>

      <div className="facturacion-grid">
        <div className="fact-card">
          <div className="card-title">
            <h2>Datos de la factura</h2>
            <p>Completa los datos del cliente y del método de pago.</p>
          </div>

          <div className="form-group">
            <label>Nombre del cliente</label>
            <input
              type="text"
              value={clienteNombre}
              onChange={(e) => setClienteNombre(e.target.value)}
              placeholder="Ingrese el nombre del cliente"
            />
          </div>

          <div className="form-group">
            <label>Método de pago</label>
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
            >
              <option value="CONTADO">CONTADO</option>
              <option value="CREDITO">CREDITO</option>
            </select>
          </div>

          <div className="card-title" style={{ marginTop: "20px" }}>
            <h2>Agregar productos</h2>
            <p>Selecciona un producto disponible y la cantidad a facturar.</p>
          </div>

          {cargando ? (
            <div className="empty-box">Cargando productos...</div>
          ) : (
            <>
              <div className="form-group">
                <label>Producto</label>
                <select
                  value={productoSeleccionado}
                  onChange={(e) => setProductoSeleccionado(e.target.value)}
                >
                  <option value="">Seleccione un producto</option>
                  {productos
                    .filter(
                      (producto) =>
                        producto.activo !== false && producto.stock > 0
                    )
                    .map((producto) => (
                      <option key={producto._id} value={producto._id}>
                        {producto.nombre} - {producto.codigo} - L.{" "}
                        {formatearLempiras(producto.precio)} - Stock:{" "}
                        {producto.stock}
                      </option>
                    ))}
                </select>
              </div>

              {productoActual && (
                <div className="producto-preview">
                  <div>
                    <span className="preview-label">Producto</span>
                    <strong>{productoActual.nombre}</strong>
                  </div>
                  <div>
                    <span className="preview-label">Código</span>
                    <strong>{productoActual.codigo || "Sin código"}</strong>
                  </div>
                  <div>
                    <span className="preview-label">Precio</span>
                    <strong>L. {formatearLempiras(productoActual.precio)}</strong>
                  </div>
                  <div>
                    <span className="preview-label">Stock</span>
                    <strong>{productoActual.stock}</strong>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Cantidad</label>
                <input
                  type="number"
                  min="1"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                />
              </div>

              <button className="btn-primary" onClick={agregarProducto}>
                Agregar a factura
              </button>
            </>
          )}
        </div>

        <div className="fact-card">
          <div className="card-title">
            <h2>Detalle de factura</h2>
            <p>Modifica cantidades o elimina productos antes de guardar.</p>
          </div>

          {detalleFactura.length === 0 ? (
            <div className="empty-box">
              <p>No hay productos agregados.</p>
              <small>Los productos que agregues aparecerán aquí.</small>
            </div>
          ) : (
            <div className="tabla-wrapper">
              <table className="fact-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Código</th>
                    <th>Precio</th>
                    <th>Cantidad</th>
                    <th>Subtotal</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {detalleFactura.map((item) => (
                    <tr key={item._id}>
                      <td>{item.nombre}</td>
                      <td>{item.codigo}</td>
                      <td>L. {formatearLempiras(item.precio)}</td>
                      <td>
                        <input
                          className="cantidad-input"
                          type="number"
                          min="1"
                          value={item.cantidad}
                          onChange={(e) =>
                            cambiarCantidadItem(item._id, e.target.value)
                          }
                        />
                      </td>
                      <td>L. {formatearLempiras(item.subtotal)}</td>
                      <td>
                        <button
                          className="btn-danger"
                          onClick={() => eliminarItem(item._id)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="fact-footer">
            <div className="fact-total-box">
              <span>Total a pagar</span>
              <strong>L. {formatearLempiras(totalFactura)}</strong>
            </div>

            <button
              className="btn-success"
              onClick={guardarFactura}
              disabled={detalleFactura.length === 0}
            >
              Guardar factura
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Facturacion;