// Base de datos mínima para el ranking del reto diario y el modo 1 contra 1.
// Guarda documentos JSON en Netlify Blobs. Solo acepta estas rutas:
//   rank/<uid>             {date,score,ord}     (cada jugador escribe solo el suyo)
//   name/<uid>             {name}
//   duel/<CODE>            {n,host,created}
//   duel/<CODE>/p/<uid>    {lvl,fin,fails,t}    (cada jugador escribe solo el suyo)
import { getStore } from "@netlify/blobs";

const ID = "[a-z0-9]{6,24}";
const WRITE = [
  [new RegExp(`^rank/(${ID})$`), 1],
  [new RegExp(`^name/(${ID})$`), 1],
  [/^duel\/([A-Z]{4})$/, 0],
  [new RegExp(`^duel/[A-Z]{4}/p/(${ID})$`), 1],
];
const LIST = [/^rank$/, /^duel\/[A-Z]{4}\/p$/];
// Las claves se guardan planas ("duel__ABCD__p__uid"): así una ruta nunca queda "dentro" de otra,
// lo que en el almacenamiento local de pruebas de Netlify (carpetas) daba error.
const K = (p) => p.split("/").join("__");
const P = (k) => k.split("__").join("/");
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  if (req.method !== "POST") return json({ error: "POST" }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ error: "json" }, 400); }
  const { op, path = "", data, ids, uid = "" } = b || {};
  const store = getStore({ name: "atl", consistency: "strong" });
  const canWrite = () => {
    for (const [re, own] of WRITE) { const m = path.match(re); if (m) return !own || m[1] === uid; }
    return false;
  };
  const okData = (d) => d && typeof d === "object" && !Array.isArray(d) && JSON.stringify(d).length < 2000;

  if (op === "get") {
    if (!/^(rank|name|duel)\//.test(path)) return json({ error: "path" }, 403);
    return json({ data: (await store.get(K(path), { type: "json" })) ?? null });
  }
  if (op === "set" || op === "update") {
    if (!canWrite() || !okData(data)) return json({ error: "forbidden" }, 403);
    let d = data;
    if (op === "update") {
      const old = await store.get(K(path), { type: "json" });
      if (!old) return json({ error: "missing" }, 404);
      d = { ...old, ...data };
    }
    await store.setJSON(K(path), d);
    return json({ ok: true });
  }
  if (op === "list") {
    if (!LIST.some((re) => re.test(path))) return json({ error: "path" }, 403);
    const depth = path.split("/").length + 1;
    const { blobs } = await store.list({ prefix: K(path) + "__" });
    const keys = blobs.map((x) => P(x.key)).filter((k) => k.split("/").length === depth).slice(0, 500);
    const items = await Promise.all(keys.map(async (k) => [k, await store.get(K(k), { type: "json" })]));
    return json({ items: items.filter(([, d]) => d) });
  }
  if (op === "names") {
    const list = (Array.isArray(ids) ? ids : []).filter((i) => new RegExp(`^${ID}$`).test(i)).slice(0, 20);
    const names = {};
    await Promise.all(list.map(async (i) => { const d = await store.get(K("name/" + i), { type: "json" }); if (d && d.name) names[i] = String(d.name).slice(0, 16); }));
    return json({ names });
  }
  return json({ error: "op" }, 400);
};

export const config = { path: "/api/db" };
