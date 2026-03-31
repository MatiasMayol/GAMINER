// charts.js - Versión Robusta
const API_BASE = "/api/dashboard"; // const API_BASE = "/api/dashboard";Ruta relativa para evitar errores de IP

document.addEventListener('DOMContentLoaded', () => {
    refreshData();
});

async function refreshData() {
    console.log("Iniciando carga de datos...");
    await cargarKPIs();
    await cargarGraficoTorta();
    await cargarGraficoEmbudo();
}

async function cargarKPIs() {
    try {
        const res = await fetch(`${API_BASE}/kpis`);
        const d = await res.json();
        document.getElementById('kpi-total').innerText = d.total || 0;
        document.getElementById('kpi-suzuki').innerText = d.suzuki || 0;
        document.getElementById('kpi-toyota').innerText = d.toyota || 0;
        document.getElementById('kpi-sin-ubicar').innerText = d.sin_ubicar || 0;
    } catch (e) {
        console.error("Error KPIs:", e);
    }
}

async function cargarGraficoTorta() {
    try {
        const res = await fetch(`${API_BASE}/marcas`);
        const d = await res.json();
        
        const options = {
            series: d.series,
            labels: d.labels,
            chart: { type: 'donut', height: 300 },
            colors: ['#2ecc71', '#3498db', '#f1c40f'],
            legend: { position: 'bottom' }
        };

        const chartDiv = document.querySelector("#chart-pie");
        chartDiv.innerHTML = "";
        new ApexCharts(chartDiv, options).render();
    } catch (e) {
        console.error("Error Torta:", e);
    }
}

async function cargarGraficoEmbudo() {
    try {
        const res = await fetch(`${API_BASE}/estados`);
        const d = await res.json();

        const options = {
            series: [{
                name: "Unidades",
                data: d // El formato es [{x: 'Estado', y: 10}, ...]
            }],
            chart: {
                type: 'bar',
                height: 350,
                toolbar: { show: false }
            },
            plotOptions: {
                bar: {
                    borderRadius: 4,
                    horizontal: true,
                    distributed: true, // Colores distintos para cada barra
                    isFunnel: true,
                },
            },
            colors: ['#3f51b5', '#2196f3', '#00bcd4', '#4caf50', '#fbc02d', '#f57c00'],
            dataLabels: {
                enabled: true,
                style: {
                    fontSize: '12px',
                    fontWeight: 'bold',
                    colors: ['#fff'] // Texto blanco sobre la barra
                },
                // ESTO AGREGA EL NOMBRE + EL VALOR DENTRO DE LA BARRA
                formatter: function (val, opt) {
                    return opt.w.globals.labels[opt.dataPointIndex] + ": " + val;
                },
                dropShadow: { enabled: true }
            },
            xaxis: {
                categories: d.map(item => item.x),
            },
            legend: { show: false }, // Ocultamos la leyenda para que no moleste
            tooltip: {
                y: {
                    formatter: (val) => val + " Unidades"
                }
            }
        };

        const chartDiv = document.querySelector("#chart-funnel");
        chartDiv.innerHTML = "";
        const chart = new ApexCharts(chartDiv, options);
        chart.render();

    } catch (e) {
        console.error("Error en gráfico de embudo:", e);
    }
}