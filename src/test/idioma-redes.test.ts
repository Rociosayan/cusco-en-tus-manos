import { expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { productos } from "@/lib/catalogo";
import { IdiomaContext, textos } from "@/lib/idioma";
import { perfil } from "@/lib/redes";
import { Redes } from "@/components/tienda/Redes";
import { armarMensajePedido } from "@/lib/mensaje-pedido";

it("traduce las 31 prendas sin alterar los códigos ni el importe", () => {
  const es = textos("es"), en = textos("en");
  expect(productos).toHaveLength(31);
  for (const p of productos) {
    expect(es.nombre(p)).toBe(p.nombre);
    expect(en.nombre(p)).not.toBe(p.nombre);
  }
  const datos = { nombre: "Prueba", ciudad: "Cusco", observacion: "Por la tarde" };
  const pedido = [{ codigo: "CHO-TRA-004", talla: "M/L", cantidad: 2 }];
  expect(armarMensajePedido(datos,pedido,"es")).toContain("120,00");
  const texto = armarMensajePedido(datos,pedido,"en");
  for(const parte of ["Llama sweater","120.00","Por la tarde","Cusco"]) expect(texto).toContain(parte);
});

it("muestra tres iconos sin enlaces en cabecera, contacto y pie y rechaza destinos incorrectos", () => {
  for (const props of [{cabecera:true}, {}, {pie:true}]) {
    const html = renderToStaticMarkup(createElement(Redes, props));
    expect(html.match(/<svg/g)).toHaveLength(3);
    for (const color of ["#FFDC80", "#F77737", "#C13584", "#833AB4", "#000000", "#25F4EE", "#FE2C55", "#0866FF"]) {
      expect(html).toContain(color);
    }
    expect(html).not.toMatch(/<a |<button|href=/);
    for (const red of ["Instagram", "TikTok", "Facebook"]) expect(html).toContain('aria-label="' + red + '"');
  }
  expect(perfil("Facebook","https://facebook.com.example.org/store")).toBeNull();
  expect(perfil("TikTok","https://tiktok.com/@example/video/42")).toBeNull();
  expect(perfil("Instagram","http://instagram.com/example")).toBeNull();
  expect(perfil("Facebook","https://facebook.com/login")).toBeNull();
});

it("enlaza solo las redes configuradas con títulos en ambos idiomas", () => {
  const cuentas = {Instagram:"https://www.instagram.com/example",TikTok:"https://www.tiktok.com/@example",Facebook:"https://www.facebook.com/example"};
  for (const idioma of ["es","en"] as const) {
    const html = renderToStaticMarkup(createElement(IdiomaContext.Provider,{value:idioma},createElement(Redes,{cuentas})));
    expect(html).toContain(idioma==="es"?"Síguenos":"Follow us");
    for(const url of Object.values(cuentas)) expect(html).toContain(url);
    expect(html.match(/noopener noreferrer/g)).toHaveLength(3);
  }
  const solo = renderToStaticMarkup(createElement(Redes,{cuentas:{...cuentas,Instagram:"",Facebook:""}}));
  expect(solo).toContain("TikTok");
  expect(solo.match(/<a /g)).toHaveLength(1);
  expect(solo.match(/role="img"/g)).toHaveLength(2);
});
