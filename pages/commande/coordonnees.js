import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../../context/auth_app";
import { useCart } from "../../lib/luhn_cart";

export default function CoordonneesPage() {
  const router = useRouter();
  const { client, connexion, inscription } = useAuth();
  const { articles } = useCart();
  const [mode, setMode] = useState("existant");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [form, setForm] = useState({
    nom: "", prenom: "", adresse: "", code_postal: "", ville: "",
    email: "", mot_de_passe: "", tel: "",
    adresse_livraison: "", cp_livraison: "", ville_livraison: "",
    livraison_differente: false
  });

  useEffect(() => {
    if (articles.length === 0) router.push("/panier");
    else if (client) router.push("/commande/paiement");
  }, [client, articles]);

  if (articles.length === 0 || client) return null;

  const handleConnexion = async (e) => {
    e.preventDefault();
    setErreur(""); setChargement(true);
    try {
      await connexion(email, mdp);
      router.push("/commande/paiement");
    } catch (err) {
      setErreur(err.error || "Identifiants incorrects");
    } finally { setChargement(false); }
  };

  const handleInscription = async (e) => {
    e.preventDefault();
    setErreur(""); setChargement(true);
    try {
      await inscription(form);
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
    } finally { setChargement(false); }
  };

  return (
    <div className="max-w-lg mx-auto">

      {/* BREADCRUMB */}
      <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <span className="text-blue-800 font-semibold">1. Connexion</span>
        <span>→</span>
        <span>2. Paiement</span>
        <span>→</span>
        <span>3. Confirmation</span>
      </div>

      {/* TITRE */}
      <div className="bg-blue-800 text-white rounded-2xl p-6 mb-6 text-center">
        <p className="text-3xl mb-2">👤</p>
        <h1 className="text-xl font-extrabold">Vos coordonnees</h1>
        <p className="text-blue-200 text-sm mt-1">Connectez-vous pour finaliser votre commande</p>
      </div>

      {/* ONGLETS */}
      <div className="flex gap-2 mb-6 bg-gray-100 rounded-xl p-1">
        {[
          { key: "existant", label: "Deja client" },
          { key: "nouveau", label: "Nouveau client" },
        ].map(m => (
          <button key={m.key} onClick={() => { setMode(m.key); setErreur(""); }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition ${
              mode === m.key ? "bg-white text-blue-800 shadow" : "text-gray-500 hover:text-gray-700"
            }`}>
            {m.label}
          </button>
        ))}
      </div>

      {erreur && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm flex items-center gap-2">
          <span>⚠️</span> {erreur}
        </div>
      )}

      {/* CONNEXION */}
      {mode === "existant" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <form onSubmit={handleConnexion} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="votre@email.com"
                className="w-full border-2 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-800 transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Mot de passe</label>
              <input type="password" required value={mdp} onChange={e => setMdp(e.target.value)}
                placeholder="••••••••"
                className="w-full border-2 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-800 transition" />
            </div>
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
              Compte test : <strong>test@test.fr</strong> / <strong>123456</strong>
            </div>
            <button type="submit" disabled={chargement}
              className="w-full bg-blue-800 text-white py-3.5 rounded-xl hover:bg-blue-700 transition font-bold disabled:opacity-50">
              {chargement ? "Connexion..." : "Se connecter et continuer"}
            </button>
          </form>
        </div>
      )}

      {/* INSCRIPTION */}
      {mode === "nouveau" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <form onSubmit={handleInscription} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {[["Prenom", "prenom"], ["Nom", "nom"]].map(([label, key]) => (
                <div key={key}>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">{label} *</label>
                  <input type="text" required value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})}
                    className="w-full border-2 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-800 transition" />
                </div>
              ))}
            </div>
            {[
              ["Adresse", "adresse", "text"],
              ["Code postal", "code_postal", "text"],
              ["Ville", "ville", "text"],
              ["Email", "email", "email"],
            ].map(([label, key, type]) => (
              <div key={key}>
                <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">{label} *</label>
                <input type={type} required value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})}
                  className="w-full border-2 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-800 transition" />
              </div>
            ))}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Mot de passe *</label>
              <input type="password" required minLength={6} value={form.mot_de_passe}
                onChange={e => setForm({...form, mot_de_passe: e.target.value})}
                className="w-full border-2 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-800 transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Telephone (optionnel)</label>
              <input type="tel" value={form.tel} onChange={e => setForm({...form, tel: e.target.value})}
                className="w-full border-2 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-800 transition" />
            </div>
            <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-xl">
              <input type="checkbox" checked={form.livraison_differente}
                onChange={e => setForm({...form, livraison_differente: e.target.checked})}
                className="w-4 h-4 accent-blue-800" />
              <span className="text-sm text-gray-700 font-medium">Adresse de livraison differente</span>
            </label>
            {form.livraison_differente && (
              <div className="bg-blue-50 rounded-xl p-4 space-y-3 border-2 border-blue-100">
                {[["Adresse livraison", "adresse_livraison"], ["Code postal", "cp_livraison"], ["Ville", "ville_livraison"]].map(([label, key]) => (
                  <div key={key}>
                    <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">{label}</label>
                    <input type="text" value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})}
                      className="w-full border-2 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-800 bg-white transition" />
                  </div>
                ))}
              </div>
            )}
            <button type="submit" disabled={chargement}
              className="w-full bg-blue-800 text-white py-3.5 rounded-xl hover:bg-blue-700 transition font-bold disabled:opacity-50 mt-2">
              {chargement ? "Inscription..." : "Creer mon compte et continuer"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}