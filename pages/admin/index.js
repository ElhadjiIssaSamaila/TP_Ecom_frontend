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
  const [afficherForm, setAfficherForm] = useState(false);
  const [onglet, setOnglet] = useState("produits");
  const [commandes, setCommandes] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("magasina_admin_token");
    if (!token) { router.push("/admin/login"); return; }
    charger();
    chargerCommandes();
  }, []);

  const chargerCommandes = async () => {
    try { setCommandes(await adminApi.commandes.liste()); }
    catch {}
  };

  const charger = async () => {
    try { setProduits(await adminApi.produits.liste()); }
    catch { router.push("/admin/login"); }
  };

  const sauvegarder = async (e) => {
    e.preventDefault();
    setErreur(""); setSucces("");
    try {
      if (editId) { await adminApi.produits.modifier(editId, form); setSucces("Produit modifie !"); }
      else { await adminApi.produits.ajouter(form); setSucces("Produit ajoute !"); }
      setForm(FORM_VIDE); setEditId(null); setAfficherForm(false);
      charger();
    } catch (err) { setErreur(err.error || "Erreur"); }
  };

  const editer = (p) => {
    setForm({ designation: p.designation, marque: p.marque, prix: p.prix,
      categorie: p.categorie, description: p.description || "", stock: p.stock, photo_url: p.photo_url || "" });
    setEditId(p.id_produit);
    setAfficherForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const supprimer = async (id) => {
    if (!confirm("Confirmer la suppression ?")) return;
    try { await adminApi.produits.supprimer(id); setSucces("Produit supprime !"); charger(); }
    catch (err) { setErreur(err.error || "Erreur"); }
  };

  const annuler = () => { setForm(FORM_VIDE); setEditId(null); setAfficherForm(false); };

  const stats = [
    { label: "Total produits", value: produits.length, emoji: "📦" },
    { label: "En stock", value: produits.filter(p => p.stock > 0).length, emoji: "✅" },
    { label: "Rupture", value: produits.filter(p => p.stock === 0).length, emoji: "⚠️" },
    { label: "Categories", value: 3, emoji: "🗂️" },
  ];

  return (
    <div className="max-w-6xl mx-auto">

      {/* HEADER */}
      <div className="bg-blue-800 text-white rounded-2xl p-6 mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold mb-1">Panel Administration</h1>
          <p className="text-blue-200 text-sm">Gestion des produits Magasina</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => router.push("/")}
            className="border border-blue-400 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition text-sm">
            Voir la boutique
          </button>
          <button onClick={() => { localStorage.removeItem("magasina_admin_token"); router.push("/admin/login"); }}
            className="bg-white text-blue-800 font-bold px-4 py-2 rounded-xl hover:bg-blue-50 transition text-sm">
            Deconnexion
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
            <p className="text-3xl mb-1">{s.emoji}</p>
            <p className="text-2xl font-extrabold text-blue-800">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ONGLETS */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[
          { key: "produits", label: "Produits", count: produits.length },
          { key: "commandes", label: "Commandes", count: commandes.length },
        ].map(o => (
          <button key={o.key} onClick={() => setOnglet(o.key)}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition ${
              onglet === o.key ? "border-blue-800 text-blue-800" : "border-transparent text-gray-500 hover:text-gray-800"
            }`}>
            {o.label}
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              onglet === o.key ? "bg-blue-800 text-white" : "bg-gray-100 text-gray-500"
            }`}>{o.count}</span>
          </button>
        ))}
      </div>

      {/* MESSAGES */}
      {erreur && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">{erreur}</div>}
      {succes && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm">{succes}</div>}

      {/* ONGLET COMMANDES */}
      {onglet === "commandes" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-extrabold text-gray-800">Commandes clients</h2>
          </div>
          {commandes.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p>Aucune commande pour le moment</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["N° Commande", "Client", "Total", "Statut", "Date", "Action"].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-bold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {commandes.map(cmd => (
                  <tr key={cmd.id_commande} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-bold text-blue-800">#{cmd.id_commande}</td>
                    <td className="px-5 py-4 text-gray-700">{cmd.client_nom || "Client"}</td>
                    <td className="px-5 py-4 font-bold">{parseFloat(cmd.montant_total || 0).toFixed(2)} OXFA</td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        cmd.statut === "validee" ? "bg-green-100 text-green-700" :
                        cmd.statut === "expediee" ? "bg-blue-100 text-blue-700" :
                        cmd.statut === "livree" ? "bg-purple-100 text-purple-700" :
                        "bg-gray-100 text-gray-600"
                      }`}>{cmd.statut}</span>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs">{cmd.date_commande || "-"}</td>
                    <td className="px-5 py-4">
                      <select onChange={e => adminApi.commandes.changerStatut(cmd.id_commande, e.target.value).then(chargerCommandes)}
                        defaultValue={cmd.statut}
                        className="border rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-800">
                        <option value="validee">Validee</option>
                        <option value="expediee">Expediee</option>
                        <option value="livree">Livree</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ONGLET PRODUITS */}
      {onglet === "produits" && (
        <div>
          {/* BOUTON AJOUTER */}
          {!afficherForm && (
            <button onClick={() => setAfficherForm(true)}
              className="bg-blue-800 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-bold mb-6 flex items-center gap-2">
              + Ajouter un produit
            </button>
          )}

          {/* FORMULAIRE */}
          {afficherForm && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
              <h2 className="font-extrabold text-gray-800 text-lg mb-5">
                {editId ? "Modifier le produit" : "Ajouter un produit"}
              </h2>
              <form onSubmit={sauvegarder} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Designation *</label>
                  <input type="text" required value={form.designation}
                    onChange={e => setForm({...form, designation: e.target.value})}
                    className="w-full border-2 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-800" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Marque *</label>
                  <input type="text" required value={form.marque}
                    onChange={e => setForm({...form, marque: e.target.value})}
                    className="w-full border-2 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-800" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Prix (OXFA) *</label>
                  <input type="number" required step="0.01" min="0" value={form.prix}
                    onChange={e => setForm({...form, prix: e.target.value})}
                    className="w-full border-2 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-800" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Stock</label>
                  <input type="number" min="0" value={form.stock}
                    onChange={e => setForm({...form, stock: e.target.value})}
                    className="w-full border-2 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-800" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Categorie *</label>
                  <select value={form.categorie} onChange={e => setForm({...form, categorie: e.target.value})}
                    className="w-full border-2 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-800">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Description</label>
                  <textarea rows={2} value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    className="w-full border-2 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-800" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wide">Image du produit</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">URL de l'image</label>
                      <input type="text" value={form.photo_url}
                        onChange={e => setForm({...form, photo_url: e.target.value})}
                        placeholder="https://exemple.com/image.jpg"
                        className="w-full border-2 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-800" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Ou uploader un fichier</label>
                      <input type="file" accept="image/*"
                        onChange={e => {
                          const file = e.target.files[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = ev => setForm({...form, photo_url: ev.target.result});
                          reader.readAsDataURL(file);
                        }}
                        className="w-full border-2 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-800 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-800 file:font-semibold" />
                    </div>
                  </div>
                  {form.photo_url && (
                    <div className="mt-3 flex items-center gap-4">
                      <img src={form.photo_url} alt="Apercu"
                        className="w-24 h-24 object-contain rounded-xl border-2 border-gray-100 bg-gray-50 p-1"
                        onError={e => e.target.style.display="none"} />
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Apercu de l'image</p>
                        <button type="button" onClick={() => setForm({...form, photo_url: ""})}
                          className="text-xs text-red-500 hover:text-red-700 font-semibold">
                          Supprimer l'image
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="col-span-2 flex gap-3">
                  <button type="submit"
                    className="bg-blue-800 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 transition font-bold text-sm">
                    {editId ? "Enregistrer" : "Ajouter"}
                  </button>
                  <button type="button" onClick={annuler}
                    className="border-2 border-gray-200 px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition">
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* LISTE PRODUITS */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
              <h2 className="font-extrabold text-gray-800">Liste des produits</h2>
              <span className="text-xs text-gray-400">{produits.length} produits</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {["Image", "Designation", "Marque", "Categorie", "Prix", "Stock", "Actions"].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {produits.map(p => (
                    <tr key={p.id_produit} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-4">
                        {p.photo_url ? (
                          <img src={p.photo_url} alt={p.designation}
                            className="w-12 h-12 object-contain rounded-lg bg-gray-50 border border-gray-100"
                            onError={e => e.target.style.display="none"} />
                        ) : (
                          <span className="text-2xl">
                            {p.categorie === "informatique" ? "💻" : p.categorie === "video" ? "📺" : "🔌"}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 font-semibold text-gray-800">{p.designation}</td>
                      <td className="px-5 py-4 text-gray-500">{p.marque}</td>
                      <td className="px-5 py-4">
                        <span className="bg-blue-50 text-blue-800 px-2.5 py-1 rounded-lg text-xs font-semibold capitalize">{p.categorie}</span>
                      </td>
                      <td className="px-5 py-4 font-bold text-blue-800">{parseFloat(p.prix).toFixed(2)} OXFA</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          p.stock > 5 ? "bg-green-100 text-green-700" :
                          p.stock > 0 ? "bg-orange-100 text-orange-600" :
                          "bg-red-100 text-red-600"
                        }`}>{p.stock}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => editer(p)}
                            className="bg-blue-50 text-blue-800 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-bold transition">
                            Modifier
                          </button>
                          <button onClick={() => supprimer(p.id_produit)}
                            className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-bold transition">
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}