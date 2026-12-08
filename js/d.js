function open_nav_header_restaurant_collapse() {
    {
        const abrirNavar = document.getElementById("open-nav-header-restaurant-collapse-navbar-sp-main");
        abrirNavar.style.width = ("100%");
    }
}

function nav_header_restaurant_collapse_navbar_sp_li_a_close_button() {
    {
        const cerrarNavar = document.getElementById("open-nav-header-restaurant-collapse-navbar-sp-main");
        cerrarNavar.style.width = ("0");
    }
}

function mi_carrito() {
    {
        const anchoCarrito = document.getElementById('nav-header-restaurant-mi-carrito-container');
        const bloqueCarrito = document.getElementById('nav-header-restaurant-mi-carrito-container');
        anchoCarrito.style.width = ('35%');
        bloqueCarrito.style.display = ('block');
    }
}

function mi_carrito_sp() {
    {
        const anchoCarrito = document.getElementById('nav-header-restaurant-mi-carrito-container');
        const bloqueCarrito = document.getElementById('nav-header-restaurant-mi-carrito-container');
        anchoCarrito.style.width = ('100%');
        bloqueCarrito.style.display = ('block');
    }
}

function cerrar_carrito() {
    {
        const closeCarrito = document.getElementById('nav-header-restaurant-mi-carrito-container');
        closeCarrito.style.width = ('0');
    }
}


{
    const botones = document.querySelectorAll("[data-filtro]");
    const tarjetas = document.querySelectorAll("[data-categoria]");

    botones.forEach(function (boton) {
        boton.addEventListener("click", function () {
            const filtro = boton.dataset.filtro;
            botones.forEach(function (b) { b.classList.remove("active"); });
            boton.classList.add("active");
            tarjetas.forEach(function (t) {
                const mostrar = filtro === "Todos" || t.dataset.categoria === filtro;
                t.classList.toggle("d-none", !mostrar);
            });
        });
    });
}




{
    // js/pedido.js · «Mi pedido» (se carga en las cuatro páginas)
    const CLAVE_PEDIDO = "aroma_pedido";
    let pedido = cargarPedido();            // lista de { id, nombre, precio, cantidad }

    function moneda(valor) {
        return "$" + valor.toLocaleString("es-CO");   // 32000 -> $32.000
    }

    // ---------- Datos: leer y guardar en el navegador ----------
    function cargarPedido() {
        try {
            return JSON.parse(localStorage.getItem(CLAVE_PEDIDO)) || [];
        } catch (error) {
            return [];                           // sin almacenamiento o datos dañados
        }
    }
    function guardarPedido() {
        try {
            localStorage.setItem(CLAVE_PEDIDO, JSON.stringify(pedido));
        } catch (error) { /* modo privado: el pedido vive solo en esta página */ }
    }

    // ---------- Operaciones del pedido ----------
    function agregar(producto) {
        const existente = pedido.find(function (p) { return p.id === producto.id; });
        if (existente) {
            existente.cantidad += 1;
        } else {
            pedido.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
        }
        actualizar();
        anunciar(producto.nombre + " agregado. Tu pedido tiene " + unidades() + " unidades.");
    }
    function cambiarCantidad(id, cambio) {
        const item = pedido.find(function (p) { return p.id === id; });
        if (!item) { return; }
        item.cantidad += cambio;
        if (item.cantidad <= 0) {
            pedido = pedido.filter(function (p) { return p.id !== id; });
        }
        actualizar();
    }
    function vaciarPedido() {
        pedido = [];
        actualizar();
    }
    function unidades() {
        return pedido.reduce(function (suma, p) { return suma + p.cantidad; }, 0);
    }
    function totalPedido() {
        return pedido.reduce(function (suma, p) { return suma + p.precio * p.cantidad; }, 0);
    }
    function resumenPedido() {
        const lineas = pedido.map(function (p) {
            return p.cantidad + " × " + p.nombre + " — " + moneda(p.precio * p.cantidad);
        });
        return "Quiero hacer este pedido:\n" + lineas.join("\n") + "\nTotal: " + moneda(totalPedido());
    }

    // ---------- Pantalla ----------
    function prepararBotonPedido() {
        const botonCarrito = document.querySelector(".nav-header-restaurant-links-a-button-carrito");
        if (!botonCarrito) { return; }
        if (!document.getElementById("contador")) {
            botonCarrito.insertAdjacentHTML("beforeend", ' (<span id="contador">0</span>)');
        }
        botonCarrito.addEventListener("click", function () {
            abrir_panel_pedido();
        });
    }

    function prepararContenidoPanel() {
        const panel = document.getElementById("nav-header-restaurant-mi-carrito-container");
        if (!panel) { return; }

        const botonCerrar = panel.querySelector(".nav-header-restaurant-mi-carrito-close-button");
        if (botonCerrar) {
            botonCerrar.addEventListener("click", function () {
                cerrar_panel_pedido();
            });
        }

        if (!document.getElementById("pedido-lista")) {
            panel.insertAdjacentHTML("beforeend", `
      <div class="nav-header-restaurant-mi-carrito-body">
        <div class="nav-header-restaurant-mi-carrito-column"><p id="pedido-vacio">Aún no has agregado productos.</p>
        <ul class="pedido-lista-carrito" id="pedido-lista"></ul> 
        </div>
        <div class="nav-header-restaurant-mi-carrito-column-buttons">
          <p class="pedido-total-carrito"><span>Total</span><strong id="pedido-total">$0</strong></p>
          <div class="section-menu-del-dia-container-display-column-buttons-js">
            <a href="../html/pedido.html" id="pedido-enviar"  class="section-menu-del-dia-container-display-column-description-button-js">Enviar pedido</a>
            <button type="button" data-accion="vaciar" class="section-menu-del-dia-container-display-column-description-button-vaciar-js">Vaciar pedido</button>
          </div>
        </div>
      </div>`);
        }

        if (!document.getElementById("anuncio")) {
            document.body.insertAdjacentHTML("beforeend", `<div id="anuncio" role="status" aria-live="polite" style="position:absolute;left:-9999px;"></div>`);
        }
    }

    function abrir_panel_pedido() {
        const panel = document.getElementById("nav-header-restaurant-mi-carrito-container");
        if (!panel) { return; }
        dibujarPedido();
        panel.style.width = "35%";
    }

    function cerrar_panel_pedido() {
        const panel = document.getElementById("nav-header-restaurant-mi-carrito-container");
        if (!panel) { return; }
        panel.style.width = "0%";
    }

    function dibujarPedido() {
        const lista = document.getElementById("pedido-lista");
        if (!lista) { return; }

        lista.innerHTML = pedido.map(function (p) {
            return `<li class="nav-header-restaurant-mi-carrito-item">
      <div>
        <div class="nav-header-restaurant-mi-carrito-item-nombre">${p.nombre}</div>
        <div class="nav-header-restaurant-mi-carrito-item-unitario">${moneda(p.precio)} c/u</div>
      </div>
      <div role="group" aria-label="Cantidad de ${p.nombre}">
        <button type="button" data-accion="menos" class="data-accion-agregar-quitar-producto" data-id="${p.id}" aria-label="Quitar una unidad de ${p.nombre}">−</button>
        <span>${p.cantidad}</span>
        <button type="button" data-accion="mas" class="data-accion-agregar-quitar-producto" data-id="${p.id}" aria-label="Agregar una unidad de ${p.nombre}">+</button>
      </div>
      <div class="nav-header-restaurant-mi-carrito-item-subtotal">${moneda(p.precio * p.cantidad)}</div>
    </li>`;
        }).join("");

        const vacio = document.getElementById("pedido-vacio");
        if (vacio) {
            vacio.style.display = pedido.length > 0 ? "none" : "block";
        }

        const totalEl = document.getElementById("pedido-total");
        if (totalEl) {
            totalEl.textContent = moneda(totalPedido());
        }

        const enviar = document.getElementById("pedido-enviar");
        if (enviar) {
            enviar.style.pointerEvents = pedido.length === 0 ? "none" : "auto";
            enviar.style.opacity = pedido.length === 0 ? "0.5" : "1";
            enviar.setAttribute("aria-disabled", pedido.length === 0 ? "true" : "false");
        }
    }

    function dibujarContador() {
        const contador = document.getElementById("contador");
        if (contador) {
            contador.textContent = unidades();
        }
    }

    function anunciar(mensaje) {
        const anuncio = document.getElementById("anuncio");
        if (anuncio) {
            anuncio.textContent = mensaje;
        }
    }

    function actualizar() {
        guardarPedido();
        dibujarContador();
        dibujarPedido();
    }

    // ---------- Eventos: un solo oyente para todos los botones ----------
    document.addEventListener("click", function (evento) {
        const boton = evento.target.closest("[data-accion]");
        if (!boton) { return; }
        const accion = boton.dataset.accion;
        if (accion === "agregar") {
            evento.preventDefault();
            const origen = boton.closest("[data-id]");          // la tarjeta o la ventana modal
            if (!origen) { return; }
            agregar({
                id: origen.dataset.id,
                nombre: origen.dataset.nombre,
                precio: Number(origen.dataset.precio)
            });
        } else if (accion === "mas") {
            cambiarCantidad(boton.dataset.id, 1);
        } else if (accion === "menos") {
            cambiarCantidad(boton.dataset.id, -1);
        } else if (accion === "vaciar") {
            vaciarPedido();
        }
    });

    prepararBotonPedido();
    prepararContenidoPanel();
    actualizar();
}
