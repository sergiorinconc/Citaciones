// === CARGAR EXCEL UNIVERSAL - 39 PROFESORES ===
window.cargarExcel = (curso, input) => {
    const file = input.files[0];
    if (!file) return;
    
    const statusEl = document.getElementById(`status${curso}`);
    statusEl.textContent = '⏳ Analizando...';
    statusEl.className = 'status-loading';
    
    const reader = new FileReader();
    reader.onload = evt => {
        try {
            const workbook = XLSX.read(evt.target.result, { type: 'binary' });
            
            // ⭐ UNIVERSAL: TODOS los cursos 1-11 (6A,7B,11C, etc.) ⭐
            const hojas = workbook.SheetNames.filter(h => {
                return h.match(/\d+[A-C]/i) || h.match(/[6-9]A/i) || h.match(/[6-9]B/i) || h.match(/[6-9]C/i) || h.match(/1[0-1][A-C]/i);
            });
            
            if (hojas.length === 0) {
                statusEl.textContent = '❌ Sin hojas de cursos (6A-11C)';
                statusEl.className = 'status-error';
                return;
            }
            
            //  MOSTRAR hojas del profesor 
            const listaHojas = hojas.map(h => `• ${h}`).join('\n');
            const hojaSeleccionada = prompt(`📊 ${file.name}\nSelecciona HOJA:\n${listaHojas}`);
            
            if (!hojaSeleccionada || !workbook.Sheets[hojaSeleccionada]) {
                statusEl.textContent = '❌ Hoja inválida';
                statusEl.className = 'status-error';
                return;
            }
            
         
            const sheet = workbook.Sheets[hojaSeleccionada];
            const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
            
            // Buscar headers (fila 10)
            let colCognitivo = -1, colProcedimental = -1, colCorte = -1;
            for (let col = 0; col < 50; col++) {
                const header = (jsonData[10]?.[col] || '').toString().toLowerCase();
                if (colCognitivo === -1 && (header.includes('cognit') || header.includes('conoc'))) colCognitivo = col;
                if (colProcedimental === -1 && (header.includes('proced') || header.includes('habilid'))) colProcedimental = col;
                if (colCorte === -1 && header.includes('corte')) colCorte = col;
            }
            // ⭐ BUSCAR COLUMNA CORREO AUTOMÁTICO
let colCorreo = -1;
for (let col = 0; col < 50; col++) {
    const header = (jsonData[10]?.[col] || '').toString().toLowerCase();
    if (colCorreo === -1 && (header.includes('correo') || header.includes('email') || header.includes('padre'))) {
        colCorreo = col;
        console.log(`✅ COLUMNA CORREO: columna ${col} (${header})`);
        break;
    }
}



            // ⭐ NUEVOS estudiantes 
            const nuevosEstudiantes = [];
            for (let i = 11; i < jsonData.length && i < 51; i++) {
                const fila = jsonData[i];
                if (!fila || !fila[0] || !fila[1]) continue;
                
                const nombreRaw = fila[1]?.toString().trim();
                const nombreCompleto = nombreRaw.replace(/^(SRTA|SRA|SR)\.?/i, '').replace(/[0-9]+/g, '').replace(/[^\w\sáéíóúñ]/g, ' ').replace(/\s+/g, ' ').trim();
                if (!nombreCompleto || nombreCompleto.length < 2) continue;
                
                let cognitivo = colCognitivo > -1 ? Math.round((parseFloat(fila[colCognitivo]) || 0) * 10) / 10 : 0;
                let procedimental = colProcedimental > -1 ? Math.round((parseFloat(fila[colProcedimental]) || 0) * 10) / 10 : 0;
                let corteDirecto = colCorte > -1 ? Math.round((parseFloat(fila[colCorte]) || 0) * 10) / 10 : 0;
                const corteFinal = corteDirecto > 0 ? corteDirecto : Math.min(cognitivo, procedimental);
                
                if (corteFinal > 0) {
                nuevosEstudiantes.push({
                            numero: i - 10,
                            nombre: nombreCompleto,
                            cognitivo, procedimental, corte: corteFinal,
                            estado: corteFinal < 3.6 ? '🚨 VA MAL' : '✅ VA BIEN',
                            correoPapa: colCorreo > -1 ? (fila[colCorreo] || '') : '',  // ⭐ CORREO encontrado
                            filaCompleta: fila,  // Mantener para debug
                            citada: 0
                        });


                }
            }
            
            // ⭐ MERGE 
            const estudiantesAnteriores = window.data[curso]?.estudiantes || [];
            const estudiantesFinales = nuevosEstudiantes.map(nuevo => {
                const anterior = estudiantesAnteriores.find(ant => 
                    ant.nombre.toLowerCase().replace(/\s+/g, ' ') === 
                    nuevo.nombre.toLowerCase().replace(/\s+/g, ' ')
                );
                return anterior ? {
                    ...nuevo,
                    citada: anterior.citada || 0,
                    email: anterior.email || nuevo.email
                } : nuevo;
            });
            
            window.data[curso] = {
                ...window.data[curso],
                estudiantes: estudiantesFinales,
                hojaExcel: hojaSeleccionada
            };
            
            window.guardarCitaciones();
            statusEl.textContent = `✅ ${estudiantesFinales.length} estudiantes (${hojaSeleccionada})`;
            statusEl.className = 'status-loaded';
            window.renderTabla(curso);
            window.actualizarDashboard();
            
        } catch (error) {
            console.error('ERROR:', error);
            statusEl.textContent = `❌ Error: ${error.message}`;
            statusEl.className = 'status-error';
        }
    };
    reader.readAsBinaryString(file);
};







