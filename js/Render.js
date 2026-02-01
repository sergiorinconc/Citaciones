// === RENDER TABLA ===
window.renderTabla = curso => {
    const tabla = document.getElementById(`tablaCurso${curso}`);
    if (!tabla) return;
    
    const tbody = tabla.querySelector('tbody');
    tbody.innerHTML = '';
    const estudiantes = window.data[curso].estudiantes || [];
    
    estudiantes.forEach((est, i) => {
        const row = tbody.insertRow();
        row.className = est.corte < 3.6 ? 'pendiente' : 'citada';
        row.innerHTML = `
            <td><strong>#${est.numero}</strong></td>
            <td>${est.nombre}</td>
            <td>${est.cognitivo?.toFixed(1) || '0.0'}</td>
            <td>${est.procedimental?.toFixed(1) || '0.0'}</td>
            <td style="color:${est.corte < 3.6 ? '#dc3545' : '#28a745'}">${est.corte?.toFixed(1)} ${est.estado}</td>
            <td>${est.citada || 0}/6</td>
            <td>${est.corte < 3.6 && (est.citada || 0) < 6 ? 
                `<button onclick="citarEstudiante('${curso}', ${i})" 
        style="background:#e74c3c;color:white;padding:8px 16px;border:none;border-radius:6px;cursor:pointer;font-size:14px;font-weight:500;">
    <span style="filter:invert(1);">📞</span> Citar
</button>
` : 
                '✅ Máx. citaciones'}</td>
        `;
    });
    
    const limpiarEl = document.getElementById(`limpiarCurso${curso}`);
    if (limpiarEl) {
        limpiarEl.innerHTML = `<button onclick="limpiarCurso(${curso})" style="background:#ff9800;color:white;padding:10px;border:none;border-radius:6px;cursor:pointer;font-weight:bold">🗑️ LIMPIAR</button>`;
    }
};

// ⭐ MODAL SIMPLE - CORREO PAPÁ + TRIMESTRE ⭐
window.citarEstudiante = (curso, index) => {
    const estudiante = window.data[curso].estudiantes[index];
    const profesor = localStorage.getItem('currentUser') || 'Profesor';
    const cursoNombre = window.data[curso].hojaExcel || `Curso ${curso}`;
    
    // ✅ TRIMESTRE del SELECT HTML
    const trimestreSelect = document.getElementById(`trimestre${curso}`);
    const periodoTexto = ['primer', 'segundo', 'tercer'][parseInt(trimestreSelect?.value || 1) - 1];
    
    const plantilla = `El estudiante ${estudiante.nombre} presenta bajo rendimiento académico durante el ${periodoTexto} periodo, situación que requiere reunión urgente para diseñar herramientas específicas de mejoramiento.

📊 CALIFICACIONES:
• Cognitivo: ${estudiante.cognitivo?.toFixed(1) || 'N/D'}
• Procedimental: ${estudiante.procedimental?.toFixed(1) || 'N/D'}
• Corte: ${estudiante.corte?.toFixed(1) || 'N/D'}
• Estado: ${estudiante.estado}

La citación tiene como único objetivo:
• Identificar las causas concretas del bajo rendimiento
• Crear un plan de apoyo
• Establecer compromisos claros padre/estudiante/docente
• Definir seguimiento

Reunión obligatoria:
Atención a padres
[EDITA AQUÍ: Día/Hora/Lugar específico]
Sala Docentes Piso 1

Confirma asistencia respondiendo el correo 
No confirmar genera citación formal Dirección Académica.

${profesor}
Asignatura`;

    const modalHTML = `
    <div id="modalCitacion" style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.8);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;">
        <div style="background:#fff;max-width:550px;width:100%;border-radius:12px;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.3);max-height:85vh;">
            <div style="background:#2c3e50;color:white;padding:20px;">
                <h3 style="margin:0;font-size:20px;">✉️ Mensaje para ${estudiante.nombre}</h3>
                <small>PROFESOR: ${profesor.toUpperCase()} | CURSO: ${cursoNombre} | 📧 PAPÁ: ${estudiante.correoPadre || 'Sin correo'}</small>
            </div>
            <div style="padding:20px;">
                <textarea id="editorMensaje" style="width:100%;height:180px;padding:12px;border:2px solid #e1e5e9;border-radius:8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto;font-size:14px;resize:vertical;box-sizing:border-box;margin-bottom:15px;line-height:1.5;">${plantilla}</textarea>
                
                <div style="text-align:center;">
                    <button id="btnEnviar" style="padding:16px 40px;background:linear-gradient(45deg,#27ae60,#2ecc71);color:white;border:none;border-radius:10px;font-weight:700;cursor:pointer;font-size:16px;box-shadow:0 4px 15px rgba(39,174,96,0.4);width:280px;height:50px;">
                        🚀 ENVIAR (Outlook PAPÁ + PDF)
                    </button>
                </div>
                <div style="margin-top:15px;padding:12px;background:#f8f9fa;border-radius:6px;font-size:13px;border-left:3px solid #3498db;text-align:center;">
                    💡 Edita → "ENVIAR" → Outlook PAPÁ + PDF + Conteo
                </div>
            </div>
        </div>
    </div>`;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.getElementById('editorMensaje').focus();
    
    document.getElementById('btnEnviar').onclick = () => enviarTodo(curso, index);
};

// ⭐ CERRAR MODAL ⭐
window.cerrarCitacionModal = () => {
    const modal = document.getElementById('modalCitacion');
    if (modal) modal.remove();
};

// ⭐ ENVIAR TODO - SOLO PAPÁ + OUTLOOK ⭐
window.enviarTodo = (curso, index) => {
    const estudiante = window.data[curso].estudiantes[index];
    const mensajePersonalizado = document.getElementById('editorMensaje').value;
    
    let correoPapa = estudiante.correoPapa || '';
    if (!correoPapa && estudiante.filaCompleta) {
        for (let col = 0; col < estudiante.filaCompleta.length; col++) {
            const dato = (estudiante.filaCompleta[col] || '').toString().trim();
            if (dato.includes('@')) {
                correoPapa = dato;
                break;
            }
        }
    }
    if (!correoPapa.includes('@')) {
        correoPapa = `padre${estudiante.numero}@sanjosede.fontibon.edu.co`;
    }
    
    const citacionNum = (estudiante.citada || 0) + 1;
    estudiante.citada = citacionNum;
    
    // ⭐ OUTLOOK: MÚLTIPLES correos en TO (funciona 100%)
    const todosLosCorreos = `${correoPapa},academicosanjose@fesa.edu.co`;
    
    const emailUrl = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(todosLosCorreos)}&subject=${encodeURIComponent('Citación ' + estudiante.nombre + ' ' + window.data[curso].hojaExcel)}&body=${encodeURIComponent(mensajePersonalizado)}`;
    
    window.open(emailUrl, '_blank');
    
    generarPdfEvidenciaDescargable(curso, estudiante, citacionNum);
    window.guardarCitaciones();
    window.renderTabla(curso);
    if (window.actualizarDashboard) window.actualizarDashboard();
    cerrarCitacionModal();
    
    alert(`✅ ¡OUTLOOK FUNCIONA!\n📧 TO: ${correoPapa} + academicosanjose@fesa.edu.co \n💾 PDF listo\n🔢 #${citacionNum}`);
};




// ⭐ BUSCAR CORREO por NOMBRE 
window.buscarCorreoPorNombre = (nombreEstudiante, curso) => {
    const estudiantes = window.data[curso]?.estudiantes || [];
    
    for (let est of estudiantes) {
        // Buscar estudiante por nombre
        if (est.nombre.toLowerCase().includes(nombreEstudiante.toLowerCase().split(' ')[0].toLowerCase())) {
            const filaCompleta = est.filaCompleta || [];
            
            // Buscar @ en TODAS las columnas de esa fila (0-25 = A-Z)
            for (let col = 0; col < filaCompleta.length && col < 25; col++) {
                const dato = (filaCompleta[col] || '').toString().trim();
                if (dato && dato.includes('@')) {
                    console.log(`✅ CORREO ENCONTRADO: fila[${col}] = ${dato}`);
                    return dato;
                }
            }
        }
    }
    
    console.log('❌ NO SE ENCONTRÓ CORREO para:', nombreEstudiante);
    return '';
};



// ⭐ PDF que DESCARGA DIRECTO ⭐
window.generarPdfEvidenciaDescargable = (curso, estudiante, citacionNum) => {
    const profesor = localStorage.getItem('currentUser') || 'Profesor';
    const cursoNombre = window.data[curso].hojaExcel || `Curso ${curso}`;
    
    const pdfContent = `
        <!DOCTYPE html>
        <html>
        <head><title>Citacion_${estudiante.nombre}_Curso${curso}_${citacionNum}</title>
        <style>
            @page { margin: 1in; }
            body { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 12px; line-height: 1.5; max-width: 550px; margin: 0 auto; padding: 30px; color: #2c3e50; }
            .header h1 { color: #2c3e50; font-size: 20px; text-align: center; border-bottom: 3px solid #3498db; padding-bottom: 10px; margin-bottom: 20px; }
            .info-box { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }
            .calificaciones { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 0 6px 6px 0; }
            .calif-item { margin: 6px 0; display: flex; justify-content: space-between; }
            .estado { padding: 8px 12px; border-radius: 15px; font-weight: bold; text-align: center; margin: 10px 0; ${estudiante.estado.includes('MAL') ? 'background:#f8d7da;color:#721c24;' : 'background:#d4edda;color:#155724;'} }
            .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #7f8c8d; border-top: 1px solid #ecf0f1; padding-top: 15px; }
        </style>
        </head>
        <body>
            <div class="header"><h1>CITACIÓN ACADÉMICA #${citacionNum}</h1>
            <div class="info-box">
                <strong>COLEGIO PARROQUIAL SAN JOSÉ DE FONTIBÓN</strong><br>
                <small>${new Date().toLocaleDateString('es-CO')}</small>
            </div></div>
            <div style="margin-bottom:15px;">
                <strong>Profesor:</strong> ${profesor.toUpperCase()}<br>
                <strong>Curso:</strong> ${cursoNombre}<br>
                <strong>Estudiante:</strong> ${estudiante.nombre}<br>
            </div>
            <div class="calificaciones">
                <h4 style="margin-bottom:12px;color:#856404;">📊 CALIFICACIONES</h4>
                <div class="calif-item"><strong>Cognitivo:</strong> <span>${estudiante.cognitivo?.toFixed(1) || 'N/D'}</span></div>
                <div class="calif-item"><strong>Procedimental:</strong> <span>${estudiante.procedimental?.toFixed(1) || 'N/D'}</span></div>
                <div class="calif-item"><strong>Corte Final:</strong> <span>${estudiante.corte?.toFixed(1) || 'N/D'}</span></div>
                <div class="estado">${estudiante.estado}</div>
            </div>
            <div class="footer">✓ Evidencia generada por Sistema Gestión Académica v2.0 - Citación #${citacionNum}</div>
        </body>
        </html>`;
    
    const pdfWindow = window.open('', '_blank', 'width=600,height=800');
    pdfWindow.document.write(pdfContent);
    pdfWindow.document.close();
    
    pdfWindow.onload = () => {
        pdfWindow.print();
    };
};

// === LIMPIAR CURSO ===
window.limpiarCurso = (curso) => {
    if (confirm(`🗑️ Limpiar Curso ${curso}? Citaciones se mantienen.`)) {
        window.data[curso].estudiantes = [];
        window.guardarCitaciones();
        window.renderTabla(curso);
        const statusEl = document.getElementById(`status${curso}`);
        if (statusEl) statusEl.textContent = '🗑️ Limpiado';
    }
};

// === GENERAR PDF (Botón PDF del curso) ===
window.generarPDF = curso => alert(`📄 PDF Curso ${curso}`);

// === EVENTOS EXCEL ===
const initEventosExcel = () => {
    for (let curso = 1; curso <= 5; curso++) {
        const excelInput = document.getElementById(`excel${curso}`);
        const pdfBtn = document.getElementById(`pdf${curso}`);
        
        if (excelInput) {
            excelInput.onchange = e => window.cargarExcel(curso, e.target);
        }
        if (pdfBtn) {
            pdfBtn.onclick = () => window.generarPDF(curso);
        }
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEventosExcel);
} else {
    initEventosExcel();
}


