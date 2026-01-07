
let usuarioActual = null;
let materiaSeleccionadaId = null;
const API_URL = 'http://localhost:3000'; 

document.addEventListener('DOMContentLoaded', () => {

    // --- LOGIN ---
    const formLogin = document.getElementById('formLogin');
    if (formLogin) {
        formLogin.addEventListener('submit', async (e) => {
            e.preventDefault();
            const cedula = document.getElementById('loginCedula').value;
            const clave = document.getElementById('loginClave').value;

            try {
                const res = await fetch(`${API_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ cedula, clave })
                });
                const data = await res.json();

                if (res.ok) {
                    usuarioActual = data.usuario;
                    iniciarSesion();
                } else {
                    alert("Error: " + data.msg);
                }
            } catch (error) {
                console.error(error);
                alert("Error conectando al servidor. Revisa que 'node server.js' esté corriendo.");
            }
        });
    }

    function iniciarSesion() {
        document.getElementById('vistaLogin').classList.add('d-none');
        document.getElementById('vistaDashboard').classList.remove('d-none');
        document.getElementById('userNombreDisplay').textContent = `${usuarioActual.nombre} (${usuarioActual.rol || 'estudiante'})`;

        if (usuarioActual.rol === 'estudiante') {
            document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
        }
        cargarUsuarios(); 
    }

    const btnSalir = document.getElementById('btnSalir');
    if(btnSalir) btnSalir.addEventListener('click', () => location.reload());

    // --- NAVEGACIÓN ---
    const navUsuarios = document.getElementById('navUsuarios');
    if (navUsuarios) {
        navUsuarios.addEventListener('click', (e) => {
            activarLink(e.target);
            document.getElementById('panelUsuarios').classList.remove('d-none');
            document.getElementById('panelMaterias').classList.add('d-none');
            cargarUsuarios();
        });
    }

    const navMaterias = document.getElementById('navMaterias');
    if (navMaterias) {
        navMaterias.addEventListener('click', (e) => {
            activarLink(e.target);
            document.getElementById('panelUsuarios').classList.add('d-none');
            document.getElementById('panelMaterias').classList.remove('d-none');
            document.getElementById('vistaListaMaterias').classList.remove('d-none');
            document.getElementById('vistaNotasMateria').classList.add('d-none');
            cargarMaterias();
        });
    }

    function activarLink(elemento) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        elemento.classList.add('active');
    }

    // --- USUARIOS ---
    const inputBuscarUsuario = document.getElementById('inputBuscarUsuario');
    if (inputBuscarUsuario) inputBuscarUsuario.addEventListener('keyup', cargarUsuarios);

    const btnCrearUsuario = document.getElementById('btnCrearUsuario');
    if (btnCrearUsuario) {
        btnCrearUsuario.addEventListener('click', () => {
            document.getElementById('formUsuario').reset();
            document.getElementById('userId').value = ''; 
        });
    }

    const formUsuario = document.getElementById('formUsuario');
    if (formUsuario) {
        formUsuario.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('userId').value;
            const data = {
                cedula: document.getElementById('userCedula').value,
                nombre: document.getElementById('userNombre').value,
                clave: document.getElementById('userClave').value,
                rol: document.getElementById('userRol').value
            };

            let url = `${API_URL}/usuarios`;
            let method = 'POST';
            if (id) {
                url = `${API_URL}/usuarios/${id}`;
                method = 'PUT';
            }

            await fetch(url, {
                method: method,
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            const modalEl = document.getElementById('modalUsuario');
            const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
            modal.hide();
            document.getElementById('formUsuario').reset();
            cargarUsuarios();
        });
    }

    // --- MATERIAS ---
    const inputBuscarMateria = document.getElementById('inputBuscarMateria');
    if (inputBuscarMateria) inputBuscarMateria.addEventListener('keyup', cargarMaterias);

    const formMateria = document.getElementById('formMateria');
    if (formMateria) {
        formMateria.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                nombre_materia: document.getElementById('matNombre').value,
                profesor: document.getElementById('matProfesor').value,
                dia: document.getElementById('matDia').value,
                hora_inicio: document.getElementById('matInicio').value,
                hora_fin: document.getElementById('matFin').value
            };
            await fetch(`${API_URL}/api/materias`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            const modalEl = document.getElementById('modalMateria');
            const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
            modal.hide();
            cargarMaterias();
        });
    }

    // --- NOTAS ---
    const btnCerrarNotas = document.getElementById('btnCerrarNotas');
    if (btnCerrarNotas) {
        btnCerrarNotas.addEventListener('click', () => {
            document.getElementById('vistaNotasMateria').classList.add('d-none');
            document.getElementById('vistaListaMaterias').classList.remove('d-none');
        });
    }

    const btnGuardarNota = document.getElementById('btnGuardarNota');
    if (btnGuardarNota) {
        btnGuardarNota.addEventListener('click', async () => {
            const estudianteId = document.getElementById('selectEstudianteNota').value;
            const calif = document.getElementById('inputCalificacion').value;
            if(!calif) return alert("Ingrese calificación");

            await fetch(`${API_URL}/api/notas`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ usuario_id: estudianteId, materia_id: materiaSeleccionadaId, calificacion: calif })
            });
            alert("Nota guardada");
            document.getElementById('inputCalificacion').value = '';
            cargarNotasDeMateria();
        });
    }
}); 


async function cargarUsuarios() {
    try {
        const res = await fetch(`${API_URL}/usuarios`);
        const usuarios = await res.json();
        const tbody = document.getElementById('tablaUsuarios');
        if(!tbody) return;
        tbody.innerHTML = '';
        const busqueda = document.getElementById('inputBuscarUsuario') ? document.getElementById('inputBuscarUsuario').value.toLowerCase() : '';
        
        usuarios.forEach(u => {
            if(u.nombre.toLowerCase().includes(busqueda) || u.cedula.includes(busqueda)) {
                let acciones = '';
                if(usuarioActual && usuarioActual.rol === 'admin') {
                    acciones = `<button class="btn btn-sm btn-warning" onclick="prepararEditarUsuario(${u.id})">✏️</button>
                                <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${u.id})">🗑️</button>`;
                }
                tbody.innerHTML += `<tr><td>${u.id}</td><td>${u.cedula}</td><td>${u.nombre}</td><td>${u.rol || 'estudiante'}</td><td>${acciones}</td></tr>`;
            }
        });
    } catch (error) { console.error(error); }
}

async function cargarMaterias() {
    try {
        const res = await fetch(`${API_URL}/api/materias`);
        const materias = await res.json();
        const tbody = document.getElementById('tablaMaterias');
        if(!tbody) return;
        tbody.innerHTML = '';
        const busqueda = document.getElementById('inputBuscarMateria') ? document.getElementById('inputBuscarMateria').value.toLowerCase() : '';

        materias.forEach(m => {
            if(m.nombre_materia.toLowerCase().includes(busqueda)) {
                let btnEliminar = '';
                if(usuarioActual && usuarioActual.rol === 'admin') btnEliminar = `<button class="btn btn-sm btn-danger" onclick="eliminarMateria(${m.id})">🗑️</button>`;
                tbody.innerHTML += `<tr><td>${m.id}</td><td>${m.nombre_materia}</td><td>${m.profesor}</td><td>${m.dia} (${m.hora_inicio}-${m.hora_fin})</td>
                    <td><button class="btn btn-sm btn-info text-white" onclick="abrirNotas(${m.id}, '${m.nombre_materia}')">📋 Notas</button>${btnEliminar}</td></tr>`;
            }
        });
    } catch (error) { console.error(error); }
}

window.prepararEditarUsuario = async (id) => {
    const res = await fetch(`${API_URL}/usuarios/${id}`);
    const u = await res.json();
    document.getElementById('userId').value = u.id;
    document.getElementById('userCedula').value = u.cedula;
    document.getElementById('userNombre').value = u.nombre;
    document.getElementById('userClave').value = u.clave;
    document.getElementById('userRol').value = u.rol || 'estudiante';
    const modal = new bootstrap.Modal(document.getElementById('modalUsuario'));
    modal.show();
};

window.eliminarUsuario = async (id) => {
    if(!confirm("¿Eliminar usuario?")) return;
    await fetch(`${API_URL}/usuarios/${id}`, { method: 'DELETE' });
    cargarUsuarios();
};

window.eliminarMateria = async (id) => {
    if(!confirm("¿Borrar materia?")) return;
    await fetch(`${API_URL}/api/materias/${id}`, { method: 'DELETE' });
    cargarMaterias();
};

window.abrirNotas = async (idMateria, nombreMateria) => {
    materiaSeleccionadaId = idMateria;
    document.getElementById('lblMateriaNombre').innerText = nombreMateria;
    document.getElementById('vistaListaMaterias').classList.add('d-none');
    document.getElementById('vistaNotasMateria').classList.remove('d-none');
    cargarNotasDeMateria();
    if(usuarioActual && usuarioActual.rol === 'admin') cargarSelectEstudiantes();
};

async function cargarNotasDeMateria() {
    const res = await fetch(`${API_URL}/api/notas/${materiaSeleccionadaId}`);
    let notas = await res.json();
    const tbody = document.getElementById('tablaNotas');
    tbody.innerHTML = '';
    if(usuarioActual && usuarioActual.rol === 'estudiante') notas = notas.filter(n => n.cedula === usuarioActual.cedula);
    notas.forEach(n => tbody.innerHTML += `<tr><td>${n.nombre_estudiante}</td><td>${n.cedula}</td><td class="fw-bold">${n.calificacion}</td></tr>`);
}

async function cargarSelectEstudiantes() {
    const res = await fetch(`${API_URL}/api/estudiantes`);
    const estudiantes = await res.json();
    const select = document.getElementById('selectEstudianteNota');
    select.innerHTML = '';
    estudiantes.forEach(e => select.innerHTML += `<option value="${e.id}">${e.nombre} - ${e.cedula}</option>`);
}