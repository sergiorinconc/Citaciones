// ⭐ MODAL EDITOR + PDF PERSONALIZADO ⭐
let modalAbierto = false;

window.citarEstudiante = (curso, numeroEstudiante) => {
    if (modalAbierto) return;
    modalAbierto = true;
    
    const estudiante = window.data[curso].estudiantes[numeroEstudiante - 1];
    const profesor = localStorage.getItem('currentUser') || 'profesor';
    const cursoNombre = window.data[curso].hojaExcel || `Curso ${curso}`;
    
    // Plantilla personalizada
    const plantilla = `PROFESOR: ${profesor.toUpperCase()}
CURSO: ${cursoNombre}
ESTUDIANTE: ${estudiante.nombre}
Nº: ${estudiante.numero}

📊 CALIFICACIONES:
• Cognitivo: ${estudiante.cognitivo}
• Procedimental: ${estudiante.procedimental}
• Corte Final: ${estudiante.corte}
• Estado: ${estudiante.estado}

---
${profesor}, modifica este mensaje ANTES de enviar:`;
    
    // Modal HTML
    const modalHTML = `
    <div id="modalCitacion" style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.8);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;">
        <div style="background:#fff;max-width:550px;width:100%;border-radius:12px;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.3);max-height:85vh;">
            <div style="background:#2c3e50;color:white;padding:20px;">
                <h3 style="margin:0;font-size:20px;">✉️ Mensaje para ${estudiante.nombre}</h3>
                <small>PROFESOR: ${profesor.toUpperCase()} | CURSO: ${cursoNombre}</small>
            </div>
            
            <div style="padding:20px;">
                <textarea id="editorMensaje" style="width:100%;height:180px;padding:12px;border:2px solid #e1e5e9;border-radius:8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto;font-size:14px;resize:vertical;box-sizing:border-box;margin-bottom:15px;line-height:1.5;">${plantilla}</textarea>
                
                <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;">
                    <button onclick="enviarConPDF(${curso},${numeroEstudiante})" 
                            style="padding:12px 24px;background:#e74c3c;color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;font-size:14px;flex:1;min-width:120px;">
                        📄 PDF + Enviar
                    </button>
                    <button onclick="cerrarCitacionModal()" 
                            style="padding:12px 24px;background:#95a5a6;color:white;border:none;border-radius:6px;font-weight:500;cursor:pointer;font-size:14px;">
                        ❌ Cancelar
                    </button>
                </div>
                
                <div style="margin-top:15px;padding:12px;background:#f8f9fa;border-radius:6px;font-size:13px;border-left:3px solid #3498db;">
                    💡 Edita el mensaje → "PDF + Enviar" → Descarga evidencia + abre Gmail automáticamente
                </div>
            </div>
        </div>
    </div>`;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.getElementById('editorMensaje').focus();
};

window.cerrarCitacionModal = () => {
    modalAbierto = false;
    const modal = document.getElementById('modalCitacion');
    if (modal) modal.remove();
};

// ⭐ PDF + GMAIL FINAL ⭐
window.enviarConPDF = (curso, numeroEstudiante) => {
    const estudiante = window.data[curso].estudiantes[numeroEstudiante - 1];
    const profesor = localStorage.getItem('currentUser') || 'profesor';
    const cursoNombre = window.data[curso].hojaExcel || `Curso ${curso}`;
    const mensajePersonalizado = document.getElementById('editorMensaje').value;
    
    // 1️⃣ PDF EVIDENCIA
    const contenidoPDF = `
CITACIÓN ACADÉMICA - SAN JOSÉ DE FONTIBÓN

📅 FECHA: ${new Date().toLocaleDateString('es-CO', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
})}
👨‍🏫 PROFESOR: ${profesor.toUpperCase()}
📚 CURSO: ${cursoNombre}
👨‍🎓 ESTUDIANTE: ${estudiante.nombre} (Nº ${estudiante.numero})

📊 CALIFICACIONES:
• Cognitivo: ${estudiante.cognitivo}
• Procedimental: ${estudiante.procedimental}
• Corte Final: ${estudiante.corte}
• Estado: ${estudiante.estado}

✅ EVIDENCIA DE CITACIÓN GENERADA
💻 Sistema Gestión Académica v2.0
    `;
    
    // Abrir PDF en nueva ventana
    const pdfWindow = window.open('', '_blank', 'width=600,height=800');
    pdfWindow.document.write(`
        <html>
        <head>
            <title>Evidencia Citación - ${estudiante.nombre}</title>
            <style>
                @page { margin: 1.5in; }
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                    font-size: 13px; line-height: 1.6; 
                    max-width: 550px; margin: 0 auto; padding: 40px 30px; 
                    color: #2c3e50; background: white;
                }
                .header { text-align: center; margin-bottom: 30px; }
                .header h1 { 
                    color: #2c3e50; font-size: 22px; 
                    border-bottom: 4px solid #3498db; padding-bottom: 12px; 
                    margin-bottom: 20px;
                }
                .info-box { 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    color: white; padding: 20px; border-radius: 10px; 
                    margin: 20px 0; text-align: center;
                }
                .calificaciones { 
                    background: #fff3cd; border-left: 5px solid #ffc107; 
                    padding: 20px; margin: 20px 0; border-radius: 0 8px 8px 0;
                }
                .calif-item { margin: 8px 0; display: flex; justify-content: space-between; }
                .estado { 
                    padding: 10px 15px; border-radius: 20px; 
                    font-weight: bold; text-align: center; margin: 15px 0;
                    ${estudiante.estado.includes('MAL') ? 'background:#f8d7da;color:#721c24;' : 'background:#d4edda;color:#155724;'}
                }
                .footer { 
                    margin-top: 40px; text-align: center; 
                    font-size: 11px; color: #7f8c8d; 
                    border-top: 1px solid #ecf0f1; padding-top: 20px;
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>CITACIÓN ACADÉMICA</h1>
                <div class="info-box">
                    <strong>SAN JOSÉ DE FONTIBÓN</strong><br>
                    <small style="opacity:0.9;">${new Date().toLocaleDateString('es-CO')}</small>
                </div>
            </div>
            
            <div style="margin-bottom:20px;">
                <strong>Profesor:</strong> ${profesor.toUpperCase()}<br>
                <strong>Curso:</strong> ${cursoNombre}<br>
                <strong>Estudiante:</strong> ${estudiante.nombre}<br>
                <strong>Nº:</strong> ${estudiante.numero}
            </div>
            
            <div class="calificaciones">
                <h4 style="margin-bottom:15px;color:#856404;">📊 CALIFICACIONES</h4>
                <div class="calif-item"><strong>Cognitivo:</strong> <span>${estudiante.cognitivo}</span></div>
                <div class="calif-item"><strong>Procedimental:</strong> <span>${estudiante.procedimental}</span></div>
                <div class="calif-item"><strong>Corte Final:</strong> <span>${estudiante.corte}</span></div>
                <div class="estado">${estudiante.estado}</div>
            </div>
            
            <div class="footer">
                ✓ Evidencia generada automáticamente por Sistema Gestión Académica v2.0
            </div>
        </body>
        </html>
    `);
    pdfWindow.document.close();
    
    // 2️⃣ GMAIL con mensaje EDITADO (1 segundo después)
    setTimeout(() => {
        const emailEst = `est.${estudiante.nombre.split(' ')[0].toLowerCase()}@sanjosede.fontibon.edu.co`;
        const subject = encodeURIComponent(`Citación Académica - ${estudiante.nombre} - ${cursoNombre}`);
        const body = encodeURIComponent(mensajePersonalizado);
        
        window.location.href = `mailto:${emailEst}?cc=coord.sjf@sanjosede.fontibon.edu.co&subject=${subject}&body=${body}`;
        
        // 3️⃣ MARCAR CITADA + CERRAR
        estudiante.citada = (estudiante.citada || 0) + 1;
        window.guardarCitaciones();
        window.renderTabla(curso);
        window.actualizarDashboard();
        cerrarCitacionModal();
    }, 1200);
};

