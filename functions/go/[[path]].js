// Table slug → lien de parrainage, vide si links.json est illisible
async function loadLinks(env, url) {
  try {
    const response = await env.ASSETS.fetch(new URL("/links.json", url));
    if (!response.ok) return {};
    const links = await response.json();
    return links && typeof links === "object" ? links : {};
  } catch {
    return {};
  }
}

// Lien de parrainage du slug demandé, ou null s'il n'existe pas
async function resolve({ request, env, params }) {
  const url = new URL(request.url);
  const slug = (params.path || [])[0];
  const links = await loadLinks(env, url);
  // Object.hasOwn : « constructor », « __proto__ » ou « toString » ne sont pas des slugs
  const link = slug && Object.hasOwn(links, slug) && typeof links[slug] === "string" ? links[slug] : null;
  return { url, slug, link };
}

// /go/<slug> (GET et HEAD) : redirige vers le lien de parrainage, ou vers l'accueil si le slug est inconnu
export async function onRequestGet(context) {
  const { url, link } = await resolve(context);
  return Response.redirect(link || new URL("/", url), 302);
}

export const onRequestHead = onRequestGet;
