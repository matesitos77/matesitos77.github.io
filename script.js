document.addEventListener("DOMContentLoaded", () => {

  // ======= AGREGAR PRODUCTOS AL CARRITO =======
  const botones = document.querySelectorAll(".producto button");

  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      const producto = btn.parentElement;
      const nombre = producto.querySelector("h3").innerText;
      const precioTexto = producto.querySelector("p:last-of-type").innerText; // Tomamos el último <p> que contiene "Precio: ..."
      const cantidadInput = producto.querySelector("input");
      const cantidad = parseFloat(cantidadInput.value) || 0;

      if (cantidad <= 0) {
        alert("Por favor, ingresa una cantidad válida");
        return;
      }

      // Extraer número del precio, eliminando puntos o comas
      const precio = parseInt(precioTexto.replace(/\D/g, ""));

      const item = {
        nombre,
        cantidad,
        precio,
        total: precio * cantidad
      };

      // Leer carrito desde localStorage
      let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
      carrito.push(item);
      localStorage.setItem("carrito", JSON.stringify(carrito));

      // Mensaje de confirmación
      const mensajeExistente = producto.querySelector(".mensaje-confirmacion");
      if (mensajeExistente) mensajeExistente.remove();

      const mensaje = document.createElement("div");
      mensaje.classList.add("mensaje-confirmacion");
      mensaje.innerHTML = `
        <p><strong>${nombre}</strong> agregado al carrito (${cantidad} kg).</p>
        <p>Ve al carrito para finalizar la compra o añade más productos.</p>
        <a href="carrito.html"><button class="btn-ir-carrito">Ir al carrito</button></a>
      `;
      producto.appendChild(mensaje);
      setTimeout(() => mensaje.remove(), 20000);

      cantidadInput.value = "";
    });
  });

  // ======= MOSTRAR CARRITO EN carrito.html =======
  if (document.title.includes("Carrito")) {
    const lista = document.getElementById("lista-carrito");
    const totalTexto = document.getElementById("total-carrito");
    const facturaDiv = document.getElementById("factura");
    const form = document.getElementById("formulario-compra");
    const carritoSection = document.getElementById("carrito");
    const finalizarSection = document.getElementById("finalizar-compra");

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

    function mostrarCarrito() {
      lista.innerHTML = "";
      let total = 0;

      if (carrito.length === 0) {
        lista.innerHTML = "<p>Tu carrito está vacío.</p>";
        totalTexto.innerHTML = "<strong>Total:</strong> $0 COP";
        return;
      }

      carrito.forEach((item, i) => {
        const p = document.createElement("p");
        p.innerHTML = `
          ${i + 1}. ${item.nombre} — ${item.cantidad} kg — $${item.total.toLocaleString()} COP
          <button class="eliminar" data-index="${i}">❌</button>
        `;
        lista.appendChild(p);
        total += item.total;
      });

      totalTexto.innerHTML = `<strong>Total:</strong> $${total.toLocaleString()} COP`;

      // Botones eliminar
      document.querySelectorAll(".eliminar").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const index = e.target.dataset.index;
          carrito.splice(index, 1);
          localStorage.setItem("carrito", JSON.stringify(carrito));
          mostrarCarrito();
        });
      });
    }

    mostrarCarrito();

    // ======= FACTURA =======
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();

        const nombre = document.getElementById("nombre").value.trim();
        const direccion = document.getElementById("direccion").value.trim();
        const metodo = document.getElementById("metodo").value;

        if (!nombre || !direccion || !metodo) {
          alert("Por favor completa todos los campos.");
          return;
        }

        if (carrito.length === 0) {
          alert("Tu carrito está vacío.");
          return;
        }

        let total = carrito.reduce((sum, item) => sum + item.total, 0);

        let productosHTML = carrito.map((item, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${item.nombre}</td>
            <td>${item.cantidad} kg</td>
            <td>$${item.total.toLocaleString()} COP</td>
          </tr>
        `).join("");

        const tiempoEntrega = metodo === "efectivo" ? "30 minutos" : "15 minutos";

        facturaDiv.innerHTML = `
          <h2>Factura de Compra</h2>
          <p><strong>Cliente:</strong> ${nombre}</p>
          <p><strong>Dirección:</strong> ${direccion}</p>
          <p><strong>Método de pago:</strong> ${metodo === "efectivo" ? "Efectivo (Contra entrega)" : metodo}</p>
          <p><strong>Tiempo estimado de entrega:</strong> ${tiempoEntrega}</p>

          <table border="1" cellpadding="5">
            <thead>
              <tr>
                <th>#</th>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>${productosHTML}</tbody>
          </table>

          <h3>Total a pagar: $${total.toLocaleString()} COP</h3>
          <br>
          <button onclick="window.location.href='index.html'">Volver al inicio</button>
        `;

        carritoSection.style.display = "none";
        finalizarSection.style.display = "none";
        facturaDiv.style.display = "block";

        localStorage.removeItem("carrito");
        carrito = [];
      });
    }
  }
});