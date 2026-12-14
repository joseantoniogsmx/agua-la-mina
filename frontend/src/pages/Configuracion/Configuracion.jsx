import { useEffect, useState } from "react";
import { get, post, put } from "../../services/api";
import "./Configuracion.css";

const ROLES = ["ADMINISTRADOR", "CAJERO", "REPARTIDOR"];
const inicial = { nombre: "", username: "", password: "", roles: ["CAJERO"] };

export default function Configuracion() {
 const [usuarios,setUsuarios]=useState([]); const [form,setForm]=useState(inicial); const [editando,setEditando]=useState(null); const [cargando,setCargando]=useState(true); const [error,setError]=useState(""); const [mensaje,setMensaje]=useState("");
 const cargar=async()=>{try{setCargando(true);setUsuarios(await get("/usuarios"));setError("");}catch(e){setError(e.message);}finally{setCargando(false);}};
 useEffect(()=>{cargar();},[]);
 const cambiar=(e)=>setForm({...form,[e.target.name]:e.target.value});
 const toggleRol=(rol)=>setForm(f=>({...f,roles:f.roles.includes(rol)?f.roles.filter(x=>x!==rol):[...f.roles,rol]}));
 const limpiar=()=>{setForm(inicial);setEditando(null);};
 const guardar=async(e)=>{e.preventDefault();setError("");setMensaje("");try{if(editando){await put(`/usuarios/${editando}`,{...form,password:form.password||null,activo:usuarios.find(u=>u.id===editando)?.activo});setMensaje("Usuario actualizado.");}else{await post("/usuarios",form);setMensaje("Usuario creado.");}limpiar();await cargar();}catch(err){setError(err.message);}};
 const editar=(u)=>{setEditando(u.id);setForm({nombre:u.nombre,username:u.username,password:"",roles:u.roles||[]});setMensaje("");setError("");};
 const cambiarEstado=async(u)=>{try{await put(`/usuarios/${u.id}`,{nombre:u.nombre,username:u.username,password:null,roles:u.roles,activo:!u.activo});setMensaje(`Usuario ${u.activo?"desactivado":"activado"}.`);await cargar();}catch(e){setError(e.message);}};
 return <main className="usuarios-page"><header className="usuarios-header"><div><h1>Administración de usuarios</h1><p>Registra cuentas y administra sus permisos de acceso.</p></div></header>
 {error&&<div className="usuarios-alert error">{error}</div>}{mensaje&&<div className="usuarios-alert success">{mensaje}</div>}
 <section className="usuarios-panel"><h2>{editando?"Editar usuario":"Registrar usuario"}</h2><form onSubmit={guardar} className="usuarios-form">
 <label>Nombre completo<input name="nombre" value={form.nombre} onChange={cambiar} required maxLength="100"/></label>
 <label>Nombre de usuario<input name="username" value={form.username} onChange={cambiar} required maxLength="50" autoComplete="off"/></label>
 <label>{editando?"Nueva contraseña (opcional)":"Contraseña inicial"}<input name="password" type="password" value={form.password} onChange={cambiar} required={!editando} minLength="8" autoComplete="new-password" placeholder={editando?"Dejar en blanco para conservarla":"Mínimo 8 caracteres"}/></label>
 <fieldset><legend>Roles (puedes seleccionar varios)</legend><div className="usuarios-roles">{ROLES.map(r=><label key={r}><input type="checkbox" checked={form.roles.includes(r)} onChange={()=>toggleRol(r)}/>{r}</label>)}</div></fieldset>
 <div className="usuarios-actions"><button type="submit">{editando?"Guardar cambios":"Crear usuario"}</button>{editando&&<button type="button" className="secondary" onClick={limpiar}>Cancelar</button>}</div></form></section>
 <section className="usuarios-panel"><h2>Usuarios registrados</h2>{cargando?<p>Cargando usuarios…</p>:usuarios.length===0?<p>No hay usuarios registrados.</p>:<div className="usuarios-table-wrap"><table className="usuarios-table"><thead><tr><th>Nombre</th><th>Usuario</th><th>Roles</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{usuarios.map(u=><tr key={u.id}><td>{u.nombre}</td><td>{u.username}</td><td>{u.roles.join(", ")}</td><td><span className={u.activo?"estado activo":"estado inactivo"}>{u.activo?"Activo":"Inactivo"}</span></td><td><button type="button" className="small" onClick={()=>editar(u)}>Editar</button><button type="button" className="small secondary" onClick={()=>cambiarEstado(u)}>{u.activo?"Desactivar":"Activar"}</button></td></tr>)}</tbody></table></div>}</section></main>;
}
