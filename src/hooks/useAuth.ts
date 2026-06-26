import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
interface AuthContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
}

const useAuth = (): AuthContextType => {
  return useContext(AuthContext)
};

export default useAuth;
