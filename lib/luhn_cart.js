// ============================================================
// lib/luhn.js — Algorithme de verification de carte bancaire
// Cle de Luhn (verification cote client + serveur)
// ============================================================

/**
 * Verifie un numero de carte bancaire selon l'algorithme de Luhn.
 * @param {string} numero - Le numero de carte (espaces/tirets ignores)
 * @returns {boolean} true si le numero est valide
 */
export function verifierLuhn(numero) {
  // Supprimer espaces et tirets
  const chiffres = numero.replace(/[\s\-]/g, "");

  // Verifier que ce sont bien des chiffres (13 a 19 caracteres)
  if (!/^\d{13,19}$/.test(chiffres)) return false;

  let total = 0;
  const tableau = chiffres.split("").reverse();

  tableau.forEach((char, index) => {
    let n = parseInt(char, 10);

    // Doubler un chiffre sur deux en partant de l'avant-dernier
    if (index % 2 === 1) {
      n *= 2;
      // Si le resultat depasse 9, soustraire 9
      if (n > 9) n -= 9;
    }
    total += n;
  });

  // Valide si la somme est divisible par 10
  return total % 10 === 0;
}

/**
 * Formate un numero de carte par groupes de 4 chiffres
 * @param {string} numero
 * @returns {string} ex: "4111 1111 1111 1111"
 */
export function formaterCarte(numero) {
  return numero.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim();
}

// Numeros de test (valides selon Luhn) :
// Visa    : 4111 1111 1111 1111
// Master  : 5500 0000 0000 0004
// Amex    : 3714 496353 98431


// ============================================================
// context/CartContext.js — Panier d'achat
// ============================================================
import { createContext, useContext, useState, useCallback } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [articles, setArticles] = useState([]);

  // Ajouter au panier ou incrementer
  const ajouter = useCallback((produit) => {
    setArticles((prev) => {
      const existant = prev.find((a) => a.produit.id_produit === produit.id_produit);
      if (existant) {
        return prev.map((a) =>
          a.produit.id_produit === produit.id_produit
            ? { ...a, quantite: a.quantite + 1 }
            : a
        );
      }
      return [...prev, { produit, quantite: 1 }];
    });
  }, []);

  // Modifier la quantite
  const modifierQuantite = useCallback((id_produit, quantite) => {
    if (quantite <= 0) {
      setArticles((prev) => prev.filter((a) => a.produit.id_produit !== id_produit));
      return;
    }
    setArticles((prev) =>
      prev.map((a) => a.produit.id_produit === id_produit ? { ...a, quantite } : a)
    );
  }, []);

  // Retirer du panier
  const retirer = useCallback((id_produit) => {
    setArticles((prev) => prev.filter((a) => a.produit.id_produit !== id_produit));
  }, []);

  // Vider le panier
  const vider = useCallback(() => setArticles([]), []);

  const total     = articles.reduce((s, a) => s + a.produit.prix * a.quantite, 0);
  const nbArticles = articles.reduce((s, a) => s + a.quantite, 0);

  return (
    <CartContext.Provider value={{ articles, ajouter, modifierQuantite, retirer, vider, total, nbArticles }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit etre dans CartProvider");
  return ctx;
}
