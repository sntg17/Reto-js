let productos = JSON.parse(localStorage.getItem('inventario')) || [];
let editando = -1;

const form = document.getElementById('form');
const tabla = document.getElementById('tabla');
const buscar = document.getElementById('buscar');
const filtro = document.getElementById('filtro');
const totalSpan = document.getElementById('total');
const alerta = document.getElementById('alerta');
const btnGuardar = document.getElementById('btnGuardar');

function guardar() {
  localStorage.setItem('inventario', JSON.stringify(productos));
}

function actualizarSelect() {
  const actual = filtro.value;
  const categorias = [];

  for (let i = 0; i < productos.length; i++) {
    if (!categorias.includes(productos[i].categoria)) {
      categorias.push(productos[i].categoria);
    }
  }

  filtro.innerHTML = '<option value="">Todas las categorías</option>';
  for (let i = 0; i < categorias.length; i++) {
    filtro.innerHTML += `<option value="${categorias[i]}">${categorias[i]}</option>`;
  }
  filtro.value = actual;
}

function renderizar() {
  tabla.innerHTML = '';
  let sumaTotal = 0;
  let hayStockBajo = false;

  for (let i = 0; i < productos.length; i++) {
    const p = productos[i];
    sumaTotal += p.precio * p.cantidad;
    if (p.cantidad < 5) {
      hayStockBajo = true;
    }

    const coincideNombre = p.nombre.toLowerCase().includes(buscar.value.toLowerCase());
    const coincideCat = filtro.value === '' || p.categoria === filtro.value;

    if (coincideNombre && coincideCat) {
      const claseFila = p.cantidad < 5 ? 'class="stock-bajo"' : '';
      tabla.innerHTML += `
        <tr ${claseFila}>
          <td>${p.nombre}</td>
          <td>$${p.precio.toFixed(2)}</td>
          <td>${p.cantidad}</td>
          <td>${p.categoria}</td>
          <td>
            <button class="btn-editar" onclick="editar(${i})">Editar</button>
            <button class="btn-borrar" onclick="borrar(${i})">Eliminar</button>
          </td>
        </tr>
      `;
    }
  }

  totalSpan.textContent = sumaTotal.toFixed(2);
  alerta.style.display = hayStockBajo ? 'inline' : 'none';
  actualizarSelect();
}

form.addEventListener('submit', function(e) {
  e.preventDefault();

  const item = {
    nombre: document.getElementById('nombre').value.trim(),
    precio: parseFloat(document.getElementById('precio').value),
    cantidad: parseInt(document.getElementById('cantidad').value),
    categoria: document.getElementById('categoria').value.trim()
  };

  if (editando === -1) {
    productos.push(item);
  } else {
    productos[editando] = item;
    editando = -1;
    btnGuardar.textContent = 'Agregar';
  }

  guardar();
  form.reset();
  renderizar();
});

function editar(index) {
  const p = productos[index];
  document.getElementById('nombre').value = p.nombre;
  document.getElementById('precio').value = p.precio;
  document.getElementById('cantidad').value = p.cantidad;
  document.getElementById('categoria').value = p.categoria;
  editando = index;
  btnGuardar.textContent = 'Guardar';
}

function borrar(index) {
  productos.splice(index, 1);
  guardar();
  renderizar();
}

buscar.addEventListener('input', renderizar);
filtro.addEventListener('change', renderizar);

renderizar();