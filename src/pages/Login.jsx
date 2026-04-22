import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme, ThemeToggle } from "../context/ThemeContext";
import api from "../services/api";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/api/auth/login", formData);
      login(data);
      navigate("/users");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again!");
    } finally {
      setLoading(false);
    }
  };

  const t = isDark ? dark : light;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        @import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', sans-serif; }
        @keyframes loginFadeUp {
          from { opacity: 0; transform: translateY(28px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .login-card-container { animation: loginFadeUp 0.7s ease forwards; }
        @media (max-width: 768px) {
          .login-left { display: none !important; }
          .login-card-container { max-width: 440px !important; min-height: auto !important; border-radius: 20px !important; }
          .login-right { padding: 44px 32px !important; border-radius: 20px !important; }
        }
        @media (max-width: 480px) {
          .login-right { padding: 36px 24px !important; }
          .login-form-title { font-size: 26px !important; }
        }
        .login-input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 30px ${isDark ? "#18191a" : "#ffffff"} inset !important;
          -webkit-text-fill-color: ${isDark ? "#e1e6f0" : "#1a1a1a"} !important;
        }
        .login-input::placeholder { color: ${isDark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.25)"}; font-size: 14px; }
        .login-input:focus { border-bottom-color: #a2a5ab !important; }
        .login-eye:hover { color: #a2a5ab !important; }
        .login-submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(0,0,0,0.4) !important; }
        .login-submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .login-link-row a:hover { color: ${isDark ? "#e1e6f0" : "#111112"} !important; }
      `}</style>

      <ThemeToggle />

      <div style={{
        minHeight: "100vh", width: "100%", display: "flex", alignItems: "center",
        justifyContent: "center", fontFamily: "'Inter', sans-serif",
        background: t.pageBg, padding: "24px 16px", position: "relative", overflow: "hidden",
        transition: "background 0.3s ease",
      }}>
        <div className="login-card-container" style={{
          position: "relative", zIndex: 2, width: "100%", maxWidth: 920,
          minHeight: 520, borderRadius: 24, overflow: "hidden", display: "flex",
          boxShadow: isDark ? "0 24px 80px rgba(0,0,0,0.5), 0 8px 24px rgba(0,0,0,0.3)" : "0 24px 80px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.07)",
        }}>

          {/* ── LEFT gradient panel ── */}
          <div className="login-left" style={{
            flex: 1.1, background: "linear-gradient(145deg, #2c2c2e 0%, #1c1c1e 45%, #111112 100%)",
            display: "flex", alignItems: "flex-end", justifyContent: "flex-start",
            padding: "40px 44px", position: "relative", overflow: "hidden", minHeight: 520,
          }}>
            {[
              { w:220, h:220, top:"-60px",  left:"-60px"  },
              { w:160, h:160, top:"60px",   right:"-40px" },
              { w:120, h:120, bottom:"80px",left:"30px"    },
              { w:80,  h:80,  bottom:"20px",right:"60px"    },
            ].map((c,i) => (
              <div key={i} style={{
                position:"absolute", borderRadius:"50%", background:"rgba(255,255,255,0.06)", pointerEvents:"none",
                width:c.w, height:c.h, top:c.top, left:c.left, right:c.right, bottom:c.bottom,
              }} />
            ))}
            
            {/* Header Logo Section */}
            <div style={{ position:"absolute", top:36, left:40, display:"flex", alignItems:"center", gap:10 }}>
              {/* Actual PNG Replacement - Size retained at 22px */}
              <img 
                src="/dpcbits1.png" 
                alt="Message Icon" 
                style={{ 
                  width: 70, 
                  height: 70, 
                  objectFit: "contain",
                  display: "block" 
                }} 
              />
              <span style={{ fontSize:18, fontWeight:700, color:"#fff", letterSpacing:"0.5px" }}>DREAM PC BUILD</span>
            </div>

            <div style={{ position:"relative", zIndex:2, color:"#fff" }}>
              <h2 style={{ fontSize:30, fontWeight:700, lineHeight:1.25, marginBottom:14, color:"#fff" }}>
                Don't have an<br />account?
              </h2>
              <p style={{ fontSize:14, fontWeight:300, color:"rgba(255,255,255,0.75)", lineHeight:1.7, marginBottom:28, maxWidth:280 }}>
                Connect with friends and the world around you on DREAM PC BUILD. It's Free!
              </p>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {[
                  { icon:"fa-solid fa-bolt",          text:"Where conversation meets!" },
                  { icon:"fa-solid fa-user-friends",  text:"Private conversations" },
                  { icon:"fa-solid fa-shield-halved", text:"Secure & encrypted" },
                ].map((f,i) => (
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:10, background:"rgba(255,255,255,0.1)", backdropFilter:"blur(8px)", border:"1px solid rgba(255,255,255,0.12)", padding:"10px 16px", borderRadius:10 }}>
                    <i className={f.icon} style={{ fontSize:13, color:"rgba(255,255,255,0.9)" }}></i>
                    <span style={{ fontSize:13, color:"rgba(255,255,255,0.9)", fontWeight:400 }}>{f.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT form panel ── */}
          <div className="login-right" style={{
            flex:1, background:t.cardBg, display:"flex", alignItems:"center",
            justifyContent:"center", padding:"52px 44px", transition:"background 0.3s ease",
          }}>
            <div style={{ width:"100%", maxWidth:340 }}>
              <h2 className="login-form-title" style={{ fontSize:32, fontWeight:300, color:t.titleColor, marginBottom:36, letterSpacing:"0.5px", transition:"color 0.3s" }}>Sign in</h2>

              <form onSubmit={handleSubmit}>
                {error && (
                  <div style={{ background:"rgba(197,48,48,0.15)", border:"1px solid rgba(197,48,48,0.3)", color:"#fc8181", padding:"10px 14px", borderRadius:8, fontSize:13, display:"flex", alignItems:"center", gap:8, marginBottom:20 }}>
                    <i className="fa-solid fa-circle-exclamation"></i>
                    {error}
                  </div>
                )}

                <div style={{ marginBottom:22 }}>
                  <div style={{ fontSize:12, fontWeight:500, color:t.labelColor, display:"flex", alignItems:"center", gap:7, marginBottom:8, letterSpacing:"0.3px" }}>
                    <i className="fa-solid fa-envelope" style={{ color:"#a2a5ab", fontSize:11 }}></i> E-mail
                  </div>
                  <div style={{ position:"relative" }}>
                    <input
                      type="text" name="email" placeholder="your@email.com"
                      value={formData.email} onChange={handleChange} required
                      className="login-input"
                      style={{ width:"100%", height:46, background:"transparent", border:"none", borderBottom:`1px solid ${t.inputBorder}`, color:t.inputColor, fontSize:15, fontFamily:"'Inter', sans-serif", outline:"none", padding:"0 40px 0 0", transition:"border-color 0.2s" }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom:22 }}>
                  <div style={{ fontSize:12, fontWeight:500, color:t.labelColor, display:"flex", alignItems:"center", gap:7, marginBottom:8, letterSpacing:"0.3px" }}>
                    <i className="fa-solid fa-lock" style={{ color:"#a2a5ab", fontSize:11 }}></i> Password
                  </div>
                  <div style={{ position:"relative" }}>
                    <input
                      type={showPassword ? "text" : "password"} name="password"
                      placeholder="••••••••••••" value={formData.password}
                      onChange={handleChange} required
                      className="login-input"
                      style={{ width:"100%", height:46, background:"transparent", border:"none", borderBottom:`1px solid ${t.inputBorder}`, color:t.inputColor, fontSize:15, fontFamily:"'Inter', sans-serif", outline:"none", padding:"0 40px 0 0", transition:"border-color 0.2s" }}
                    />
                    <i
                      className={`login-eye fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position:"absolute", right:0, top:"50%", transform:"translateY(-50%)", color:t.eyeColor, cursor:"pointer", fontSize:15, transition:"color 0.2s" }}
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="login-submit-btn" style={{
                  width:"100%", height:50, border:"none", borderRadius:10,
                  background:"linear-gradient(135deg, #a2a5ab, #18191a)",
                  color:"#e1e6f0", fontSize:16, fontWeight:600, fontFamily:"'Inter', sans-serif",
                  cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
                  gap:9, marginTop:30, transition:"opacity 0.2s, transform 0.15s, box-shadow 0.2s",
                  boxShadow:"0 4px 20px rgba(0,0,0,0.35)", letterSpacing:"0.3px",
                }}>
                  {loading
                    ? <><i className="fa-solid fa-spinner fa-spin"></i> Signing in...</>
                    : <><i className="fa-solid fa-right-to-bracket"></i> Sign In</>
                  }
                </button>
              </form>

              <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginTop:24, fontSize:13 }}>
                <span style={{ color:t.mutedColor }}>Don't have an account?</span>
                <Link to="/" className="login-link-row" style={{ color:"#a2a5ab", fontWeight:600, textDecoration:"none", display:"flex", alignItems:"center", gap:5, transition:"color 0.2s" }}>
                  <i className="fa-solid fa-user-plus"></i> Sign up
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ── Theme tokens ─────────────────────────────────────────────────────────────
const dark = {
  pageBg:      "#18191a",
  cardBg:      "#18191a",
  titleColor:  "#e1e6f0",
  labelColor:  "#a0aec0",
  inputColor:  "#e1e6f0",
  inputBorder: "rgba(255,255,255,0.15)",
  eyeColor:    "rgba(255,255,255,0.3)",
  mutedColor:  "#6b6f78",
};

const light = {
  pageBg:      "#f3f4f6",
  cardBg:      "#ffffff",
  titleColor:  "#111112",
  labelColor:  "#6b7280",
  inputColor:  "#111112",
  inputBorder: "rgba(0,0,0,0.18)",
  eyeColor:    "rgba(0,0,0,0.3)",
  mutedColor:  "#9ca3af",
};

export default Login;