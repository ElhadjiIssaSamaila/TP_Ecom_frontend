import { useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../../context/auth_app";
import { useCart, verifierLuhn, formaterCarte } from "../../lib/luhn_cart";
import { commandes as commandesApi } from "../../lib/api";

export default function PaiementPage() {
  const router = useRouter();
  const { client } = useAuth();
  const { articles, total, vider } = useCart();
  const [carte, setCarte] = useState("");
  const [expiration, setExpiration] = useState("");
  const [cvv, setCvv] = useState("");
  const [nom, setNom] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const luhnOk = carte.replace(/\s/g, "").length >= 13 && verifierLuhn(carte);
  const formOk = luhnOk && expiration.length === 5 && cvv.length >= 3 && nom.trim().length > 0;

  if (!client || articles.length === 0) {
    router.push("/panier");
    return null;
  }

  const handlePayer = async (e) => {
    e.preventDefault();
    if (!formOk) { setErreur("Veuillez verifier vos informations de paiement."); return; }
    setErreur("");
    setChargement(true);
    try {
      const livraison = JSON.parse(sessionStorage.getItem("livraison") || "{}");
      const panier = articles.map(a => ({ id_produit: a.produit.id_produit, quantite: a.quantite }));
      const result = await commandesApi.finaliser(panier, livraison);
      vider();
      sessionStorage.removeItem("livraison");
      router.push(`/commande/confirmation?id=${result.id_commande}`);
    } catch (err) {
      setErreur(err.error || "Erreur lors du paiement");
    } finally {
      setChargement(false);
    }
  };

  const formatExpiration = (val) => {
    const v = val.replace(/\D/g, "").slice(0, 4);
    if (v.length >= 2) return v.slice(0, 2) + "/" + v.slice(2);
    return v;
  };

  const typesCarte = () => {
    const n = carte.replace(/\s/g, "");
    if (n.startsWith("4")) return "💳 Visa";
    if (n.startsWith("5")) return "💳 Mastercard";
    if (n.startsWith("3")) return "💳 Amex";
    return "💳";
  };

  return (
    <div className="max-w-2xl mx-auto">

      {/* BREADCRUMB */}
      <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <span>1. Connexion</span>
        <span>→</span>
        <span className="text-blue-800 font-semibold">2. Paiement</span>
        <span>→</span>
        <span>3. Confirmation</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* RECAPITULATIF */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-extrabold text-gray-800 mb-4 flex items-center gap-2">
            <span>📦</span> Recapitulatif
          </h2>
          <div className="space-y-3 mb-4">
            {articles.map(({ produit, quantite }) => (
              <div key={produit.id_produit} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {produit.categorie === "informatique" ? "💻" : produit.categorie === "video" ? "📺" : "🔌"}
                  </span>
                  <div>
                    <p className="font-semibold text-gray-800 leading-tight">{produit.designation}</p>
                    <p className="text-xs text-gray-400">x{quantite}</p>
                  </div>
                </div>
                <span className="font-bold text-gray-700">{(produit.prix * quantite).toFixed(2)} OXFA</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
            <span className="font-bold text-gray-700">Total</span>
            <span className="text-2xl font-extrabold text-blue-800">{total.toFixed(2)} OXFA</span>
          </div>

          {/* GARANTIES */}
          <div className="mt-4 space-y-2">
            {[
              { emoji: "🔒", text: "Paiement 100% securise" },
              { emoji: "↩️", text: "Retour sous 30 jours" },
              { emoji: "🚚", text: "Livraison sous 24h" },
            ].map(g => (
              <div key={g.text} className="flex items-center gap-2 text-xs text-gray-500">
                <span>{g.emoji}</span><span>{g.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* FORMULAIRE PAIEMENT */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-extrabold text-gray-800 mb-4 flex items-center gap-2">
            <span>💳</span> Informations de paiement
          </h2>

          <form onSubmit={handlePayer} className="space-y-4">

            {/* NOM */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Nom sur la carte</label>
              <input type="text" required value={nom} onChange={e => setNom(e.target.value)}
                placeholder="JEAN DUPONT"
                className="w-full border-2 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-800 transition uppercase" />
            </div>

            {/* NUMERO CARTE */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">
                Numero de carte {carte.length >= 4 && <span className="text-blue-600 normal-case font-normal">{typesCarte()}</span>}
              </label>
              <input type="text" required
                value={formaterCarte(carte)}
                onChange={e => setCarte(e.target.value.replace(/\D/g, "").slice(0, 19))}
                placeholder="4111 1111 1111 1111"
                className={`w-full border-2 rounded-xl px-4 py-3 text-lg font-mono tracking-widest focus:outline-none transition ${
                  carte.length >= 13 ? luhnOk ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50"
                  : "border-gray-200 focus:border-blue-800"
                }`} />
              {carte.length >= 13 && (
                <p className={`text-xs mt-1 font-semibold ${luhnOk ? "text-green-600" : "text-red-500"}`}>
                  {luhnOk ? "Carte valide" : "Numero invalide"}
                </p>
              )}
            </div>

            {/* EXPIRATION + CVV */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Expiration</label>
                <input type="text" required value={expiration}
                  onChange={e => setExpiration(formatExpiration(e.target.value))}
                  placeholder="MM/AA"
                  className="w-full border-2 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-800 transition" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">CVV</label>
                <input type="text" required value={cvv}
                  onChange={e => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="123"
                  className="w-full border-2 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-800 transition" />
              </div>
            </div>

            {/* CARTE TEST */}
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
              Carte test : <strong>4111 1111 1111 1111</strong> — exp : <strong>12/26</strong> — cvv : <strong>123</strong>
            </div>

            {erreur && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
                ⚠️ {erreur}
              </div>
            )}

            <button type="submit" disabled={!formOk || chargement}
              className={`w-full py-4 rounded-xl font-extrabold text-base transition ${
                formOk && !chargement ? "bg-blue-800 hover:bg-blue-700 text-white" : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }`}>
              {chargement ? "Traitement en cours..." : `Payer ${total.toFixed(2)} OXFA`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}