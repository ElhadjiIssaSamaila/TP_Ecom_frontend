import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { AuthProvider } from "../context/auth_app";
import { CartProvider } from "../lib/luhn_cart";
import Navbar from "../components/layout/Navbar";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Navbar />
          <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
            <Component {...pageProps} />
          </main>
          <footer
            className="bg-gray-800 text-white text-center py-4 text-sm text-gray-400"
            suppressHydrationWarning
          >
            &copy; {new Date().getFullYear()} Magasina — Produits Informatiques &amp; Vidéo
          </footer>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}