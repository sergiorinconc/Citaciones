const profesores = {
    'sergio.rincon': '1018468834', 
    'alejandra.aya': '1106364574',
    'erika.cruz':'52981747'
    // Agrega más profesores aquí|
};

document.addEventListener('DOMContentLoaded', () => {
    
    const hint = document.querySelector('.login-container div[style*="margin-top"]') || 
                 document.getElementById('loginError');
    hint.insertAdjacentHTML('beforebegin', `
        <div style="background: #667eea; color: white; padding: 10px; border-radius: 10px; margin: 10px 0; font-size: 14px;">
            👩‍💼 <strong>PROFESOR:</strong> NombreUsuario / Cédula<br>
            📊 <strong>Coordinadora.:</strong> Usuario / Contraseña
        </div>
    `);

    document.getElementById('loginForm').onsubmit = e => {
        e.preventDefault();
        const user = document.getElementById('username').value.trim().toLowerCase();
        const pass = document.getElementById('password').value;
        const error = document.getElementById('loginError');
        error.textContent = '';
        
        console.log('🔑 Intentando login:', user, pass); // DEBUG
        
        //  PRIORIDAD 1: COORDINADORA 
        if (user === 'coord.sjf' && pass === 'fontibon2026') {
            console.log('✅ Login COORDINADORA');
            localStorage.setItem('coordAccess', 'true');
            localStorage.setItem('coordUser', user);
            window.location.href = 'coordinadora.html';
            return;
        }
        
        
        if (profesores[user] && profesores[user] === pass) {
            console.log('✅ Login PROFESOR:', user);
            localStorage.setItem('loggedIn', 'true');
            localStorage.setItem('currentUser', user);
            document.getElementById('currentUser').textContent = user;
            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('mainContent').style.display = 'block';
            setTimeout(() => {
                window.actualizarDashboard();
                window.inicializarApp();
            }, 100);
        } else {
            console.log('❌ Login fallido');
            error.textContent = '❌ Usuario o contraseña incorrectos';
            error.style.color = '#e53e3e';
            document.getElementById('username').value = '';
            document.getElementById('password').value = '';
        }
    };
    
    document.getElementById('logoutBtn').onclick = () => {
        localStorage.removeItem('loggedIn');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('coordAccess');
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainContent').style.display = 'none';
        document.getElementById('loginError').textContent = '';
    };
    
    // Auto-login profesores
    if (localStorage.getItem('loggedIn') === 'true') {
        const user = localStorage.getItem('currentUser');
        document.getElementById('currentUser').textContent = user;
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
        setTimeout(() => window.inicializarApp(), 100);
    }
});


