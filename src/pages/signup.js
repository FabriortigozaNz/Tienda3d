import React from 'react';
import './SignUp.css';
import { Link } from 'react-router-dom';
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {  useAuth} from "../pages/AuthContext";
import { API_URL } from "../config";


const SignUp = () => {


  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const navigate = useNavigate()
  const { login }= useAuth () // obtener funcion login del conetxto

  const handleEmail = (e) => {
    setEmail(e.target.value)
  }

  const handlePassword = (e) => {
    setPassword(e.target.value)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError("")
    setMessage("")

    const newDataUser = {
      email,
      password
    }

    // const validDomains = ["@gmail.com", "@yahoo.com", "@outlook.com", "@hotmail.com", "@icloud.com", "@protonmail.com"];

    // if (!validDomains.some(domain => email.endsWith(domain))) {
    //   setError("El correo electrónico debe ser de un proveedor conocido. Por favor, utilice un correo electrónico válido de proveedores como Gmail, Yahoo, Outlook, Hotmail, iCloud o ProtonMail.");
    //   return;
    // }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

    if (!emailRegex.test(email)) {
      setError("El correo electrónico no es válido. Por favor, ingrese un correo electrónico válido.")
      return
    }

    if (password.length < 6 || password.length > 12) {
      setError("La contraseña debe tener al menos 6 caracteres y un máximo de 12 caracteres.")
      return
    }

    const passwordRegex = /^(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]+$/

    if (!passwordRegex.test(password)) {
      setError("La contraseña debe tener al menos un caracter especial.")
      return
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        body: JSON.stringify(newDataUser),
        headers: { "Content-Type": "application/json" }
      })

      const data = await response.json()

       if (response.ok && data.success) {
        // ✅ Registro exitoso
        setEmail("")
        setPassword("")
        setMessage("Usuario registrado con éxito")
        // 👈 LOGIN AUTOMÁTICO si el backend devuelve token
        if (data.token) {
          login(data.token) // Usar la función login del AuthContext
          setTimeout(() => {
            navigate("/") // Ir al inicio ya logueado
          }, 1500)
        } else {
          // Si no hay token, ir a login manual
          setTimeout(() => {
            navigate("/login")
          }, 1500)
        }
      } else {
        // ❌ Error del servidor
        setError(data.message || "Error en el registro")
      }
    } catch (err) {
      console.error("Error en registro:", err)
      
      // 👈 Mejorar manejo de errores
      if (err.message.includes("E11000") || err.message.includes("duplicate")) {
        setError("El registro ha sido denegado porque ya existe un usuario con ese correo electrónico. Por favor, utilice otro correo electrónico.")
      } else {
        setError("Error de conexión. Intente nuevamente.")
      }
    }
  }


  return (
    <div className='contenedor'>
    <div className="login-container">
      <div className="login-box">
        <div className="login-left">
          <h2>Registrate en Tienda3d</h2>
          <form onSubmit={handleSubmit}>
           <label htmlFor="fullname">Nombre completo</label>
           <input type="text" id="fullname" placeholder="Juan Pérez"/>

            <label htmlFor="email">Email</label>
            <input type="email"
             placeholder="juan@example.com"
             value={email} onChange={handleEmail}
             pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
             required
              />

            <label htmlFor="password">Contraseña</label>
            <input type="password"
            placeholder="contraseña" 
            value={password} 
            onChange={handlePassword}
            required
             />

            <button type="submit" className="sign-in-btn">Registrarse→</button>
            {message && <p style={{ color: "green" }}>{message}</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}
          </form>
        </div>

        <div className="login-right">
          <button className="social-btn facebook">Continue con Facebook</button>
          <button className="social-btn google">Continue con Google</button>
          <button className="social-btn github">Continue con GitHub</button>
        </div>
      </div>

      <div className="login-footer">
        <span>¿Ya tienes una cuenta?</span>
        <Link to="/login">Inicia Sesion</Link>
      </div>
    </div>
    </div>
  );
};

export default SignUp;
