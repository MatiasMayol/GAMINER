/**
 * Función 1: Abre el modal y prepara los campos
 * Se activa cuando el escáner detecta un VIN o Nro de Unidad
 */
function ejecutarMenuUbicacion(busqueda) {
    console.log("Preparando cambio de ubicación para:", busqueda);
    
    // 1. Seteamos los textos en el Modal
    document.getElementById('vinLabelUbi').innerText = "UNIDAD: " + busqueda;
    document.getElementById('vinUbiOculto').value = busqueda;
    
    // 2. Limpiamos los campos para que no quede basura de la carga anterior
    document.getElementById('inpSector').value = "";
    document.getElementById('inpFila').value = "";
    document.getElementById('inpObsUbi').value = "";
    
    // 3. Mostramos el modal de Bootstrap
    const modal = new bootstrap.Modal(document.getElementById('modalUbicacion'));
    modal.show();
}

/**
 * Función 2: Envía los datos al servidor (Server.js)
 * Se activa al presionar el botón "ACTUALIZAR LUGAR"
 */
async function confirmarMovimiento() {
    // Obtenemos los valores de los inputs
    const vin = document.getElementById('vinUbiOculto').value;
    const sector = document.getElementById('inpSector').value;
    const fila = document.getElementById('inpFila').value;
    const obs = document.getElementById('inpObsUbi').value;

    // Validación básica: Si no eligió sector o fila, no seguimos
    if (!sector || !fila) {
        return alert("⚠️ Por favor, selecciona Sector y Fila antes de guardar.");
    }

    // Cambiamos el texto del botón para que el usuario sepa que está cargando
    const btn = document.getElementById('btnGuardarUbi');
    const textoOriginal = btn.innerText;
    btn.innerText = "GUARDANDO...";
    btn.disabled = true;

    try {
        // IMPORTANTE: Aquí usamos la variable MI_IP que definiste arriba en tu index.html
        // Si no usas MI_IP, asegúrate de poner la IP real aquí directamente.
        const response = await fetch(`http://${MI_IP}:3000/api/cambiar-ubicacion`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                vin: vin, 
                sector: sector, 
                fila: fila, 
                comentario: obs 
            })
        });

        if (response.ok) {
            alert("✅ UBICACIÓN ACTUALIZADA CON ÉXITO");
            location.reload(); // Recargamos para limpiar todo
        } else {
            const errorData = await response.json();
            alert("❌ ERROR EN SERVIDOR: " + (errorData.error || "No se pudo guardar"));
        }
    } catch (error) {
        console.error("Error de conexión:", error);
        alert("❌ ERROR DE RED: No se pudo conectar con la PC.\nVerifica que la IP " + MI_IP + " sea correcta y el servidor esté corriendo.");
    } finally {
        // Restauramos el botón por si hubo un error
        btn.innerText = textoOriginal;
        btn.disabled = false;
    }
}
