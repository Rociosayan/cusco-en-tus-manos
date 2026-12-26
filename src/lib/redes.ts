const dominios = { Instagram: "instagram.com", TikTok: "tiktok.com", Facebook: "facebook.com" };
export type Red = keyof typeof dominios;
export function perfil(red: Red, url: string) {
  if (!url.trim()) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.username || u.password || u.port || u.hostname.replace(/^www\./,"") !== dominios[red]) return null;
    const ruta = u.pathname.replace(/\/$/, "").slice(1);
    if (/^(accounts|login|share|sharer|reel|reels|explore|p|video|watch|groups|marketplace|profile\.php|login\.php)$/i.test(ruta)) return null;
    const patron = red === "TikTok" ? /^@[\w.]+$/ : /^[\w.-]+$/;
    return patron.test(ruta) ? u.origin + u.pathname : null;
  } catch { return null; }
}
