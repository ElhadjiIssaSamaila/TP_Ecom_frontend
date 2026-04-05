const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

// ============================================================
// DONNÉES MOCKÉES pour tester sans l'API Rails
// Mettre USE_MOCK = false quand l'API sera prête
// ============================================================
const USE_MOCK = true;

const MOCK_PRODUITS = [
  { id_produit: 1, designation: "Laptop ProBook 450", marque: "HP", prix: 899.99, categorie: "informatique", stock: 10,
    photo_url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&q=80" },
  { id_produit: 2, designation: "MacBook Air M2", marque: "Apple", prix: 1299.99, categorie: "informatique", stock: 5,
    photo_url: "https://images.unsplash.com/photo-1611186871525-13b8b1e1d4e1?w=400&q=80" },
  { id_produit: 3, designation: "SSD 1To NVMe", marque: "Samsung", prix: 129.99, categorie: "informatique", stock: 25,
    photo_url: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&q=80" },
  { id_produit: 4, designation: "Clavier Mecanique", marque: "Logitech", prix: 89.99, categorie: "informatique", stock: 15,
    photo_url: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80" },
  { id_produit: 5, designation: "TV OLED 55 pouces", marque: "LG", prix: 1199.99, categorie: "video", stock: 8,
    photo_url: "https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=400&q=80" },
  { id_produit: 6, designation: "Videoprojecteur 4K", marque: "Epson", prix: 699.99, categorie: "video", stock: 6,
    photo_url: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&q=80" },
  { id_produit: 7, designation: "Cable HDMI 2.1", marque: "Belkin", prix: 19.99, categorie: "divers", stock: 50,
    photo_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80" },
  { id_produit: 8, designation: "Multiprise USB-C", marque: "Anker", prix: 39.99, categorie: "divers", stock: 30,
    photo_url: "https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=400&q=80" },
];

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ============================================================
// Client HTTP réel
// ============================================================
function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("magasina_token");
}

function headers(extra = {}) {
  const h = { "Content-Type": "application/json", ...extra };
  const t = getToken();
  if (t) h["Authorization"] = `Bearer ${t}`;
  return h;
}

async function req(path, opts = {}) {
  const res = await fetch(`${API}${path}`, { ...opts, headers: headers(opts.headers) });
  const data = await res.json();
  if (!res.ok) throw { status: res.status, error: data.error || data.errors?.join(", ") || "Erreur" };
  return data;
}

// ── Produits ──────────────────────────────────────────────
export const produits = {
  liste: async (categorie, tri) => {
    if (USE_MOCK) {
      await sleep(300);
      let liste = [...MOCK_PRODUITS];
      if (categorie) liste = liste.filter(p => p.categorie === categorie);
      if (tri === "prix_asc")  liste.sort((a, b) => a.prix - b.prix);
      if (tri === "prix_desc") liste.sort((a, b) => b.prix - a.prix);
      if (tri === "marque")    liste.sort((a, b) => a.marque.localeCompare(b.marque));
      return liste;
    }
    const p = new URLSearchParams();
    if (categorie) p.set("categorie", categorie);
    if (tri) p.set("tri", tri);
    return req(`/produits${p.toString() ? "?" + p : ""}`);
  },
  detail: (id) => USE_MOCK
    ? Promise.resolve(MOCK_PRODUITS.find(p => p.id_produit === id))
    : req(`/produits/${id}`),
};

// ── Authentification ──────────────────────────────────────
export const auth = {
  inscription: (data) => USE_MOCK
    ? Promise.resolve({ token: "mock_token_123", client: { id_client: 1, nom: data.nom, prenom: data.prenom, email: data.email } })
    : req("/auth/inscription", { method: "POST", body: JSON.stringify(data) }),
  connexion: (email, mdp) => USE_MOCK
    ? email === "test@test.fr" && mdp === "123456"
      ? Promise.resolve({ token: "mock_token_123", client: { id_client: 1, nom: "Dupont", prenom: "Jean", email } })
      : Promise.reject({ error: "Email ou mot de passe incorrect" })
    : req("/auth/connexion", { method: "POST", body: JSON.stringify({ email, mot_de_passe: mdp }) }),
};

// ── Commandes ─────────────────────────────────────────────
export const commandes = {
  finaliser: (panier, livraison) => USE_MOCK
    ? Promise.resolve({ id_commande: Math.floor(Math.random() * 1000) + 1, montant_total: 0, statut: "validee" })
    : req("/commandes", { method: "POST", body: JSON.stringify({ panier, ...livraison }) }),
  historique: () => USE_MOCK
    ? Promise.resolve([])
    : req("/commandes"),
};

// ── Administration ────────────────────────────────────────
export const admin = {
  connexion: (email, mdp) => USE_MOCK
    ? email === "admin@magasina.fr" && mdp === "admin123"
      ? Promise.resolve({ token: "mock_admin_token", admin: { id: 1, nom: "Admin", email } })
      : Promise.reject({ error: "Identifiants incorrects" })
    : req("/admin/auth", { method: "POST", body: JSON.stringify({ email, mot_de_passe: mdp }) }),
  produits: {
    liste: () => USE_MOCK ? Promise.resolve(MOCK_PRODUITS) : req("/admin/produits"),
    ajouter: (data) => USE_MOCK ? Promise.resolve({ ...data, id_produit: Date.now() }) : req("/admin/produits", { method: "POST", body: JSON.stringify(data) }),
    modifier: (id, d) => USE_MOCK ? Promise.resolve({ ...d, id_produit: id }) : req(`/admin/produits/${id}`, { method: "PUT", body: JSON.stringify(d) }),
    supprimer: (id) => USE_MOCK ? Promise.resolve({}) : req(`/admin/produits/${id}`, { method: "DELETE" }),
  },
  commandes: {
    liste: () => USE_MOCK ? Promise.resolve([]) : req("/admin/commandes"),
    changerStatut: (id, statut) => USE_MOCK ? Promise.resolve({}) : req(`/admin/commandes/${id}`, { method: "PUT", body: JSON.stringify({ statut }) }),
  },
};