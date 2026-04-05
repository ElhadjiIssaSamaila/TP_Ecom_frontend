import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function ConfirmationPage() {
  const router = useRouter();
  const { id } = router.query;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
  }, []);

  return (
    <div className="max-w-lg mx-auto">

      {/* BREADCRUMB */}
      <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <span>1. Connexion</span>
        <span>→</span>
        <span>2. Paiement</span>
        <span>→</span>
        <span className="text-blue-800 font-semibold">3. Confirmation</span>
      </div>

      <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>

        {/* HEADER VERT */}
        <div className="bg-green-500 p-8 text-center text-white">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-4xl shadow-lg">
            ✅
          </div>
          <h1 className="text-2xl font-extrabold mb-1">Commande validee !</h1>
          <p className="text-green-100 text-sm">Merci pour votre achat sur Magasina</p>
        </div>

        <div className="p-8 space-y-5">

          {/* NUMERO COMMANDE */}
          {id && (
            <div className="bg-blue-50 border-2 border-blue-100 rounded-2xl p-5 text-center">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Numero de commande</p>
              <p className="text-4xl font-extrabold text-blue-800">#{id}</p>
              <p className="text-xs text-blue-400 mt-1">Conservez ce numero pour le suivi</p>
            </div>
          )}

          {/* ETAPES SUIVI */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Suivi de votre commande</p>
            {[
              { label: "Commande recue", done: true, emoji: "✅" },
              { label: "En cours de preparation", done: true, emoji: "📦" },
              { label: "Expedition sous 24h", done: false, emoji: "🚚" },
              { label: "Livraison prevue", done: false, emoji: "🏠" },
            ].map((step, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${step.done ? "bg-green-50" : "bg-gray-50"}`}>
                <span className="text-xl">{step.emoji}</span>
                <span className={`text-sm font-semibold ${step.done ? "text-green-700" : "text-gray-400"}`}>
                  {step.label}
                </span>
                {step.done && <span className="ml-auto text-xs text-green-600 font-bold">Fait</span>}
              </div>
            ))}
          </div>

          {/* INFO EMAIL */}
          <div className="bg-gray-50 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-500">
              Un email de confirmation a ete envoye a votre adresse.
            </p>
          </div>

          {/* BOUTONS */}
          <div className="flex gap-3">
            <button onClick={() => router.push("/commandes")}
              className="flex-1 border-2 border-blue-800 text-blue-800 font-bold py-3 rounded-xl hover:bg-blue-50 transition text-sm">
              Mes commandes
            </button>
            <button onClick={() => router.push("/accueil_produits")}
              className="flex-1 bg-blue-800 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition text-sm">
              Continuer mes achats
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}