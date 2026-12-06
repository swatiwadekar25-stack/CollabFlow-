import {useState } from "react";
import {Link , useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext.jsx";
import {useTheme} from "../context/ThemeContext.jsx";

export default function Navbar({onMenuClick}){
    const {user , logout} =useAuth();
    const {theme, toggleTheme} = useTheme();
    const [menuOpen , setMenuOpen] = useState(false);
    const navigate = useNavigate();

    function handlelogout(){
        logout();
        navigate("/login");
    }

    return(
        <header className="topbar"> 
        <button className="mobile-menu icon-button"
                onClick={onMenuClick}
                aria-label="Open-navigation">
                ☰
        </button>

        <Link className="brand" to="/dashboard">
        <span className="brand-mark">C</span>
        <span>Collab</span><span className="brand-accent">Sphere</span>
        </Link>

        <div className="topbar-right">
            <button
              className="theme-toggle workspace-theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>
            <span className="environment-label">DEMO WORKSPACE</span>

        <button
            className="avatar-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Account menu" >
            {(user?.name || "D").charAt(0).toUpperCase()}
        </button>

        {menuOpen && (
          <div className="account-menu">
            <strong>{user?.name || "Developer"}</strong>
            <span>{user?.email || "demo@example.com"}</span>
            <button onClick={handlelogout}>Log out</button>
          </div>
        )}

        </div>
        </header>
    )

}