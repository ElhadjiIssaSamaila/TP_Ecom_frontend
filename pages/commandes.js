import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../context/auth_app";
import { commandes as commandesApi } from "../lib/api";

export default function HistoriqueCommandesPage() {
  const router = useRouter();
  const { client } = useAuth();
  const [liste, setListe] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!client) { router.push("/connexion"); return; }
    commandesApi.historique()
      .then(data => setListe(data || []))
      .finally(() => setChargement(false));
  }, [client]);

  if (chargement) return (
    <div className="max-w-3xl mx-auto space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl h-32 animate-pulse border border-gray-100" />
      ))}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">

      {/* HEADER */}
      <div className="bg-blue-800 text-white rounded-2xl p-6 mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold mb-1">Mes Commandes</h1>
          <p className="text-blue-200 text-sm">
            Bonjour {client?.prenom} — {liste.length} commande{liste.length !== 1 ? "s" : ""}
          </p>
        </div>
        <span className="text-4xl">📦</span>
      </div>

      {/* AUCUNE COMMANDE */}
      {liste.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-16 px-8">
          <p className="text-6xl mb-4">📭</p>
          <h2 className="text-xl font-extrabold text-gray-800 mb-2">Aucune commande</h2>
          <p className="text-gray-500 text-sm mb-8">
            Vous n'avez pas encore passe de commande.
          </p>
          <button onClick={() => router.push("/accueil_produits")}
            className="bg-blue-800 text-white font-bold px-8 py-3 rounded-xl hover:bg-blue-700 transition">
            Decouvrir nos produits
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {liste.map(cmd => (
            <div key={cmd.id_commande} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

              {/* EN-TETE COMMANDE */}
              <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex justify-between items-center flex-wrap gap-3">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Commande</p>
                    <p className="font-extrabold text-blue-800 text-lg">#{cmd.id_commande}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Date</p>
                    <p className="font-semibold text-gray-700 text-sm">{cmd.date_commande || "—"}</p>
                  </div>
                </div>
                <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wide ${
                  cmd.statut === "validee" ? "bg-green-100 text-green-700" :
                  cmd.statut === "expediee" ? "bg-blue-100 text-blue-700" :
                  cmd.statut === "livree" ? "bg-purple-100 text-purple-700" :
                  "bg-gray-100 text-gray-600"
                }`}>
                  {cmd.statut === "validee" ? "Validee" :
                   cmd.statut === "expediee" ? "Expediee" :
                   cmd.statut === "livree" ? "Livree" : cmd.statut}
                </span>
              </div>

              {/* SUIVI */}
              <div className="px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  {[
                    { label: "Validee", key: "validee" },
                    { label: "Expediee", key: "expediee" },
                    { label: "Livree", key: "livree" },
                  ].map((step, i) => {
                    const etapes = ["validee", "expediee", "livree"];
                    const indexActuel = etapes.indexOf(cmd.statut);
                    const indexStep = etapes.indexOf(step.key);
                    const fait = indexStep <= indexActuel;
                    return (
                      <div key={step.key} className="flex items-center gap-2 flex-1">
                        <div className="flex flex-col items-center flex-1">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                            fait ? "bg-blue-800 text-white" : "bg-gray-100 text-gray-400"
                          }`}>
                            {fait ? "✓" : i + 1}
                          </div>
                          <p className={`text-xs mt-1 font-semibold ${fait ? "text-blue-800" : "text-gray-400"}`}>
                            {step.label}
                          </p>
                        </div>
                        {i < 2 && (
                          <div className={`flex-1 h-0.5 mb-5 ${
                            indexActuel > i ? "bg-blue-800" : "bg-gray-200"
                          }`} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* LIGNES */}
              {cmd.lignes && cmd.lignes.length > 0 && (
                <div className="px-6 py-4 border-b border-gray-100 space-y-2">
                  {cmd.lignes.map((ligne, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className="text-gray-700 font-medium">{ligne.designation} <span className="text-gray-400">x{ligne.quantite}</span></span>
                      <span className="font-bold text-gray-800">{(ligne.prix_unitaire * ligne.quantite).toFixed(2)} OXFA</span>
                    </div>
                  ))}
                </div>
              )}

              {/* TOTAL */}
              <div className="px-6 py-4 flex justify-between items-center">
                <button onClick={() => router.push("/accueil_produits")}
                  className="text-sm text-blue-800 hover:underline font-semibold">
                  Commander a nouveau
                </button>
                <div className="text-right">
                  <p className="text-xs text-gray-400 mb-0.5">Total</p>
                  <p className="text-xl font-extrabold text-blue-800">{parseFloat(cmd.montant_total || 0).toFixed(2)} OXFA</p>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}