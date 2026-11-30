// Cliente HTTP centralizado. React se comunica con Gateway.
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const KEY = "pcshop_auth";

export function sesionActual() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

export function guardarSesion(respuesta) {
  const perfil = normalizarUsuario(respuesta.usuario);

  localStorage.setItem(KEY, JSON.stringify({
    token: respuesta.token,
    refreshToken: respuesta.refreshToken,
    usuario: perfil
  }));

  return perfil;
}

export function cerrarSesionApi() {
  localStorage.removeItem(KEY);
  localStorage.removeItem("usuarioActivo");
}

export function normalizarUsuario(u) {
  const roles = u.roles || [];

  const rol = roles.includes("ROLE_ADMIN")
    ? "admin"
    : roles.includes("ROLE_VENDEDOR")
      ? "vendedor"
      : "cliente";

  return {
    ...u,
    rut: u.run,
    ciudad: u.comuna,
    rol,
    roles
  };
}

export async function api(
  path,
  { method = "GET", body, headers = {}, retry = true } = {}
) {
  const sesion = sesionActual();
  const options = { method, headers: { ...headers } };

  if (sesion?.token) {
    options.headers.Authorization = `Bearer ${sesion.token}`;
  }

  if (body !== undefined && body !== null) {
    if (body instanceof FormData) {
      options.body = body;
    } else {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
  }

  let respuesta;

  try {
    respuesta = await fetch(BASE + path, options);
  } catch {
    throw new Error(
      "No se pudo conectar al servidor. Comprueba que Gateway esté en ejecución."
    );
  }

  if (
    respuesta.status === 401 &&
    retry &&
    sesion?.refreshToken &&
    !/^\/api\/v1\/auth\/(login|registro|refresh)$/.test(path)
  ) {
    const refrescada = await fetch(BASE + "/api/v1/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refreshToken: sesion.refreshToken
      })
    });

    if (refrescada.ok) {
      const { token } = await refrescada.json();

      localStorage.setItem(
        KEY,
        JSON.stringify({ ...sesion, token })
      );

      return api(path, {
        method,
        body,
        headers,
        retry: false
      });
    }

    cerrarSesionApi();
  }

  const tipo = respuesta.headers.get("content-type") || "";

  const datos = tipo.includes("application/json")
    ? await respuesta.json()
    : await respuesta.text();

  if (!respuesta.ok) {
    const mensaje = typeof datos === "string"
      ? datos
      : (
          datos?.error ||
          datos?.message ||
          Object.values(datos || {})[0]
        );

    throw new Error(mensaje || `Error HTTP ${respuesta.status}`);
  }

  return datos || null;
}

// PRODUCTOS

export const obtenerProductos = () =>
  api("/api/v1/productos");

export const obtenerProducto = (id) =>
  api(`/api/v1/productos/${encodeURIComponent(id)}`);

export const guardarProducto = (p, id) =>
  api(`/api/v1/productos${id ? `/${id}` : ""}`, {
    method: id ? "PUT" : "POST",
    body: p
  });

export const borrarProducto = (id) =>
  api(`/api/v1/productos/${id}`, {
    method: "DELETE"
  });

export const obtenerCategorias = () =>
  api("/api/v1/categorias");

// CONVERSIÓN AUTOMÁTICA DE IMÁGENES A PNG

async function convertirImagenAPng(archivo) {
  const limite = 5 * 1024 * 1024;

  if (!archivo || archivo.size === 0 || archivo.size > limite) {
    throw new Error("Selecciona una imagen de hasta 5 MB.");
  }

  let imagen;

  try {
    imagen = await createImageBitmap(
      archivo.slice(0, archivo.size)
    );
  } catch {
    throw new Error(
      "No se pudo leer la imagen. Selecciona un JPG, PNG o WEBP válido."
    );
  }

  const canvas = document.createElement("canvas");

  try {
    const contexto = canvas.getContext("2d");

    if (!contexto) {
      throw new Error("No se pudo preparar la imagen.");
    }

    let escala = Math.min(
      1,
      1600 / Math.max(imagen.width, imagen.height)
    );

    for (let intento = 0; intento < 8; intento++) {
      canvas.width = Math.max(
        1,
        Math.round(imagen.width * escala)
      );

      canvas.height = Math.max(
        1,
        Math.round(imagen.height * escala)
      );

      contexto.drawImage(
        imagen,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const png = await new Promise(resolve =>
        canvas.toBlob(resolve, "image/png")
      );

      if (!png || png.type !== "image/png") {
        throw new Error(
          "No se pudo convertir la imagen a PNG."
        );
      }

      if (png.size <= limite) {
        return new File([png], "producto.png", {
          type: "image/png"
        });
      }

      escala *= 0.75;
    }

    throw new Error(
      "No se pudo reducir la imagen a menos de 5 MB."
    );

  } finally {
    imagen.close();
  }
}

// SUBIDA DE IMAGEN AL BACKEND

export async function subirImagen(id, archivo) {
  const png = await convertirImagenAPng(archivo);

  const fd = new FormData();
  fd.append("file", png);

  return api(`/api/v1/productos/${id}/imagen`, {
    method: "POST",
    body: fd
  });
}

// USUARIOS

export const obtenerUsuarios = () =>
  api("/api/v1/usuarios");

export const actualizarUsuario = (id, cambios) =>
  api(`/api/v1/usuarios/${id}`, {
    method: "PUT",
    body: cambios
  });

export const eliminarUsuario = (id) =>
  api(`/api/v1/usuarios/${id}`, {
    method: "DELETE"
  });

// AUTENTICACIÓN

export const iniciarSesionApi = (correo, password) =>
  api("/api/v1/auth/login", {
    method: "POST",
    body: { correo, password }
  });

export const registrarUsuario = (datos) =>
  api("/api/v1/auth/registro", {
    method: "POST",
    body: datos
  });

export const usuarioActual = () =>
  api("/api/v1/auth/me");

// COMPRAS Y BOLETAS

export const comprar = (datos, operacionId) =>
  api("/api/v1/boletas", {
    method: "POST",
    headers: {
      "Idempotency-Key": operacionId
    },
    body: datos
  });

export const misCompras = () =>
  api("/api/v1/boletas/mis-compras");

// ARMADOR DE PC

export const validarArmado = (componentes) =>
  api("/api/v1/armador/validar", {
    method: "POST",
    body: { componentes }
  });

export const productosCompatibles = (categoria, ids) =>
  api(
    `/api/v1/armador/compatibles?categoria=${encodeURIComponent(categoria)}&con=${ids.join(",")}`
  );
