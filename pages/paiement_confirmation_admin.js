// ============================================================
// pages/commande/paiement.js
// Saisie + validation Luhn de la carte bancaire
// ============================================================
import { useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../lib/luhn_cart";
import { verifierLuhn, formaterCarte } from "../../lib/luhn_cart";
import { commandes as commandesApi } from "../../lib/api";

export default function PaiementPage() {
  const router = useRouter();
  const { client } = useAuth();
  const { articles, total, vider } = useCart();
  const [carte, setCarte] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);
  const luhnOk = carte.replace(/\s/g, "").length >= 13 && verifierLuhn(carte);

  if (!client || articles.length === 0) {
    router.push("/panier");
    return null;
  }

  const handlePayer = async (e) => {
    e.preventDefault();
    if (!verifierLuhn(carte)) {
      setErreur("Numero de carte invalide (verification Luhn echouee).");
      return;
    }
    setErreur("");
    setChargement(true);

    try {
      const livraison = JSON.parse(sessionStorage.getItem("livraison") || "{}");
      const panier = articles.map(a => ({
        id_produit: a.produit.id_produit,
        quantite: a.quantite
      }));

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

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">💳 Paiement</h1>

      {/* Recapitulatif */}
      <div className="bg-gray-50 rounded-xl p-4 mb-6">
        <h3 className="font-semibold text-gray-700 mb-3 text-sm">Recapitulatif</h3>
        {articles.map(({ produit, quantite }) => (
          <div key={produit.id_produit} className="flex justify-between text-sm text-gray-600 mb-1">
            <span>{produit.designation} x{quantite}</span>
            <span>{(produit.prix * quantite).toFixed(2)} €</span>
          </div>
        ))}
        <div className="border-t mt-2 pt-2 flex justify-between font-bold text-gray-900">
          <span>Total</span>
          <span>{total.toFixed(2)} €</span>
        </div>
      </div>

      {/* Formulaire carte */}
      <form onSubmit={handlePayer} className="bg-white rounded-xl shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Numero de carte bancaire
          </label>
          <input
            type="text"
            required
            value={formaterCarte(carte)}
            onChange={e => setCarte(e.target.value.replace(/\D/g, "").slice(0, 19))}
            placeholder="4111 1111 1111 1111"
            className={`w-full border-2 rounded-xl px-4 py-3 text-lg font-mono tracking-widest focus:outline-none transition ${
              carte.length >= 13
                ? luhnOk ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50"
                : "border-gray-300 focus:border-blue-500"
            }`}
          />
          {carte.length >= 13 && (
            <p className={`text-xs mt-1 font-medium ${luhnOk ? "text-green-600" : "text-red-600"}`}>
              {luhnOk ? "✓ Carte valide" : "✗ Numero de carte invalide"}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            Test : 4111 1111 1111 1111 (Visa)
          </p>
        </div>

        {erreur && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {erreur}
          </div>
        )}

        <button
          type="submit"
          disabled={!luhnOk || chargement}
          className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-40 text-white font-bold py-3 rounded-xl transition text-lg"
        >
          {chargement ? "Validation en cours..." : `Payer ${total.toFixed(2)} €`}
        </button>
      </form>
    </div>
  );
}


// ============================================================
// pages/commande/confirmation.js
// ============================================================
import { useRouter } from "next/router";
import Link from "next/link";

export default function ConfirmationPage() {
  const router = useRouter();
  const { id } = router.query;

  return (
    <div className="max-w-md mx-auto text-center py-10">
      <div className="bg-white rounded-2xl shadow-lg p-10">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-green-700 mb-2">Commande validee !</h1>
        <p className="text-gray-600 mb-4">
          Votre commande a ete enregistree avec succes.
        </p>
        {id && (
          <div className="bg-blue-50 rounded-xl px-6 py-4 mb-6">
            <p className="text-sm text-blue-600 font-medium">Numero de commande</p>
            <p className="text-3xl font-bold text-blue-800">N° {id}</p>
          </div>
        )}
        <p className="text-sm text-gray-500 mb-6">
          Un email de confirmation a ete envoye a votre adresse. Notre depot a egalement ete notifie pour la livraison.
        </p>
        <Link href="/"
          className="bg-blue-700 text-white px-8 py-3 rounded-xl hover:bg-blue-600 transition font-semibold inline-block">
          Retour a l'accueil
        </Link>
      </div>
    </div>
  );
}


// ============================================================
// pages/admin/produits.js — Interface administration
// CRUD produits sans passer par FTP
// ============================================================
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { admin as adminApi } from "../../lib/api";

const CATEGORIES = ["informatique", "video", "divers"];
const FORM_VIDE = { designation: "", marque: "", prix: "", categorie: "informatique", description: "", stock: 0, photo_url: "" };

export default function AdminProduitsPage() {
  const router = useRouter();
  const [produits, setProduits] = useState([]);
  const [form, setForm] = useState(FORM_VIDE);
  const [editId, setEditId] = useState(null);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  // Verifier que l'admin est connecte
  useEffect(() => {
    const token = localStorage.getItem("magasina_admin_token");
    if (!token) { router.push("/admin"); return; }
    charger();
  }, []);

  const charger = async () => {
    try { setProduits(await adminApi.produits.liste()); }
    catch { router.push("/admin"); }
  };

  const sauvegarder = async (e) => {
    e.preventDefault();
    setErreur(""); setSucces("");
    try {
      if (editId) { await adminApi.produits.modifier(editId, form); setSucces("Produit modifie !"); }
      else { await adminApi.produits.ajouter(form); setSucces("Produit ajoute !"); }
      setForm(FORM_VIDE); setEditId(null);
      charger();
    } catch (err) { setErreur(err.error || "Erreur"); }
  };

  const editer = (p) => {
    setForm({ designation: p.designation, marque: p.marque, prix: p.prix,
      categorie: p.categorie, description: p.description || "", stock: p.stock, photo_url: p.photo_url || "" });
    setEditId(p.id_produit);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const supprimer = async (id) => {
    if (!confirm("Confirmer la suppression ?")) return;
    try { await adminApi.produits.supprimer(id); setSucces("Produit supprime !"); charger(); }
    catch (err) { setErreur(err.error || "Erreur"); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">⚙️ Administration — Produits</h1>
        <button onClick={() => { localStorage.removeItem("magasina_admin_token"); router.push("/admin"); }}
          className="text-sm text-gray-500 hover:text-red-600">Deconnexion</button>
      </div>

      {/* Formulaire ajout/modif */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="font-bold text-gray-700 mb-4">{editId ? "Modifier le produit" : "Ajouter un produit"}</h2>
        {erreur && <p className="text-red-600 text-sm mb-3">{erreur}</p>}
        {succes && <p className="text-green-600 text-sm mb-3">{succes}</p>}

        <form onSubmit={sauvegarder} className="grid grid-cols-2 gap-4">
          {[["Designation *","designation","text"],["Marque *","marque","text"],["Prix (€) *","prix","number"],["Stock","stock","number"],["Photo URL","photo_url","text"]].map(([label,key,type]) => (
            <div key={key} className={key==="designation"||key==="photo_url"?"col-span-2":""}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
              <input type={type} required={key!=="photo_url"&&key!=="description"} step={key==="prix"?"0.01":undefined} min={key==="stock"?"0":undefined}
                value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Categorie *</label>
            <select value={form.categorie} onChange={e=>setForm({...form,categorie:e.target.value})}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <textarea rows={2} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="col-span-2 flex gap-3">
            <button type="submit" className="bg-blue-700 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition text-sm font-semibold">
              {editId ? "Enregistrer les modifications" : "Ajouter le produit"}
            </button>
            {editId && <button type="button" onClick={()=>{setForm(FORM_VIDE);setEditId(null);}}
              className="border border-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-50">
              Annuler
            </button>}
          </div>
        </form>
      </div>

      {/* Liste des produits */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {["Designation","Marque","Categorie","Prix","Stock","Actions"].map(h=>(
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {produits.map(p=>(
              <tr key={p.id_produit} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{p.designation}</td>
                <td className="px-4 py-3 text-gray-600">{p.marque}</td>
                <td className="px-4 py-3"><span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">{p.categorie}</span></td>
                <td className="px-4 py-3 font-semibold">{parseFloat(p.prix).toFixed(2)} €</td>
                <td className="px-4 py-3"><span className={p.stock>0?"text-green-600":"text-red-500"}>{p.stock}</span></td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={()=>editer(p)} className="text-blue-600 hover:text-blue-800 text-xs font-medium">Modifier</button>
                  <button onClick={()=>supprimer(p.id_produit)} className="text-red-500 hover:text-red-700 text-xs font-medium">Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
