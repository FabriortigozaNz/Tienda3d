import './login.css';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useState } from "react"
import { API_URL } from "../config";



const Login = () => {

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)

  const navigate = useNavigate()
  const { login, token,user } = useAuth()

console.log("Usuario logueado:", user);

  const handleLogin = async (body) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        setError(data.success || "Credenciales invalidas")
        return null;
      }
   
     //Si todo ok, devolvemos el objeto tal cual
      return data // <- ahora devuelve un objeto con { token }
    } catch (error) {
      console.error("Error de conexión:", error)
      setError("Error de conexión. Intenta nuevamente.");
      return null
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const dataUser = {
      email,
      password
    }

     const result = await handleLogin(dataUser)

    if (!result || !result.token) {
      return
  }
    login(result.token)
    navigate("/dashboard", { replace: true })
    
  }


  return (
    <div className='contenedor'>
    <div className="login-container">
      <div className="login-box">
        <div className="login-left">
          <h2> Iniciar sesión en Tienda3d</h2>
        {
          !token && <form onSubmit={handleSubmit} >
   
            <label htmlFor="email">Email</label>
            <input type="email" placeholder="juan@example.com" value={email} onChange={(e) => { setEmail(e.target.value) }} />

            <label htmlFor="password">Contraseña</label>
            <input type="password" id="password" placeholder="contraseña"  value={password} onChange={(e) => { setPassword(e.target.value) }}  />

            <button type="submit" className="sign-in-btn">Iniciar Sesion</button>
            {error && <p style={{ color: "red" }}>{error}</p>}
          
          </form>
        }
        </div>

        <div className="login-right">
          <button className="social-btn facebook">Continue con Facebook</button>
          <button className="social-btn google">Continue con Google</button>
          <button className="social-btn github">Continue con GitHub</button>
        </div>
      </div>

      <div className="login-footer">
        <span>¿No tienes una cuenta?</span>
        <Link to="/signup">Registrate</Link>
      </div>
    </div>
    </div>
  );
};

export default Login;