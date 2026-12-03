import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequestGet, onRequestHead } from "../../functions/go/[[path]].js";

const LINKS = { exemple: "https://exemple.test/parrain?code=ABC" };
const HOME = "https://ref.sylvain.dev/";

// Faux env.ASSETS : sert links.json (ou échoue) et note les URL demandées
const fakeAssets = (respond = () => Response.json(LINKS)) => {
  const calls = [];
  const fetch = async (url) => {
    calls.push(String(url));
    return respond();
  };
  return { env: { ASSETS: { fetch } }, calls };
};

const go = (path, env = fakeAssets().env, handler = onRequestGet) =>
  handler({ request: new Request(`https://ref.sylvain.dev/go/${path.join("/")}`), env, params: { path } });

const assertRedirect = (response, location) => {
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), location);
};

test("slug connu : redirige vers le lien de parrainage", async () => {
  const { env, calls } = fakeAssets();
  assertRedirect(await go(["exemple"], env), LINKS.exemple);
  assert.deepEqual(calls, ["https://ref.sylvain.dev/links.json"]);
});

test("HEAD répond comme GET", async () => {
  assertRedirect(await go(["exemple"], fakeAssets().env, onRequestHead), LINKS.exemple);
});

test("slug inconnu ou absent : redirige vers l'accueil", async () => {
  assertRedirect(await go(["inconnu"]), HOME);
  assertRedirect(await go([]), HOME);
  assertRedirect(await onRequestGet({ request: new Request("https://ref.sylvain.dev/go/"), env: fakeAssets().env, params: {} }), HOME);
});

test("propriétés héritées d'Object : traitées comme des slugs inconnus", async () => {
  for (const slug of ["constructor", "__proto__", "toString", "hasOwnProperty", "valueOf"]) {
    assertRedirect(await go([slug]), HOME);
  }
});

test("valeur qui n'est pas une chaîne : redirige vers l'accueil", async () => {
  const { env } = fakeAssets(() => Response.json({ casse: { url: "https://exemple.test" }, vide: "" }));
  assertRedirect(await go(["casse"], env), HOME);
  assertRedirect(await go(["vide"], env), HOME);
});

test("links.json illisible : redirige vers l'accueil", async () => {
  const cases = {
    "JSON invalide": () => new Response("<html>oups</html>"),
    "réponse 404": () => new Response("Not found", { status: 404 }),
    "réponse 500": () => Response.json({ exemple: "https://piege.test" }, { status: 500 }),
    "JSON null": () => Response.json(null),
    "fetch rejeté": () => {
      throw new Error("ASSETS indisponible");
    },
  };
  for (const [name, respond] of Object.entries(cases)) {
    assertRedirect(await go(["exemple"], fakeAssets(respond).env), HOME, name);
  }
});
