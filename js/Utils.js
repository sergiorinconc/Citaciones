// === DATA GLOBAL - CARGAR DESDE LOCALSTORAGE PRIMERO ===
window.data = {
    1: {estudiantes: [], trimestre: 1}, 
    2: {estudiantes: [], trimestre: 1}, 
    3: {estudiantes: [], trimestre: 1}, 
    4: {estudiantes: [], trimestre: 1}, 
    5: {estudiantes: [], trimestre: 1}
};

// === LOCALSTORAGE - CARGAR AL INICIO ===
window.cargarCitaciones = () => {
    try {
        const saved = localStorage.getItem(`citacionesMatematicas_${localStorage.getItem('currentUser') || 'anonimo'}`);
        if (saved) {
            window.data = JSON.parse(saved);
            console.log('✅ Datos CARGADOS desde LocalStorage');
        } else {
            console.log('ℹ️ Sin datos previos - usando plantilla');
        }
    } catch(e) {
        console.error('Error cargando datos:', e);
    }
};

// === LOCALSTORAGE - GUARDAR POR PROFESOR ===
window.guardarCitaciones = () => {
    const profesor = localStorage.getItem('currentUser') || 'anonimo';
    localStorage.setItem(`citacionesMatematicas_${profesor}`, JSON.stringify(window.data));
    console.log('💾 Datos GUARDADOS para', profesor);
};

// === LIMPIAR CURSO (SOLO estudiantes, mantiene estructura) ===
window.limpiarCurso = (curso) => {
    if (confirm(`🗑️ Limpiar Curso ${curso}?`)) {
        window.data[curso].estudiantes = []; // Solo limpia estudiantes
        window.guardarCitaciones(); // Guarda estructura vacía
        window.renderTabla(curso);
        const statusEl = document.getElementById(`status${curso}`);
        if (statusEl) statusEl.textContent = '🗑️ Curso limpiado';
        console.log(`🗑️ Curso ${curso} limpiado`);
    }
};

// === DASHBOARD ===
window.actualizarDashboard = () => {
    let totalCitaciones = 0, totalEstudiantes = 0;
    for (let curso = 1; curso <= 5; curso++) {
        const est = window.data[curso].estudiantes || [];
        totalEstudiantes += est.length;
        est.forEach(e => {
            totalCitaciones += (e.citada || 0);
        });
    }
    if (document.getElementById('totalPendientes')) {
        document.getElementById('totalPendientes').textContent = `${totalCitaciones} Citaciones`;
    }
    if (document.getElementById('totalEstudiantes')) {
        document.getElementById('totalEstudiantes').textContent = `${totalEstudiantes} Estudiantes`;
    }
};

// === INICIALIZAR APP ===
window.inicializarApp = () => {
    window.cargarCitaciones(); // Cargar datos guardados PRIMERO
    window.actualizarDashboard();
    
    // Renderizar tablas con datos existentes
    for (let curso = 1; curso <= 5; curso++) {
        window.renderTabla(curso);
    }
    console.log('✅ App inicializada correctamente');
};
