import {
    db,
    storage,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    getDoc, // 👈 FALTABA
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from "./firebase.js";


//===========================
// VARIABLES
//===========================
const buscar=document.getElementById("buscar");
const tabla = document.getElementById("tablaProductos");

const modal = document.getElementById("modal");

const btnNuevo = document.getElementById("btnNuevo");

const cerrar = document.getElementById("cerrar");

const form = document.getElementById("formProducto");

let editando = false;

let idEditar = null;


//===========================
// ABRIR MODAL
//===========================

btnNuevo.onclick = () => {

    editando = false;

    idEditar = null;

    form.reset();

    modal.classList.add("active");

}


//===========================
// CERRAR MODAL
//===========================

cerrar.onclick = () => {

    modal.classList.remove("active");

}


//===========================
// CERRAR HACIENDO CLICK AFUERA
//===========================

modal.onclick = (e)=>{

    if(e.target==modal){

        modal.classList.remove("active");

    }

}


//===========================
// MOSTRAR PRODUCTOS
//===========================
buscar.addEventListener("keyup",()=>{

const texto=buscar.value.toLowerCase();

const filas=document.querySelectorAll("#tablaProductos tr");

filas.forEach(fila=>{

fila.style.display=fila.innerText
.toLowerCase()
.includes(texto)
?"":"none";

});

onSnapshot(collection(db,"productos"),(snapshot)=>{

    tabla.innerHTML="";
document.getElementById("totalProductos").innerHTML=snapshot.size;

let ofertas = 0;
tabla.innerHTML = "";

snapshot.forEach((docu) => {

    const p = docu.data();

    if (p.oferta) ofertas++;

    tabla.innerHTML += `
    <tr>
        <td><img src="${p.imagen}" width="70"></td>
        <td>${p.nombre}</td>
        <td>${p.categoria}</td>
        <td>$${p.precio}</td>
        <td>${p.stock}</td>
        <td>
            <button class="btnEditar" onclick="editarProducto('${docu.id}')">Editar</button>
            <button class="btnEliminar" onclick="eliminarProducto('${docu.id}')">Eliminar</button>
        </td>
    </tr>`;
});

document.getElementById("totalProductos").innerHTML = snapshot.size;
document.getElementById("totalOfertas").innerHTML = ofertas;

});
document.getElementById("totalOfertas").innerHTML=ofertas;
    snapshot.forEach((docu)=>{

        const p=docu.data();

        tabla.innerHTML+=`

<tr>

<td>

<img src="${p.imagen}" width="70">

</td>

<td>${p.nombre}</td>

<td>${p.categoria}</td>

<td>$${p.precio}</td>

<td>${p.stock}</td>

<td>

<button
class="btnEditar"
onclick="editarProducto('${docu.id}')">

Editar

</button>

<button
class="btnEliminar"
onclick="eliminarProducto('${docu.id}')">

Eliminar

</button>

</td>

</tr>

`;

    });

});
window.eliminarProducto = async(id)=>{

const confirmar=confirm("¿Eliminar producto?");

if(!confirmar) return;

await deleteDoc(doc(db,"productos",id));

}
window.editarProducto = async(id)=>{

    editando=true;

    idEditar=id;

    const documento=await getDoc(doc(db,"productos",id));

    const p=documento.data();

    document.getElementById("nombre").value=p.nombre;
    document.getElementById("descripcion").value=p.descripcion;
    document.getElementById("precio").value=p.precio;
    document.getElementById("precioAnterior").value=p.precioAnterior;
    document.getElementById("stock").value=p.stock;
    document.getElementById("categoria").value=p.categoria;
    document.getElementById("oferta").checked=p.oferta;

    document.getElementById("tituloModal").innerHTML="Editar Producto";

    modal.classList.add("active");

}
//======================================
// GUARDAR PRODUCTO
//======================================

form.addEventListener("submit", async(e)=>{

    e.preventDefault();

    const nombre=document.getElementById("nombre").value;
    const descripcion=document.getElementById("descripcion").value;
    const precio=Number(document.getElementById("precio").value);
    const precioAnterior=Number(document.getElementById("precioAnterior").value);
    const stock=Number(document.getElementById("stock").value);
    const categoria=document.getElementById("categoria").value;
    const oferta=document.getElementById("oferta").checked;

    const archivo=document.getElementById("imagen").files[0];

    let urlImagen="";

    //=========================
    // SUBIR IMAGEN
    //=========================

    if(archivo){

        const nombreArchivo=Date.now()+"_"+archivo.name;

        const referencia=ref(storage,"productos/"+nombreArchivo);

        await uploadBytes(referencia,archivo);

        urlImagen=await getDownloadURL(referencia);

    }

    //=========================
    // NUEVO PRODUCTO
    //=========================

    if(!editando){

        await addDoc(collection(db,"productos"),{

            nombre,
            descripcion,
            precio,
            precioAnterior,
            stock,
            categoria,
            oferta,
            imagen:urlImagen

        });

    }

    //=========================
    // EDITAR PRODUCTO
    //=========================

    else{

        const datos={

            nombre,
            descripcion,
            precio,
            precioAnterior,
            stock,
            categoria,
            oferta

        };

        if(urlImagen!=""){

            datos.imagen=urlImagen;

        }

        await updateDoc(doc(db,"productos",idEditar),datos);

    }

    modal.classList.remove("active");

    form.reset();

});
const preview=document.getElementById("preview");

document
.getElementById("imagen")
.addEventListener("change",(e)=>{

const archivo=e.target.files[0];

if(!archivo)return;

preview.src=URL.createObjectURL(archivo);

preview.style.display="block";

});