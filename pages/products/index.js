import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { produits as produitsApi } from "../../lib/api";
import { useCart } from "../../lib/luhn_cart";

function CarteProduiit({ produit }) {
  const { ajouter } = useCart();
  const [ajoute, setAjoute] = useState(false);

  const handleAjouter = () => {
    ajouter(produit);
    setAjoute(true);
    setTimeout(() => setAjoute(false), 1500);
  };

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-md transition overflow-hidden flex flex-col">
      <div className="h-40 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
        {produit.photo_url ? (
          <img src={produit.photo_url} alt={produit.designation} className="h-full w-full object-cover" />
        ) : (
          <span className="text-4xl">
            {produit.categorie === "informatique" ? "💻" : produit.categorie === "video" ? "📺" : "🔌"}
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs text-blue-600 font-medium uppercase">{produit.marque}</span>
        <h3 className="font-semibold text-gray-800 text-sm mt-1 leading-snug line-clamp-2">{produit.designation}</h3>
        <div className="flex-1" />
        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-bold text-gray-900">{parseFloat(produit.prix).toFixed(2)} €</span>
          <span className={`text-xs ${produit.stock > 0 ? "text-green-600" : "text-red-500"}`}>
            {produit.stock > 0 ? `En stock (${produit.stock})` : "Rupture"}
          </span>
        </div>
        <button
          onClick={handleAjouter}
          disabled={produit.stock === 0}
          className={`mt-3 w-full py-2 rounded-lg text-sm font-medium transition ${ajoute ? "bg-green-500 text-white" : "bg-blue-700 hover:bg-blue-600 text-white disabled:opacity-40"}`}
        >
          {ajoute ? "✔ Ajouté !" : "Ajouter au panier"}
        </button>
      </div>
    </div>
  );
}

export default function ProduitsPage() {
  const router = useRouter();
  const { categorie, tri } = router.query;
  const [liste, setListe] = useState([]);
  const [chargement, setChargement] = useState(false);
  const { nbArticles } = useCart();

  useEffect(() => {
    if (!categorie) return;
    setChargement(true);
    produitsApi.liste(categorie, tri)
      .then(setListe)
      .catch(console.error)
      .finally(() => setChargement(false));
  }, [categorie, tri]);

  const labelsCategorie = { informatique: "💻 Informatique", video: "📺 Video", divers: "🔌 Divers" };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{labelsCategorie[categorie] || "Catalogue"}</h1>
          <p className="text-gray-500 text-sm">{liste.length} produit(s) trouvé(s)</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => router.push("/")} className="border border-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition">
            ← Nouvelle recherche
          </button>
          <button onClick={() => router.push("/panier")} className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 transition">
            🛒 Panier ({nbArticles})
          </button>
        </div>
      </div>
      <div className="flex gap-2 mb-6">
        {[{ value: "marque", label: "Par marque" }, { value: "prix_asc", label: "Prix ↑" }, { value: "prix_desc", label: "Prix ↓" }].map((t) => (
          <button key={t.value}
            onClick={() => router.push(`/produits?categorie=${categorie}&tri=${t.value}`)}
            className={`px-3 py-1.5 rounded-full text-sm transition border ${tri === t.value ? "bg-blue-700 text-white border-blue-700" : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {chargement ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-56 bg-gray-200 rounded-xl animate-pulse" />)}
        </div>
      ) : liste.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">📦</p>
          <p>Aucun produit dans cette catégorie.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {liste.map((p) => <CarteProduiit key={p.id_produit} produit={p} />)}
        </div>
      )}
    </div>
  );
}