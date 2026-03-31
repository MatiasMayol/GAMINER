const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();

// 1. CONFIGURACIÓN Y PERMISOS
app.use(cors());
app.use(express.json());

// 2. CONEXIÓN A LA BASE DE DATOS
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456', // <-- PONÉ TU CLAVE ACÁ
    database: 'autos'
});

db.connect(err => {
    if (err) console.error('❌ ERROR DB:', err.message);
    else console.log('✅ BASE DE DATOS CONECTADA');
});

// ---------------------------------------------------------
// 3. RUTAS DE LA API (OPERATIVO - BOTONES DEL CELULAR)
// ---------------------------------------------------------

app.get('/api/consulta/:busqueda', (req, res) => {
    const b = req.params.busqueda;
    const n = isNaN(b) ? 0 : parseInt(b);
    db.query("CALL sp_consultar_unidad(?, ?)", [b, n], (err, results) => {
        if (err || !results[0] || results[0].length === 0) return res.status(404).json({ error: "No encontrado" });
        res.json(results[0][0]);
    });
});

app.get('/api/estados', (req, res) => {
    db.query("SELECT id, nombre FROM estados ORDER BY nombre", (err, r) => {
        if (err) return res.status(500).json(err);
        res.json(r);
    });
});

app.post('/api/cambiar-estado', (req, res) => {
    const { vin, id_estado, comentario } = req.body;
    db.query("CALL sp_cambiar_estado(?, ?, ?, ?)", [vin, id_estado, 1, comentario || ''], (err, r) => {
        if (err) return res.status(500).json({ error: err.sqlMessage });
        res.json({ success: true });
    });
});

app.post('/api/cambiar-ubicacion', (req, res) => {
    const { vin, sector, fila, comentario } = req.body;
    db.query("CALL sp_cambiar_ubicacion(?, ?, ?, ?, ?)", [vin, sector, fila, 1, comentario || ''], (err, r) => {
        if (err) return res.status(500).json({ error: err.sqlMessage });
        res.json({ success: true });
    });
});

// --- NUEVA RUTA PARA INVENTARIO ---
app.post('/api/inventario/escanear', (req, res) => {
    const { vin, id_estado } = req.body;
    
    // Este log te permite ver en la terminal de la PC si el celular envió el dato
    console.log(`📡 ESCANEO RECIBIDO - VIN: ${vin}, EstadoID: ${id_estado}`);

    const sql = "CALL sp_registrar_escaneo_inventario(?, ?)";
    
    db.query(sql, [vin, id_estado], (err, result) => {
        if (err) {
            console.error("❌ ERROR AL GUARDAR INVENTARIO:", err.message);
            return res.status(500).json({ error: err.message });
        }
        console.log("✅ Guardado en tabla temporal");
        res.json({ success: true });
    });
});



// ---------------------------------------------------------
// 4. RUTAS DE LA API (DASHBOARD - GRÁFICOS)
// ---------------------------------------------------------

app.get('/api/dashboard/kpis', (req, res) => {
    const sql = `SELECT COUNT(*) as total, 
                 SUM(CASE WHEN marca = 'SUZUKI' THEN 1 ELSE 0 END) as suzuki,
                 SUM(CASE WHEN marca = 'TOYOTA' THEN 1 ELSE 0 END) as toyota,
                 SUM(CASE WHEN sector IS NULL OR sector = '' THEN 1 ELSE 0 END) as sin_ubicar FROM autos`;
    db.query(sql, (err, r) => {
        if (err) return res.status(500).json(err);
        res.json(r[0]);
    });
});

app.get('/api/dashboard/marcas', (req, res) => {
    db.query("SELECT marca, COUNT(*) as c FROM autos GROUP BY marca", (err, r) => {
        if (err) return res.status(500).json(err);
        res.json({ series: r.map(i => i.c), labels: r.map(i => i.marca || 'OTRO') });
    });
});

app.get('/api/dashboard/estados', (req, res) => {
    const sql = `SELECT e.nombre as x, COUNT(a.id) as y FROM estados e 
                 LEFT JOIN autos a ON a.id_estado_actual = e.id 
                 GROUP BY e.id, e.nombre ORDER BY y DESC`;
    db.query(sql, (err, r) => {
        if (err) return res.status(500).json(err);
        res.json(r);
    });
});

// ---------------------------------------------------------
// 5. SERVIR ARCHIVOS HTML (VISTAS)
// ---------------------------------------------------------

// Dashboard (Carpeta dashboard al lado del server.js)
app.use('/manager', express.static(path.join(__dirname, 'dashboard')));

// Operativo (index.html en la raíz)
app.get('/operativo', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 6. ENCENDIDO
app.listen(3000, '0.0.0.0', () => {
    console.log(`-------------------------------------------`);
    console.log(`🚀 SISTEMA INTEGRAL ACTIVO`);
    console.log(`📊 DASHBOARD: http://localhost:3000/manager`);
    console.log(`📱 OPERARIO:  http://10.0.0.27:3000/operativo`);
    console.log(`-------------------------------------------`);
});