import { createContext, useContext, useState, useEffect } from "react";
import { auth as authApi } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("magasina_token");
    const stored = localStorage.getItem("magasina_client");
    if (token && stored) setClient(JSON.parse(stored));
    setLoading(false);
  }, []);

  const connexion = async (email, mdp) => {
    const data = await authApi.connexion(email, mdp);
    localStorage.setItem("magasina_token", data.token);
    localStorage.setItem("magasina_client", JSON.stringify(data.client));
    setClient(data.client);
    return data.client;
  };

  const inscription = async (formData) => {
    const data = await authApi.inscription(formData);
    localStorage.setItem("magasina_token", data.token);
    localStorage.setItem("magasina_client", JSON.stringify(data.client));
    setClient(data.client);
    return data.client;
  };

  const deconnexion = () => {
    localStorage.removeItem("magasina_token");
    localStorage.removeItem("magasina_client");
    setClient(null);
  };

  return (
    <AuthContext.Provider value={{ client, connexion, inscription, deconnexion, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}