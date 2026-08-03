import { createContext, useContext, useEffect, useState } from "react"
import { jwtDecode } from "jwt-decode"
const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const getInitialToken = () => {
    const storedToken = localStorage.getItem("token");
    // Validar que el token tenga 3 partes
    if (storedToken && storedToken.split(".").length === 3) {
      try {
        return storedToken;
      } catch (e) {
        console.warn("Token inválido en localStorage");
        return null;
      }
    }
    return null;
  };

  const getInitialUser = (token) => {
    try {
      return token ? jwtDecode(token) : null;
    } catch (e) {
      console.warn("Error al decodificar el token inicial:", e);
      return null;
    }
  };
  const initialToken = getInitialToken();

  const [token, setToken] = useState(getInitialToken());
  const [user, setUser] = useState(getInitialUser(initialToken));
  const [checkoutEmail, setCheckoutEmail] = useState(localStorage.getItem("checkoutEmail") || "");

  const login = (token) => {
    if (token && typeof token === "string") {
      localStorage.setItem("token", token);
      setToken(token);
      try {
        setUser(jwtDecode(token));
      } catch (e) {
        console.error("Token inválido en login:", e);
        logout(); // Limpiamos si falla
      }
    }
  };

  const isTokenExpired = (token) => {
    if (!token) return true;
    try {
      const { exp } = jwtDecode(token);
      return exp * 1000 < Date.now();
    } catch (e) {
      return true;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };


    // Persistimos checkoutEmail en localStorage para que sobreviva recargas
  useEffect(() => {
    localStorage.setItem("checkoutEmail", checkoutEmail);
  }, [checkoutEmail]);



useEffect(() => {
  if (token) {
    try {
      setUser(jwtDecode(token));
    } catch (e) {
      console.error("Token inválido al actualizar user:", e);
      logout();
    }
  } else {
    setUser(null);
  }
}, [token]);

  return (
    <AuthContext.Provider value={{ token, user, login, logout,isAuthenticated: !!token && !isTokenExpired(token), checkoutEmail,setCheckoutEmail }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => useContext(AuthContext);

export { AuthProvider, useAuth };