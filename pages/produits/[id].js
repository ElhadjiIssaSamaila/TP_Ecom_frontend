import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { produits as produitsApi } from "../../lib/api";
import { useCart } from "../../lib/luhn_cart";

export default function DetailProduitPage() {
  const router = useRouter();
  const { id } = router.query;
  const { ajouter, articles } = useCart();
  const [produit, setProduit] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [ajoute, setAjoute] = useState(false);
  const [quantite, setQuantite] = useState(1);

  useEffect(() => {
    if (!id) return;
    produitsApi.detail(parseInt(id))
      .then(p => setProduit(p))
      .finally(() => setChargement(false));
  }, [id]);

  const ajouterAuPanier = () => {
    for (let i = 0; i < quantite; i++) ajouter(produit);
    setAjoute(true);
    setTimeout(() => setAjoute(false), 2000);
  };

  const emoji = (cat) => cat === "informatique" ? "PC" : cat === "video" ? "TV" : "ACC";

  const dejaDansPanier = articles.find(a => a.produit.id_produit === produit?.id_produit);

  const stockLabel = (stock) => {
    if (stock > 5) return "En stock";
    if (stock > 0) return "Stock limite";
    return "Rupture de stock";
  };

  const stockClass = (stock) => {
    if (stock > 5) return "bg-green-100 text-green-700";
    if (stock > 0) return "bg-orange-100 text-orange-600";
    return "bg-red-100 text-red-600";
  };

  if (chargement) return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl h-96 animate-pulse border border-gray-100" />
    </div>
  );

  if (!produit) return (
    <div className="text-center py-20">
      <p className="text-gray-500 font-medium">Produit introuvable.</p>
      <button onClick={() => router.back()} className="mt-4 text-blue-800 hover:underline text-sm">Retour</button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto">

      <div className="flex items-center gap-2 text-sm mb-6 text-gray-500">
        <button onClick={() => router.push("/accueil_produits")} className="hover:text-blue-800">Accueil</button>
        <span>/</span>
        <button onClick={() => router.push(`/produits?categorie=${produit.categorie}`)}
          className="hover:text-blue-800 capitalize">{produit.categorie}</button>
        <span>/</span>
        <span className="text-gray-800 font-medium">{produit.designation}</span>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">

          <div className="bg-gray-50 flex flex-col items-center justify-center p-12 border-r border-gray-100">
            <div className="text-9xl mb-6">
              {produit.categorie === "informatique" ? "💻" : produit.categorie === "video" ? "📺" : "🔌"}
            </div>
            <span className="bg-blue-50 text-blue-800 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full">
              {produit.categorie}
            </span>
          </div>

          <div className="p-8 flex flex-col">
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">{produit.designation}</h1>
            <p className="text-gray-400 text-sm mb-4">
              par <span className="font-semibold text-gray-600">{produit.marque}</span>
            </p>

            {produit.description && (
              <p className="text-gray-600 text-sm leading-relaxed mb-5 border-l-4 border-blue-800 pl-4 bg-blue-50 py-2 rounded-r-lg">
                {produit.description}
              </p>
            )}

            <div className="bg-gray-50 rounded-xl p-4 mb-5">
              <p className="text-4xl font-extrabold text-blue-800 mb-2">
                {parseFloat(produit.prix).toFixed(2)} OXFA
              </p>
              <span className={`text-sm font-semibold px-3 py-1 rounded-full inline-block ${stockClass(produit.stock)}`}>
                {stockLabel(produit.stock)}
                {produit.stock > 0 && produit.stock <= 5 ? ` (${produit.stock} restants)` : ""}
              </span>
            </div>

            {produit.stock > 0 && (
              <div className="flex items-center gap-3 mb-5">
                <span className="text-sm font-medium text-gray-700">Quantite :</span>
                <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                  <button onClick={() => setQuantite(q => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 font-bold text-gray-700">
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-gray-800">{quantite}</span>
                  <button onClick={() => setQuantite(q => Math.min(produit.stock, q + 1))}
                    className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 font-bold text-gray-700">
                    +
                  </button>
                </div>
                {dejaDansPanier && (
                  <span className="text-xs text-blue-600 font-medium">
                    ({dejaDansPanier.quantite} dans le panier)
                  </span>
                )}
              </div>
            )}

            <div className="space-y-3 mt-auto">
              <button onClick={ajouterAuPanier} disabled={produit.stock === 0}
                className={`w-full py-3.5 rounded-xl font-bold text-base transition ${
                  ajoute ? "bg-green-500 text-white" :
                  produit.stock === 0 ? "bg-gray-100 text-gray-400 cursor-not-allowed" :
                  "bg-blue-800 hover:bg-blue-700 text-white"
                }`}>
                {ajoute ? "Ajoute au panier !" : "Ajouter au panier"}
              </button>
              <button
                onClick={() => { ajouterAuPanier(); router.push("/panier"); }}
                disabled={produit.stock === 0}
                className="w-full py-3 rounded-xl font-semibold border-2 border-blue-800 text-blue-800 hover:bg-blue-50 transition disabled:opacity-40">
                Commander maintenant
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 grid grid-cols-3 divide-x divide-gray-100">
          {[
            { emoji: "🚚", text: "Livraison 24h" },
            { emoji: "🔒", text: "Paiement securise" },
            { emoji: "↩️", text: "Retour 30 jours" },
          ].map(item => (
            <div key={item.text} className="flex items-center justify-center gap-2 p-4 text-sm text-gray-500">
              <span>{item.emoji}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      <button onClick={() => router.back()}
        className="mt-6 text-sm text-blue-800 hover:underline font-medium">
        Retour aux produits
      </button>
    </div>
  );
}