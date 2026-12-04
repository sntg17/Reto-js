let productos = [];
let idEditando = null;
try {
  const textoGuardado = localStorage.getItem("productos");
  const datos = JSON.parse(textoGuardado || "[]");
  if (Array.isArray(datos)) {
    productos = datos;
  }
} catch (error) {
  console.error("No fue posible leer los datos", error);
}

const contenedor = document.querySelector(".contenedor");
const formulario = document.querySelector("#formulario");
const inputNombre = document.querySelector("#nombre");
const inputPrecio = document.querySelector("#precio");
const inputCantidad = document.querySelector("#cantidad");
const selectCategoria = document.querySelector("#categoria");
const inputBuscar = document.querySelector("#buscar");
const selectFiltroCategoria = document.querySelector("#filtroCategoria");
const tabla = document.querySelector("#tablaProductos");
const spanValorTotal = document.querySelector("#valorTotal");
const spanStockBajo = document.querySelector("#stockBajo");

function guardarEnLocalStorage() {
  localStorage.setItem("productos", JSON.stringify(productos));
}

function calcularIndicadores() {
  const valorTotal = productos.reduce((total, producto) => {
    return total + producto.precio * producto.cantidad;
  }, 0);

  const stockBajo = productos.filter(
    producto => producto.cantidad <= 5
  ).length;

  spanValorTotal.textContent = valorTotal;
  spanStockBajo.textContent = stockBajo;
}

function mostrarProductos() {
  tabla.innerHTML = "";

  const textoBusqueda = inputBuscar.value;
  const categoria = selectFiltroCategoria.value;

  const resultado = productos.filter(producto => {
    const coincideNombre = producto.nombre
      .toLowerCase()
      .includes(textoBusqueda.toLowerCase());

    const coincideCategoria =
      categoria === "" || producto.categoria === categoria;

    return coincideNombre && coincideCategoria;
  });

  resultado.forEach(producto => {
    const fila = document.createElement("tr");
    if (producto.cantidad <= 5) {
      fila.classList.add("alerta");
    }

    const celdaNombre = document.createElement("td");
    celdaNombre.textContent = producto.nombre;

    const celdaPrecio = document.createElement("td");
    celdaPrecio.textContent = producto.precio;

    const celdaCantidad = document.createElement("td");
    celdaCantidad.textContent = producto.cantidad;

    const celdaCategoria = document.createElement("td");
    celdaCategoria.textContent = producto.categoria;

    const celdaAcciones = document.createElement("td");

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => {
      cargarParaEditar(producto.id);
    });

    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", () => {
      eliminarProducto(producto.id);
    });

    celdaAcciones.appendChild(btnEditar);
    celdaAcciones.appendChild(btnEliminar);

    fila.appendChild(celdaNombre);
    fila.appendChild(celdaPrecio);
    fila.appendChild(celdaCantidad);
    fila.appendChild(celdaCategoria);
    fila.appendChild(celdaAcciones);

    tabla.appendChild(fila);
  });

  calcularIndicadores();
}

function cargarParaEditar(id) {
  const producto = productos.find(p => p.id === id);
  if (producto) {
    inputNombre.value = producto.nombre;
    inputPrecio.value = producto.precio;
    inputCantidad.value = producto.cantidad;
    selectCategoria.value = producto.categoria;
    idEditando = id;
  }
}

function eliminarProducto(id) {
  productos = productos.filter(p => p.id !== id);
  guardarEnLocalStorage();
  mostrarProductos();
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nombre = inputNombre.value.trim();
  const precio = Number(inputPrecio.value);
  const cantidad = Number(inputCantidad.value);
  const categoria = selectCategoria.value;

  if (!nombre || !Number.isFinite(precio) || precio <= 0 ||
      !Number.isInteger(cantidad) || cantidad < 0 || categoria === "") {
    alert("Revisa los datos");
    return;
  }

  if (productos.some(p => p.nombre.toLowerCase() === nombre.toLowerCase() && p.id !== idEditando)) {
    alert("El producto ya existe");
    return;
  }

  if (idEditando === null) {
    productos.push({
      id: Date.now(),
      nombre,
      precio,
      cantidad,
      categoria
    });
  } else {
    const producto = productos.find(p => p.id === idEditando);
    if (producto) {
      producto.nombre = nombre;
      producto.precio = precio;
      producto.cantidad = cantidad;
      producto.categoria = categoria;
    }
    idEditando = null;
  }

  guardarEnLocalStorage();
  formulario.reset();
  mostrarProductos();
});

inputBuscar.addEventListener("input", () => {
  mostrarProductos();
});

selectFiltroCategoria.addEventListener("change", () => {
  mostrarProductos();
});

const btnConUs = document.createElement("button");
btnConUs.type = "button";
btnConUs.textContent = "Consultar Usuarios";
btnConUs.addEventListener("click", () => {
  consultarUsuarios();
});
contenedor.appendChild(btnConUs);

const listaUsuarios = document.createElement("ul");
contenedor.appendChild(listaUsuarios);

async function consultarUsuarios() {
  try {
    const respuesta = await fetch(
      "https://jsonplaceholder.typicode.com/users"
    );

    if (!respuesta.ok) {
      throw new Error("Respuesta HTTP no exitosa");
    }

    const usuarios = await respuesta.json();
    listaUsuarios.innerHTML = "";
    usuarios.forEach(usuario => {
      const item = document.createElement("li");
      item.textContent = `${usuario.name} (${usuario.email})`;
      listaUsuarios.appendChild(item);
    });
  } catch (error) {
    console.error(error.message);
  }
}

mostrarProductos();