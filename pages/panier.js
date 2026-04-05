import { useRouter } from "next/router";
import { useCart } from "../lib/luhn_cart";

export default function PanierPage() {
  const router = useRouter();
  const { articles, modifierQuantite, retirer, total } = useCart();

  if (articles.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">🛒</p>
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Votre panier est vide</h2>
        <button onClick={() => router.push("/")}
          className="bg-blue-700 text-white px-6 py-3 rounded-xl hover:bg-blue-600 transition">
          Rechercher des produits
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">🛒 Mon Panier</h1>

      <div className="space-y-3 mb-6">
        {articles.map(({ produit, quantite }) => (
          <div key={produit.id_produit}
            className="bg-white rounded-xl shadow p-4 flex items-center gap-4">
            <div className="text-3xl w-12 text-center">
              {produit.categorie === "informatique" ? "💻" : produit.categorie === "video" ? "📺" : "🔌"}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800 text-sm">{produit.designation}</p>
              <p className="text-xs text-blue-600">{produit.marque}</p>
              <p className="text-sm font-bold text-gray-900 mt-1">{parseFloat(produit.prix).toFixed(2)} OXFA</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => modifierQuantite(produit.id_produit, quantite - 1)}
                className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-sm">−</button>
              <span className="w-8 text-center font-semibold">{quantite}</span>
              <button onClick={() => modifierQuantite(produit.id_produit, quantite + 1)}
                className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-sm">+</button>
            </div>
            <div className="w-24 text-right">
              <p className="font-bold text-gray-900">{(produit.prix * quantite).toFixed(2)} OXFA</p>
              <button onClick={() => retirer(produit.id_produit)}
                className="text-xs text-red-500 hover:text-red-700 mt-1">Retirer</button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-semibold text-gray-700">Total</span>
          <span className="text-2xl font-bold text-gray-900">{total.toFixed(2)} OXFA</span>
        </div>
        <div className="flex gap-3">
          <button onClick={() => router.push("/")}
            className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl hover:bg-gray-50 transition text-sm">
            ← Continuer mes achats
          </button>
          <button onClick={() => router.push("/commande/coordonnees")}
            className="flex-1 bg-blue-700 text-white py-3 rounded-xl hover:bg-blue-600 transition font-semibold">
            Commander →
          </button>
        </div>
      </div>
    </div>
  );
}