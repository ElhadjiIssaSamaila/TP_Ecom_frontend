import ProductImage from "../../components/ProductImage";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { produits as produitsApi } from "../../lib/api";
import { useCart } from "../../lib/luhn_cart";

export default function ProduitsPage() {
  const router = useRouter();
  const { categorie, tri } = router.query;
  const { ajouter } = useCart();
  const [liste, setListe] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [ajoutes, setAjoutes] = useState({});
  const [triLocal, setTriLocal] = useState(tri || "marque");

  useEffect(() => {
    if (!router.isReady) return;
    setChargement(true);
    setTriLocal(tri || "marque");
    produitsApi.liste(categorie, tri)
      .then(data => setListe(data || []))
      .finally(() => setChargement(false));
  }, [router.isReady, categorie, tri]);

  const ajouterAuPanier = (produit) => {
    ajouter(produit);
    setAjoutes(prev => ({ ...prev, [produit.id_produit]: true }));
    setTimeout(() => setAjoutes(prev => ({ ...prev, [produit.id_produit]: false })), 1500);
  };

  const changerTri = (nouveauTri) => {
    setTriLocal(nouveauTri);
    router.push(`/produits?categorie=${categorie || ""}&tri=${nouveauTri}`, undefined, { shallow: true });
  };

  const emoji = (cat) => cat === "informatique" ? "💻" : cat === "video" ? "📺" : "🔌";

  return (
    <div>
      {/* EN-TETE */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <button onClick={() => router.push("/accueil_produits")}
                className="text-blue-800 hover:underline text-sm font-medium">Accueil</button>
              <span className="text-gray-300">/</span>
              <span className="text-sm text-gray-600 capitalize">{categorie || "Tous"}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              {emoji(categorie)} {categorie ? categorie.charAt(0).toUpperCase() + categorie.slice(1) : "Tous les produits"}
              <span className="text-sm font-normal text-gray-400 ml-2">{liste.length} produits</span>
            </h1>
          </div>

          {/* FILTRES CATEGORIES */}
          <div className="flex gap-2 flex-wrap">
            {["informatique", "video", "divers"].map(c => (
              <button key={c} onClick={() => router.push(`/produits?categorie=${c}&tri=${triLocal}`)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition ${
                  categorie === c ? "border-blue-800 bg-blue-800 text-white" : "border-gray-200 text-gray-600 hover:border-blue-800"
                }`}>
                {emoji(c)} {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* TRI */}
        <div className="flex gap-2 mt-4 flex-wrap">
          <span className="text-xs text-gray-500 font-medium self-center">Trier :</span>
          {[
            { val: "marque", label: "Marque A-Z" },
            { val: "prix_asc", label: "Prix croissant" },
            { val: "prix_desc", label: "Prix decroissant" },
          ].map(t => (
            <button key={t.val} onClick={() => changerTri(t.val)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                triLocal === t.val ? "bg-blue-800 text-white border-blue-800" : "border-gray-200 text-gray-600 hover:border-blue-800"
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* CHARGEMENT */}
      {chargement && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-64 animate-pulse border border-gray-100" />
          ))}
        </div>
      )}

      {/* AUCUN PRODUIT */}
      {!chargement && liste.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-gray-500 font-medium">Aucun produit trouve.</p>
        </div>
      )}

      {/* GRILLE PRODUITS */}
      {!chargement && liste.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {liste.map(p => (
            <div key={p.id_produit}
              className="bg-white rounded-2xl border border-gray-100 hover:shadow-lg hover:border-blue-200 transition overflow-hidden group flex flex-col">

              {/* IMAGE */}
<div onClick={() => router.push(`/produits/${p.id_produit}`)}
  className="cursor-pointer overflow-hidden bg-gray-50 h-44 group-hover:bg-blue-50 transition flex items-center justify-center">
  {p.photo_url ? (
    <img src={p.photo_url} alt={p.designation}
      className="w-full h-full object-contain p-2"
      onError={e => { e.target.style.display="none"; e.target.parentElement.innerHTML = `<span class='text-6xl'>${emoji(p.categorie)}</span>`; }} />
  ) : (
    <span className="text-6xl">{emoji(p.categorie)}</span>
  )}
</div>

              {/* CONTENU */}
              <div className="p-4 flex flex-col flex-1">
                <span className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-1">{p.categorie}</span>
                <h3 onClick={() => router.push(`/produits/${p.id_produit}`)}
                  className="font-bold text-gray-800 text-sm mb-1 cursor-pointer hover:text-blue-800 transition leading-snug flex-1">
                  {p.designation}
                </h3>
                <p className="text-xs text-gray-400 mb-3">{p.marque}</p>

                <div className="flex justify-between items-center mb-3">
                  <span className="text-xl font-extrabold text-blue-800">{parseFloat(p.prix).toFixed(2)} OXFA</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    p.stock > 5 ? "bg-green-100 text-green-700" :
                    p.stock > 0 ? "bg-orange-100 text-orange-600" :
                    "bg-red-100 text-red-600"
                  }`}>
                    {p.stock > 5 ? "En stock" : p.stock > 0 ? `Plus que ${p.stock}` : "Rupture"}
                  </span>
                </div>

                <button onClick={() => ajouterAuPanier(p)} disabled={p.stock === 0}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold transition ${
                    ajoutes[p.id_produit] ? "bg-green-500 text-white" :
                    p.stock === 0 ? "bg-gray-100 text-gray-400 cursor-not-allowed" :
                    "bg-blue-800 hover:bg-blue-700 text-white"
                  }`}>
                  {ajoutes[p.id_produit] ? "Ajoute au panier !" : "Ajouter au panier"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}