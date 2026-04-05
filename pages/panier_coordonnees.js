// ============================================================
// pages/panier.js — Recapitulatif du panier
// ============================================================
import { useRouter } from "next/router";
import { useCart } from "../lib/luhn_cart";

export default function PanierPage() {
  const router = useRouter();
  const { articles, modifierQuantite, retirer, total, vider } = useCart();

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

      {/* Liste des articles */}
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
              <p className="text-sm font-bold text-gray-900 mt-1">
                {parseFloat(produit.prix).toFixed(2)} €
              </p>
            </div>

            {/* Quantite */}
            <div className="flex items-center gap-2">
              <button onClick={() => modifierQuantite(produit.id_produit, quantite - 1)}
                className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-sm">
                −
              </button>
              <span className="w-8 text-center font-semibold">{quantite}</span>
              <button onClick={() => modifierQuantite(produit.id_produit, quantite + 1)}
                className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-sm">
                +
              </button>
            </div>

            {/* Sous-total */}
            <div className="w-24 text-right">
              <p className="font-bold text-gray-900">
                {(produit.prix * quantite).toFixed(2)} €
              </p>
              <button onClick={() => retirer(produit.id_produit)}
                className="text-xs text-red-500 hover:text-red-700 mt-1">
                Retirer
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Total + boutons */}
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-semibold text-gray-700">Total</span>
          <span className="text-2xl font-bold text-gray-900">{total.toFixed(2)} €</span>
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


// ============================================================
// pages/commande/coordonnees.js
// Saisie ou connexion + adresse de livraison
// ============================================================
import { useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../lib/luhn_cart";

export default function CoordonneesPage() {
  const router = useRouter();
  const { client, connexion, inscription } = useAuth();
  const { articles } = useCart();
  const [mode, setMode] = useState("existant"); // "existant" | "nouveau"
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  // Formulaire connexion
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");

  // Formulaire inscription
  const [form, setForm] = useState({
    nom: "", prenom: "", adresse: "", code_postal: "", ville: "",
    email: "", mot_de_passe: "", tel: "",
    adresse_livraison: "", cp_livraison: "", ville_livraison: "",
    livraison_differente: false
  });

  if (articles.length === 0) {
    router.push("/panier");
    return null;
  }

  // Rediriger vers paiement si deja connecte
  if (client) {
    router.push("/commande/paiement");
    return null;
  }

  const handleConnexion = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await connexion(email, mdp);
      router.push("/commande/paiement");
    } catch (err) {
      setErreur(err.error || "Identifiants incorrects");
    } finally {
      setChargement(false);
    }
  };

  const handleInscription = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await inscription(form);
      // Stocker l'adresse de livraison en session
      if (form.livraison_differente) {
        sessionStorage.setItem("livraison", JSON.stringify({
          adresse_livraison: form.adresse_livraison,
          cp_livraison: form.cp_livraison,
          ville_livraison: form.ville_livraison,
        }));
      }
      router.push("/commande/paiement");
    } catch (err) {
      setErreur(err.error || "Erreur lors de l'inscription");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📋 Vos Coordonnees</h1>

      {/* Choix mode */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setMode("existant")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition border-2 ${
            mode === "existant" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"
          }`}>
          Deja client
        </button>
        <button onClick={() => setMode("nouveau")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition border-2 ${
            mode === "nouveau" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"
          }`}>
          Nouveau client
        </button>
      </div>

      {erreur && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
          {erreur}
        </div>
      )}

      {/* Formulaire connexion */}
      {mode === "existant" && (
        <form onSubmit={handleConnexion} className="bg-white rounded-xl shadow p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <input type="password" required value={mdp} onChange={e => setMdp(e.target.value)}
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button type="submit" disabled={chargement}
            className="w-full bg-blue-700 text-white py-3 rounded-xl hover:bg-blue-600 transition font-semibold disabled:opacity-50">
            {chargement ? "Connexion..." : "Se connecter et continuer →"}
          </button>
        </form>
      )}

      {/* Formulaire inscription (simplifie) */}
      {mode === "nouveau" && (
        <form onSubmit={handleInscription} className="bg-white rounded-xl shadow p-6 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {[["Prenom","prenom"],["Nom","nom"]].map(([label,key]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-700 mb-1">{label} *</label>
                <input type="text" required value={form[key]} onChange={e => setForm({...form,[key]:e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            ))}
          </div>
          {[["Adresse","adresse"],["Code postal","code_postal"],["Ville","ville"],["Email","email"]].map(([label,key]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-gray-700 mb-1">{label} *</label>
              <input type={key==="email"?"email":"text"} required value={form[key]} onChange={e => setForm({...form,[key]:e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Mot de passe *</label>
            <input type="password" required minLength={6} value={form.mot_de_passe} onChange={e => setForm({...form,mot_de_passe:e.target.value})}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Telephone (optionnel)</label>
            <input type="tel" value={form.tel} onChange={e => setForm({...form,tel:e.target.value})}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* Adresse de livraison differente */}
          <label className="flex items-center gap-2 cursor-pointer mt-2">
            <input type="checkbox" checked={form.livraison_differente}
              onChange={e => setForm({...form, livraison_differente: e.target.checked})} />
            <span className="text-sm text-gray-700">Adresse de livraison differente</span>
          </label>

          {form.livraison_differente && (
            <div className="bg-blue-50 rounded-lg p-4 space-y-3">
              {[["Adresse livraison","adresse_livraison"],["Code postal","cp_livraison"],["Ville","ville_livraison"]].map(([label,key]) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
                  <input type="text" value={form[key]} onChange={e => setForm({...form,[key]:e.target.value})}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              ))}
            </div>
          )}

          <button type="submit" disabled={chargement}
            className="w-full bg-blue-700 text-white py-3 rounded-xl hover:bg-blue-600 transition font-semibold disabled:opacity-50 mt-2">
            {chargement ? "Inscription..." : "Creer mon compte et continuer →"}
          </button>
        </form>
      )}
    </div>
  );
}
