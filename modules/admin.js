// Configuración de acceso
const ADMIN_USER = "admin";
const ADMIN_PASS = "sublime2024";

// Simulación de base de datos de ventas (esto debería llenarse cuando el usuario "Finaliza Pedido")
let ventas = JSON.parse(localStorage.getItem('ventas-sublime')) || [];

function login() {
    const u = document.getElementById('user').value;
    const p = document.getElementById('pass').value;

    if(u === ADMIN_USER && p === ADMIN_PASS) {
        document.getElementById('login-section').classList.add('hidden');
        document.getElementById('admin-panel').classList.remove('hidden');
        cargarVentas();
    } else {
        alert("Acceso denegado. Revisá tus datos.");
    }
}

function cargarVentas() {
    const tabla = document.getElementById('tabla-ventas');
    const totalVendido = document.getElementById('stat-total');
    const totalPrendas = document.getElementById('stat-prendas');
    
    tabla.innerHTML = "";
    let sumaDinero = 0;
    let sumaPrendas = 0;

    ventas.forEach(v => {
        sumaDinero += v.total;
        sumaPrendas += v.cantidadTotal;
        tabla.innerHTML += `
            <tr>
                <td>${v.fecha}</td>
                <td>${v.detalle}</td>
                <td class="fw-bold">$${v.total.toLocaleString()}</td>
            </tr>
        `;
    });

    totalVendido.innerText = `$${sumaDinero.toLocaleString()}`;
    totalPrendas.innerText = sumaPrendas;
}

function exportarExcel() {
    if (ventas.length === 0) return alert("No hay ventas para exportar");
    
    const ws = XLSX.utils.json_to_sheet(ventas);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Ventas");
    XLSX.writeFile(wb, "Ventas_Sublime.xlsx");
}

function logout() {
    location.reload();
}