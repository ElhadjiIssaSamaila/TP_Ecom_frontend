import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function Page404() {
  const router = useRouter();
  const [compte, setCompte] = useState(10);

  useEffect(() => {
    const interval = setInterval(() => {
      setCompte(c => {
        if (c <= 1) { clearInterval(interval); router.push("/accueil_produits"); }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center -mt-8">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center max-w-lg w-full">

        {/* CODE 404 */}
        <div className="relative mb-6">
          <p className="text-9xl font-extrabold text-gray-100 select-none">404</p>
          <p className="absolute inset-0 flex items-center justify-center text-5xl">🖥️</p>
        </div>

        <h1 className="text-2xl font-extrabold text-gray-800 mb-2">Page introuvable</h1>
        <p className="text-gray-500 text-sm mb-8">
          La page que vous cherchez n'existe pas ou a ete deplacee.
        </p>

        {/* REDIRECTION AUTO */}
        <div className="bg-blue-50 rounded-xl p-4 mb-6">
          <p className="text-sm text-blue-800">
            Redirection automatique dans <span className="font-extrabold text-xl">{compte}</span> secondes...
          </p>
          <div className="mt-2 bg-blue-200 rounded-full h-1.5">
            <div className="bg-blue-800 h-1.5 rounded-full transition-all duration-1000"
              style={{ width: `${(compte / 10) * 100}%` }} />
          </div>
        </div>

        {/* BOUTONS */}
        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={() => router.push("/accueil_produits")}
            className="bg-blue-800 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition">
            Accueil
          </button>
          <button onClick={() => router.push("/produits?categorie=informatique")}
            className="border-2 border-blue-800 text-blue-800 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition">
            Voir les produits
          </button>
          <button onClick={() => router.back()}
            className="border-2 border-gray-200 text-gray-600 font-bold px-6 py-3 rounded-xl hover:bg-gray-50 transition">
            Retour
          </button>
        </div>
      </div>
    </div>
  );
}