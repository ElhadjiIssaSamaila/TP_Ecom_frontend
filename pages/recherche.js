import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { produits as produitsApi } from "../lib/api";
import { useCart } from "../lib/luhn_cart";

export default function RecherchePage() {
  const router = useRouter();
  const { q } = router.query;
  const { ajouter } = useCart();
  const [resultats, setResultats] = useState([]);
  const [chargement, setChargement] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [ajoutes, setAjoutes] = useState({});

  useEffect(() => {
    if (q) setRecherche(q);
  }, [q]);

  useEffect(() => {
    if (!router.isReady) return;
    if (!q || q.trim() === "") { setResultats([]); return; }
    setChargement(true);
    produitsApi.liste().then(data => {
      const filtre = data.filter(p =>
        p.designation.toLowerCase().includes(q.toLowerCase()) ||
        p.marque.toLowerCase().includes(q.toLowerCase()) ||
        p.categorie.toLowerCase().includes(q.toLowerCase())
      );
      setResultats(filtre);
    }).finally(() => setChargement(false));
  }, [router.isReady, q]);

  const handleRecherche = (e) => {
    e.preventDefault();
    if (recherche.trim()) router.push(`/recherche?q=${encodeURIComponent(recherche.trim())}`);
  };

  const ajouterAuPanier = (produit) => {
    ajouter(produit);
    setAjoutes(prev => ({ ...prev, [produit.id_produit]: true }));
    setTimeout(() => setAjoutes(prev => ({ ...prev, [produit.id_produit]: false })), 1500);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Recherche</h1>

      <form onSubmit={handleRecherche} className="flex gap-3 mb-8">
        <input
          type="text"
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          placeholder="Rechercher un produit, une marque..."
          className="flex-1 border-2 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition"
        />
        <button type="submit" className="bg-blue-700 text-white px-6 py-3 rounded-xl hover:bg-blue-600 transition font-semibold">
          Rechercher
        </button>
      </form>

      {chargement && (
        <div className="text-center py-10 text-gray-500">Recherche en cours...</div>
      )}

      {!chargement && q && (
        <p className="text-sm text-gray-500 mb-4">
          {resultats.length} resultat(s) pour <strong>{q}</strong>
        </p>
      )}

      {!chargement && q && resultats.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl shadow">
          <p className="text-5xl mb-4">?</p>
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Aucun resultat trouve</h2>
          <p className="text-gray-500 text-sm">Essayez avec un autre mot-cle.</p>
        </div>
      )}

      {!chargement && resultats.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {resultats.map(p => (
            <div key={p.id_produit} className="bg-white rounded-xl shadow hover:shadow-md transition p-4 flex flex-col">
              <div className="bg-gray-100 rounded-lg h-36 flex items-center justify-center mb-3 text-4xl">
                {p.categorie === "informatique" ? "PC" : p.categorie === "video" ? "TV" : "??"}
              </div>
              <span className="text-xs text-blue-600 font-medium uppercase mb-1">{p.categorie}</span>
              <h3 onClick={() => router.push(`/produits/${p.id_produit}`)}
                className="font-semibold text-gray-800 text-sm mb-1 flex-1 cursor-pointer hover:text-blue-600 transition">
                {p.designation}
              </h3>
              <p className="text-xs text-gray-500 mb-2">{p.marque}</p>
              <div className="flex justify-between items-center mt-auto mb-3">
                <span className="font-bold text-blue-700">{parseFloat(p.prix).toFixed(2)} OXFA</span>
                <span className={`text-xs ${p.stock > 0 ? "text-green-600" : "text-red-500"}`}>
                  {p.stock > 0 ? "En stock" : "Rupture"}
                </span>
              </div>
              <button onClick={() => ajouterAuPanier(p)} disabled={p.stock === 0}
                className={`w-full py-2 rounded-lg text-sm font-semibold transition ${
                  ajoutes[p.id_produit] ? "bg-green-500 text-white" :
                  p.stock === 0 ? "bg-gray-200 text-gray-400 cursor-not-allowed" :
                  "bg-blue-700 text-white hover:bg-blue-600"
                }`}>
                {ajoutes[p.id_produit] ? "Ajoute !" : "Ajouter au panier"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}