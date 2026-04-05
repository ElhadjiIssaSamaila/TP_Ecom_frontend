// ============================================================
// components/layout/Navbar.js
// ============================================================
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "../../context/auth_app";
import { useCart } from "../../lib/luhn_cart";

export default function Navbar() {
  const router = useRouter();
  const { client, deconnexion } = useAuth();
  const { nbArticles } = useCart();
 
  return (
    <nav className="bg-blue-800 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="text-xl font-bold hover:text-blue-200 transition">
          🖥️ Magasina
        </Link>

        {/* Liens centraux */}
        <div className="flex gap-6 text-sm">
          <Link href="/" className="hover:text-blue-200 transition">Accueil</Link>
          <Link href="/produits?categorie=informatique" className="hover:text-blue-200 transition">Informatique</Link>
          <Link href="/produits?categorie=video" className="hover:text-blue-200 transition">Video</Link>
          <Link href="/produits?categorie=divers" className="hover:text-blue-200 transition">Divers</Link>
        </div>
	{/* Recherche */}
<form onSubmit={e => { e.preventDefault(); const v = e.target.q.value.trim(); if(v) router.push(`/recherche?q=${encodeURIComponent(v)}`); }}
  className="flex gap-2">
  <input name="q" type="text" placeholder="Rechercher..."
    className="bg-blue-700 text-white placeholder-blue-300 border border-blue-600 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:bg-blue-600 w-48" />
  <button type="submit" className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-lg text-sm transition">🔍</button>
</form>

        {/* Actions droite */}
        <div className="flex items-center gap-4 text-sm">
          {/* Panier */}
          <Link href="/panier" className="relative hover:text-blue-200 transition">
            🛒 Panier
            {nbArticles > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {nbArticles}
              </span>
            )}
          </Link>

          {/* Client connecte */}
          {client ? (
            <div className="flex items-center gap-3">
              <span onClick={() => router.push("/commandes")}
  className="text-blue-200 cursor-pointer hover:text-white transition">
  👤 {client.prenom}
</span>
              <button onClick={deconnexion}
                className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded transition text-xs">
                Deconnexion
              </button>
            </div>
          ) : (
            <Link href="/connexion"
              className="bg-white text-blue-800 font-semibold px-3 py-1 rounded hover:bg-blue-50 transition text-xs">
              Connexion
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
