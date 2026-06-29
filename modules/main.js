// --- DATOS DE PRODUCTOS ---
const productos = [
    { id: 1, cat: "pantalones", nombre: "Jean Cargo Pop", precio: 45000, imagenes: ["assets/1000469011~2.png"] },
    { id: 2, cat: "vestidos", nombre: "Vestido Pinky", precio: 32000, imagenes: ["assets/1000469028~2.png", "assets/1000469030~2.png"] },
    { id: 3, cat: "blusa", nombre: "Blusa Brisa", precio: 38000, imagenes: ["assets/1000469026~2.png"] },
    { id: 4, cat: "vestidos", nombre: "Vestido Carmelia", precio: 55000, imagenes: ["assets/1000469088~2.png", "assets/1000469087~2.png"] },
   // { id: 5, cat: "pantalones", nombre: "Jean Wide", precio: 42000, imagenes: ["assets/p3.png"] },
    //{ id: 6, cat: "vestidos", nombre: "Mini Zebra", precio: 29000, imagenes: ["assets/v3.png"] }
];

// Cargar carrito desde LocalStorage
let carrito = JSON.parse(localStorage.getItem('carrito-sublime')) || [];

// --- FUNCIONES CORE ---

function actualizarInterfaz() {
    localStorage.setItem('carrito-sublime', JSON.stringify(carrito));
    const contador = document.getElementById('contador-carrito');
    if (contador) {
        contador.innerText = carrito.reduce((acc, prod) => acc + prod.cantidad, 0);
    }
}

// --- LÓGICA DE CATÁLOGO ---

function renderizarProductos(lista) {
   const contenedor = document.getElementById('contenedor-productos');
    if (!contenedor) return; 
    
    contenedor.innerHTML = "";
    lista.forEach((p) => {
        contenedor.innerHTML += `
            <div class="col-6 col-md-4 col-lg-3">
                <a href="producto.html?id=${p.id}" class="card h-100">
                    <img src="${p.imagenes[0]}" class="card-img-top" alt="${p.nombre}" loading="lazy">
                    <div class="card-body text-center">
                        <h6 class="fw-bold mb-1 text-uppercase">${p.nombre}</h6>
                        <p class="text-primary fw-bold mb-0">$${p.precio.toLocaleString()}</p>
                    </div>
                </a>
            </div>`;
    });
    
    setTimeout(() => {
        document.querySelectorAll('.card').forEach(card => card.classList.add('visible'));
    }, 100);
}

function buscarProducto() {
    const termino = document.getElementById('buscador').value.toLowerCase();
    const filtrados = productos.filter(p => p.nombre.toLowerCase().includes(termino));
    renderizarProductos(filtrados);
}

function filtrar(categoria) {
    const filtrados = categoria === 'todo' ? productos : productos.filter(p => p.cat === categoria);
    renderizarProductos(filtrados);
}

// --- LÓGICA DE DETALLE ---

function renderizarPaginaDetalle() {
    const contenedor = document.getElementById('detalle-contenido');
    if (!contenedor) return;

    const params = new URLSearchParams(window.location.search);
    const idProd = params.get('id');
    const producto = productos.find(p => p.id == idProd);

    if (!producto) {
        contenedor.innerHTML = "<h2 class='text-center w-100'>PRODUCTO NO ENCONTRADO</h2>";
        return;
    }

    const slidesHTML = producto.imagenes.map((img, index) => `
        <div class="carousel-item ${index === 0 ? 'active' : ''}">
            <div class="zoom-container" id="zoom-box-${index}">
                <img src="${img}" class="d-block w-100 img-fluida" alt="${producto.nombre}">
            </div>
        </div>
    `).join('');

    const indicadoresHTML = producto.imagenes.length > 1 ? `
        <div class="carousel-indicators">
            ${producto.imagenes.map((_, index) => `
                <button type="button" data-bs-target="#carouselProducto" data-bs-slide-to="${index}" class="${index === 0 ? 'active' : ''}"></button>
            `).join('')}
        </div>` : '';

    const controlesHTML = producto.imagenes.length > 1 ? `
        <button class="carousel-control-prev" type="button" data-bs-target="#carouselProducto" data-bs-slide="prev">
            <span class="carousel-control-prev-icon bg-dark rounded-circle"></span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#carouselProducto" data-bs-slide="next">
            <span class="carousel-control-next-icon bg-dark rounded-circle"></span>
        </button>` : '';

    contenedor.innerHTML = `
        <div class="col-md-6 mb-4">
            <div id="carouselProducto" class="carousel slide border border-4 border-dark shadow-lg">
                ${indicadoresHTML}
                <div class="carousel-inner">${slidesHTML}</div>
                ${controlesHTML}
            </div>
        </div>
        <div class="col-md-6 d-flex flex-column justify-content-center px-lg-5">
            <h1 class="display-4 fw-bold text-uppercase mb-3">${producto.nombre}</h1>
            <div class="precio-tag mb-4">$${producto.precio.toLocaleString()}</div>
            <label class="fw-bold mb-2">SELECCIONÁ TU TALLE:</label>
            <select id="talle-seleccionado" class="form-select talle-selector mb-4">
                <option value="S">TALLE S</option>
                <option value="M">TALLE M</option>
                <option value="L">TALLE L</option>
            </select>
            <button class="btn btn-agregar w-100" onclick="añadirAlCarrito(${producto.id})">AÑADIR A MI BOLSA 🛍️</button>
        </div>`;
}

// --- GESTIÓN DEL CARRITO ---

function añadirAlCarrito(id) {
    const producto = productos.find(p => p.id === id);
    const talle = document.getElementById('talle-seleccionado')?.value || "Único";
    const existe = carrito.find(item => item.id === id && item.talle === talle);
    
    if (existe) {
        existe.cantidad++;
        existe.subtotal = existe.cantidad * existe.precio;
    } else {
        carrito.push({ ...producto, talle, cantidad: 1, subtotal: producto.precio });
    }
    actualizarInterfaz();
    abrirCarrito();
}

function abrirCarrito() {
    const lista = document.getElementById('lista-carrito');
    const totalElem = document.getElementById('total-carrito');
    const btnFinalizar = document.getElementById('btn-continuar-compra');
    const seccionDatos = document.getElementById('seccion-datos-cliente');
    
    if (!lista || !totalElem) return;

    // Resetear vista al abrir (ocultar formulario, mostrar lista)
    if(seccionDatos) seccionDatos.classList.add('d-none');
    lista.classList.remove('d-none');

    let total = 0;

    if (carrito.length === 0) {
        lista.innerHTML = `<div class="text-center py-5"><p class="fw-bold text-muted mb-0">TU BOLSA ESTÁ VACÍA</p></div>`;
        if (btnFinalizar) btnFinalizar.style.display = 'none';
        totalElem.innerText = "$0";
    } else {
        if (btnFinalizar) btnFinalizar.style.display = 'block';
        lista.innerHTML = carrito.map((item, index) => {
            total += item.subtotal;
            return `
                <div class="d-flex align-items-center mb-3 border-bottom border-dark pb-2 text-dark">
                    <div class="flex-grow-1">
                        <div class="fw-bold text-uppercase" style="font-size:0.85rem">${item.nombre}</div>
                        <div class="small">Talle ${item.talle} x${item.cantidad}</div>
                    </div>
                    <div class="fw-bold ms-2">$${item.subtotal.toLocaleString()}</div>
                    <button class="btn btn-sm text-danger fw-bold ms-2" onclick="quitarDelCarrito(${index})">✕</button>
                </div>`;
        }).join('');
        totalElem.innerText = `$${total.toLocaleString()}`;
    }
    
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).show();
}

function quitarDelCarrito(index) {
    carrito.splice(index, 1);
    actualizarInterfaz();
    abrirCarrito();
}

// --- FINALIZAR PEDIDO (WHATSAPP + ADMIN) ---

function mostrarFormulario() {
    document.getElementById('lista-carrito').classList.add('d-none');
    document.getElementById('btn-continuar-compra').classList.add('d-none');
    document.getElementById('seccion-datos-cliente').classList.remove('d-none');
}

function cancelarFormulario() {
    document.getElementById('lista-carrito').classList.remove('d-none');
    document.getElementById('btn-continuar-compra').classList.remove('d-none');
    document.getElementById('seccion-datos-cliente').classList.add('d-none');
}


function procesarPedidoYDescargarPDF() {
    const nombre = document.getElementById('nombre-cliente').value;
    const apellido = document.getElementById('apellido-cliente').value;
    const tel = document.getElementById('tel-cliente').value;

    if (!nombre || !apellido || !tel) {
        alert("¡No seas colgada! Completá todos los datos.");
        return;
    }

    const total = carrito.reduce((acc, p) => acc + p.subtotal, 0);
    const detalleTexto = carrito.map(p => `${p.nombre} (${p.talle}) x${p.cantidad}`).join(", ");

    // --- 1. GUARDAR EN TU EXCEL (NUBE) ---
    const datosParaExcel = {
        fecha: new Date().toLocaleString(),
        cliente: `${nombre} ${apellido}`,
        telefono: tel,
        detalle: detalleTexto,
        total: total
    };

    fetch('https://script.google.com/macros/s/AKfycbxAgL7fGGvD3rlgzVcLz15NsrO3eL_fBMJ4TPmh750WK1me7sgclr998RtupFSwLMqf/exec', {
        method: 'POST',
        mode: 'no-cors', 
        body: JSON.stringify(datosParaExcel)
    });

    // --- 2. GENERAR Y DESCARGAR PDF (BOLETA DE COMPRA) ---
    // Creamos la estructura estética de la boleta
    const elementoBoleta = document.createElement('div');
    elementoBoleta.style.padding = '30px';
    elementoBoleta.style.fontFamily = 'Arial, sans-serif';
    elementoBoleta.style.color = '#333';
    elementoBoleta.style.backgroundColor = '#fff'; // Asegura fondo blanco en el renderizado

    // Filas de la tabla de productos
    const filasProductos = carrito.map(p => `
        <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #ddd;">${p.nombre} <br><small style="color:#666;">Talle: ${p.talle}</small></td>
            <td style="padding: 10px 0; border-bottom: 1px solid #ddd; text-align: center;">${p.cantidad}</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #ddd; text-align: right;">$${p.subtotal.toLocaleString()}</td>
        </tr>
    `).join('');

    elementoBoleta.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-weight: bold; letter-spacing: 2px; text-transform: uppercase;">S de Sublime</h1>
            <p style="margin: 5px 0; color: #666; font-size: 0.9rem;">📍 Posadas, Misiones</p>
            <hr style="border: 1px solid #000; margin-top: 15px;">
        </div>

        <div style="margin-bottom: 25px;">
            <h4 style="margin: 0 0 10px 0; text-transform: uppercase; font-size: 1rem; border-bottom: 2px solid #000; padding-bottom: 5px;">Datos del Pedido</h4>
            <p style="margin: 4px 0;"><strong>Cliente:</strong> ${nombre} ${apellido}</p>
            <p style="margin: 4px 0;"><strong>Celular:</strong> ${tel}</p>
            <p style="margin: 4px 0;"><strong>Fecha:</strong> ${new Date().toLocaleDateString()}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
            <thead>
                <tr style="border-bottom: 2px solid #000;">
                    <th style="text-align: left; padding-bottom: 5px;">Producto</th>
                    <th style="text-align: center; padding-bottom: 5px; width: 15%;">Cant.</th>
                    <th style="text-align: right; padding-bottom: 5px; width: 25%;">Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${filasProductos}
            </tbody>
        </table>

        <div style="text-align: right; margin-bottom: 40px;">
            <h3 style="margin: 0; font-size: 1.4rem;">TOTAL: <span style="background-color: #000; color: #fff; padding: 5px 10px;">$${total.toLocaleString()}</span></h3>
        </div>

        <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #000; font-size: 0.9rem; line-height: 1.5; margin-top: 50px;">
            <p style="margin: 0 0 8px 0; font-weight: bold; text-transform: uppercase;">💳 ¿Cómo abonar tu compra?</p>
            <p style="margin: 0;">Para finalizar tu compra, por favor esperá que te enviemos un mensaje por whatsapp para elegir el medio de pago, conservá este comprobante para cuando nos comuniquemos con vos. ¡Muchas gracias por confiar en S de Sublime! ✨</p>
        </div>
    `;

    // Opciones de configuración optimizadas para el PDF
    const opcionesPdf = {
        margin:       15,
        filename:     `Pedido-Sublime-${nombre}-${apellido}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { 
            scale: 2,
            useCORS: true,
            scrollY: 0,
            scrollX: 0
        },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // Adjuntamos temporalmente al body para que html2pdf pueda calcular dimensiones y estilos
    document.body.appendChild(elementoBoleta);

    // Generar y descargar el PDF de manera asíncrona
    html2pdf().set(opcionesPdf).from(elementoBoleta).save().then(() => {
        // Lo removemos del documento una vez procesado
        document.body.removeChild(elementoBoleta);
    }).catch(err => console.error("Error al generar el PDF: ", err));


    // --- 3. RESPALDO LOCAL ---
    registrarVentaExitosa(nombre, apellido, total);


    // --- 5. LIMPIEZA Y RECARGA ---
    carrito = [];
    actualizarInterfaz();
    
    const modalElement = document.getElementById('modalCarrito');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) modal.hide();
    
    // Le damos un poquito más de tiempo (2.5 segundos) para que termine de procesar el PDF y el Excel antes de recargar
    setTimeout(() => {
        location.reload();
    }, 2500);
}



function registrarVentaExitosa(nom, ape, tot) {
    const nuevaVenta = {
        fecha: new Date().toLocaleString(),
        cliente: `${nom} ${ape}`,
        detalle: carrito.map(p => `${p.nombre} (${p.talle})`).join(", "),
        cantidadTotal: carrito.reduce((acc, p) => acc + p.cantidad, 0),
        total: tot
    };

    let historial = JSON.parse(localStorage.getItem('ventas-sublime')) || [];
    historial.push(nuevaVenta);
    localStorage.setItem('ventas-sublime', JSON.stringify(historial));
}

// --- INICIALIZACIÓN AUTOMÁTICA ---
window.onload = () => {
    actualizarInterfaz();
    renderizarProductos(productos);
    renderizarPaginaDetalle();
};

