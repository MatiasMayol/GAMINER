/**
 * inventario.js - Módulo de Auditoría de Stock
 */

let estadoAuditandoId = null;

// Función para abrir el modal inicial
function abrirModalInventario() {
    // Reutilizamos la API de estados para llenar el select
    fetch(`http://${MI_IP}:3000/api/estados`)
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById('selEstadoInventario');
            select.innerHTML = data.map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
            
            const modalInventario = new bootstrap.Modal(document.getElementById('modalInventario'));
            modalInventario.show();
        })
        .catch(err => alert("Error al conectar con la base de datos de estados"));
}

// Función cuando el operario da "Empezar"
function comenzarEscaneoInventario() {
    estadoAuditandoId = document.getElementById('selEstadoInventario').value;
    
    // Cerramos el modal
    const modalElem = document.getElementById('modalInventario');
    const instance = bootstrap.Modal.getInstance(modalElem);
    instance.hide();

    // Lanzamos el escáner
    iniciarEscaneo('inventario');
}

// Función que procesa el resultado del escáner
async function procesarEscaneoInventario(vin) {
    try {
        const response = await fetch(`http://${MI_IP}:3000/api/inventario/escanear`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                vin: vin, 
                id_estado: estadoAuditandoId 
            })
        });

        if (response.ok) {
            // Confirmación rápida y relanzar escáner para flujo continuo
            if(confirm(`✅ Unidad ${vin} registrada.\n\n¿Desea escanear el siguiente vehículo?`)) {
                iniciarEscaneo('inventario');
            }
        } else {
            alert("❌ Error al registrar. Intente nuevamente.");
        }
    } catch (error) {
        alert("❌ Error de red. Revise la conexión con la PC.");
    }
}