import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { produits as produitsApi } from "../lib/api";
import { useCart } from "../lib/luhn_cart";

export default function Accueil() {
  const router = useRouter();
  const { ajouter } = useCart();
  const [produitsFeatured, setProduitsFeatured] = useState([]);
  const [ajoutes, setAjoutes] = useState({});
  const [bannerIndex, setBannerIndex] = useState(0);

  const banners = [
    { title: "Informatique", sub: "PC, SSD, claviers et bien plus", btn: "informatique", emoji: "💻" },
    { title: "Video", sub: "Les meilleures TV et projecteurs 4K", btn: "video", emoji: "📺" },
    { title: "Divers", sub: "Cables, multiprise et accessoires", btn: "divers", emoji: "🔌" },
  ];

  useEffect(() => {
    produitsApi.liste().then(data => setProduitsFeatured((data || []).slice(0, 4)));
    const interval = setInterval(() => setBannerIndex(i => (i + 1) % banners.length), 4000);
    return () => clearInterval(interval);
  }, []);

  const ajouterAuPanier = (produit) => {
    ajouter(produit);
    setAjoutes(prev => ({ ...prev, [produit.id_produit]: true }));
    setTimeout(() => setAjoutes(prev => ({ ...prev, [produit.id_produit]: false })), 1500);
  };

  const banner = banners[bannerIndex];

  const emoji = (cat) => cat === "informatique" ? "💻" : cat === "video" ? "📺" : "🔌";

  return (
    <div className="space-y-8">

      {/* HERO BANNER */}
      <div className="bg-blue-800 rounded-2xl p-12 text-white flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-300 mb-2">Magasina</p>
          <h1 className="text-4xl font-extrabold mb-2">{banner.title}</h1>
          <p className="text-blue-200 text-lg mb-6">{banner.sub}</p>
          <button onClick={() => router.push(`/produits?categorie=${banner.btn}`)}
            className="bg-white text-blue-800 font-bold px-8 py-3 rounded-xl hover:bg-blue-50 transition">
            Voir les produits
          </button>
        </div>
        <div className="text-8xl hidden md:block opacity-90">{banner.emoji}</div>
      </div>

      {/* DOTS */}
      <div className="flex justify-center gap-2 -mt-4">
        {banners.map((_, i) => (
          <button key={i} onClick={() => setBannerIndex(i)}
            className={`w-2.5 h-2.5 rounded-full transition ${i === bannerIndex ? "bg-blue-800" : "bg-gray-300"}`} />
        ))}
      </div>

      {/* CATEGORIES */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">Nos categories</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { value: "informatique", label: "Informatique", emoji: "💻" },
            { value: "video", label: "Video", emoji: "📺" },
            { value: "divers", label: "Divers", emoji: "🔌" },
          ].map(c => (
            <button key={c.value} onClick={() => router.push(`/produits?categorie=${c.value}`)}
              className="bg-white border-2 border-gray-100 hover:border-blue-800 rounded-2xl p-6 text-center hover:shadow-md transition group">
              <p className="text-4xl mb-2 group-hover:scale-110 transition-transform inline-block">{c.emoji}</p>
              <p className="font-bold text-gray-800">{c.label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* PRODUITS VEDETTES */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Produits vedettes</h2>
          <button onClick={() => router.push("/produits?categorie=informatique")}
            className="text-sm text-blue-800 hover:underline font-medium">Voir tout</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {produitsFeatured.map(p => (
            <div key={p.id_produit} className="bg-white rounded-2xl border border-gray-100 hover:shadow-lg transition overflow-hidden group">
              <div onClick={() => router.push(`/produits/${p.id_produit}`)}
                className="bg-gray-50 h-36 cursor-pointer group-hover:bg-blue-50 transition overflow-hidden flex items-center justify-center">
                {p.photo_url ? (
                  <img src={p.photo_url} alt={p.designation}
                    className="w-full h-full object-contain p-2"
                    onError={e => { e.target.style.display = "none"; }} />
                ) : (
                  <span className="text-5xl">{emoji(p.categorie)}</span>
                )}
              </div>
              <div className="p-3">
                <p onClick={() => router.push(`/produits/${p.id_produit}`)}
                  className="text-sm font-semibold text-gray-800 mb-1 cursor-pointer hover:text-blue-800 leading-tight">
                  {p.designation}
                </p>
                <p className="text-xs text-gray-400 mb-2">{p.marque}</p>
                <p className="text-lg font-extrabold text-blue-800 mb-2">{parseFloat(p.prix).toFixed(2)} OXFA</p>
                <button onClick={() => ajouterAuPanier(p)}
                  className={`w-full py-2 rounded-lg text-xs font-bold transition ${
                    ajoutes[p.id_produit] ? "bg-green-500 text-white" : "bg-blue-800 hover:bg-blue-700 text-white"
                  }`}>
                  {ajoutes[p.id_produit] ? "Ajoute !" : "Ajouter au panier"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PROMO BANNERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-blue-800 rounded-2xl p-6 text-white flex justify-between items-center cursor-pointer hover:bg-blue-700 transition"
          onClick={() => router.push("/produits?categorie=informatique&tri=prix_asc")}>
          <div>
            <p className="font-bold text-lg">Meilleurs prix</p>
            <p className="text-sm text-blue-200">Decouvrez nos offres</p>
          </div>
          <span className="text-5xl">🏷️</span>
        </div>
        <div className="bg-white border-2 border-blue-800 rounded-2xl p-6 flex justify-between items-center cursor-pointer hover:bg-blue-50 transition"
          onClick={() => router.push("/recherche")}>
          <div>
            <p className="font-bold text-lg text-blue-800">Recherche rapide</p>
            <p className="text-sm text-gray-500">Trouvez ce qu'il vous faut</p>
          </div>
          <span className="text-5xl">🔍</span>
        </div>
      </div>

      {/* GARANTIES */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
          {[
            { emoji: "🚚", title: "Livraison rapide", desc: "Expedition sous 24h" },
            { emoji: "🔒", title: "Paiement securise", desc: "Verification Luhn" },
            { emoji: "↩️", title: "Retours faciles", desc: "30 jours" },
            { emoji: "💬", title: "Support client", desc: "7j/7" },
          ].map(item => (
            <div key={item.title} className="text-center p-5">
              <p className="text-2xl mb-1">{item.emoji}</p>
              <p className="font-semibold text-gray-800 text-sm">{item.title}</p>
              <p className="text-xs text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}