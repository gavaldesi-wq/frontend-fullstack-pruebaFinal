import { describe, it, expect } from 'vitest';
import {
  validarNombre,
  validarCorreo,
  validarTelefono,
  validarRut,
  validarPassword,
  validarTexto
} from "../src/js/validaciones.js";

describe("Validaciones de formularios", () => {

  it("acepta un nombre válido", () => {
    expect(validarNombre("Gabriel Valdes")).toBe(true);
  });

  it("rechaza un nombre que contiene números", () => {
    expect(validarNombre("Gabriel123")).toBe(false);
  });

  it("acepta un correo con formato válido", () => {
    expect(validarCorreo("gabriel@correo.cl")).toBe(true);
  });

  it("rechaza un correo sin arroba", () => {
    expect(validarCorreo("gabrielcorreo.cl")).toBe(false);
  });

  it("acepta un teléfono chileno válido", () => {
    expect(validarTelefono("+56912345678")).toBe(true);
  });

  it("rechaza un teléfono demasiado corto", () => {
    expect(validarTelefono("91234")).toBe(false);
  });

  it("acepta un RUT chileno válido", () => {
    expect(validarRut("12.345.678-5")).toBe(true);
  });

  it("rechaza un RUT sin guion", () => {
    expect(validarRut("123456785")).toBe(false);
  });

  it("acepta una contraseña con mayúscula, número y carácter especial", () => {
    expect(validarPassword("Clave123!")).toBe(true);
  });

  it("rechaza una contraseña sin número ni carácter especial", () => {
    expect(validarPassword("Clavesecreta")).toBe(false);
  });

  it("valida texto usando el mínimo indicado", () => {
    expect(validarTexto("Santiago", 3)).toBe(true);
    expect(validarTexto("St", 3)).toBe(false);
  });
});