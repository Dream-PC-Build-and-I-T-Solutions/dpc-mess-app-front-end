import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme, ThemeToggle } from "../context/ThemeContext";
import useSocket from "../hooks/useSocket";
import api from "../services/api";
import Chat from "./Chat";

const Users = () => {
  const { user, logout, login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const socket = useSocket();

  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);

  // Profile modal state
  const [showProfile, setShowProfile] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [profilePreview, setProfilePreview] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nameLoading, setNameLoading] = useState(false);
  const [nameError, setNameError] = useState("");
  const [nameSuccess, setNameSuccess] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get("/api/users");
      setUsers(data);
    } catch (err) { console.error("Failed to fetch users", err); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  useEffect(() => {
    if (!socket) return;
    socket.on("online_users", (ids) => { setOnlineUsers(ids); fetchUsers(); });
    socket.on("receive_message", () => { fetchUsers(); });
    socket.on("message_sent", () => { fetchUsers(); });
    return () => {
      socket.off("online_users");
      socket.off("receive_message");
      socket.off("message_sent");
    };
  }, [socket, fetchUsers]);

  useEffect(() => {
    if (searchTerm.trim() === "") { fetchUsers(); setIsSearchActive(false); return; }
    setIsSearchActive(true);
    const delay = setTimeout(async () => {
      try {
        const { data } = await api.get(`/api/users/search?q=${searchTerm}`);
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) { console.error("Search failed", err); }
    }, 300);
    return () => clearTimeout(delay);
  }, [searchTerm, fetchUsers]);

  const handleLogout = async () => { await logout(); navigate("/login"); };

  const handleSelectUser = (u) => {
    setSelectedUserId(u._id);
    setSelectedUser(u);
    setShowSidebar(false);
    setTimeout(fetchUsers, 500);
  };

  const handleBackToList = () => {
    setSelectedUserId(null);
    setSelectedUser(null);
    setShowSidebar(true);
    fetchUsers();
  };

  const isOnline = (uid) => onlineUsers.includes(uid.toString());

  const handleOpenProfile = () => {
    setShowProfile(true);
    setFirstName(user?.firstName || "");
    setLastName(user?.lastName || "");
    setProfileImage(null); setProfilePreview(null);
    setProfileError(""); setProfileSuccess("");
    setNameError(""); setNameSuccess("");
  };

  const handleCloseProfile = () => {
    setShowProfile(false);
    setProfileImage(null); setProfilePreview(null);
    setProfileError(""); setProfileSuccess("");
    setNameError(""); setNameSuccess("");
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/jpg", "image/png"];
    if (!allowed.includes(file.type)) { setProfileError("Please upload a jpeg, jpg, or png file."); return; }
    if (file.size > 5 * 1024 * 1024) { setProfileError("File size must be under 5MB."); return; }
    setProfileError(""); setProfileImage(file);
    setProfilePreview(URL.createObjectURL(file));
  };

  const handleProfileUpload = async () => {
    if (!profileImage) return;
    setProfileLoading(true); setProfileError(""); setProfileSuccess("");
    try {
      const formData = new FormData();
      formData.append("image", profileImage);
      const { data } = await api.put("/api/auth/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      login({ ...user, avatar: data.avatar });
      setProfileSuccess("Profile photo updated!"); setProfileImage(null);
    } catch (err) {
      setProfileError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally { setProfileLoading(false); }
  };

  const handleSaveName = async () => {
    if (!firstName.trim() || !lastName.trim()) { setNameError("First and last name are required."); return; }
    if (firstName.trim() === user?.firstName && lastName.trim() === user?.lastName) { setNameError("No changes detected."); return; }
    setNameLoading(true); setNameError(""); setNameSuccess("");
    try {
      const { data } = await api.put("/api/auth/name", { firstName: firstName.trim(), lastName: lastName.trim() });
      login({ ...user, firstName: data.firstName, lastName: data.lastName });
      setNameSuccess("Name updated successfully!");
    } catch (err) {
      setNameError(err.response?.data?.message || "Failed to update name.");
    } finally { setNameLoading(false); }
  };

  // Theme tokens
  const t = isDark ? {
    pageBg:         "#111112",
    sidebarBg:      "#111112",
    sidebarBorder:  "#2c2c2e",
    headerBorder:   "#1c1c1e",
    brandName:      "#e1e6f0",
    logoutBg:       "rgba(162,165,171,0.1)",
    logoutColor:    "#a2a5ab",
    logoutHoverBg:  "rgba(162,165,171,0.18)",
    userCardBg:     "rgba(162,165,171,0.05)",
    userCardBorder: "rgba(162,165,171,0.07)",
    userCardHover:  "rgba(162,165,171,0.09)",
    meOnlineBorder: "#111112",
    meName:         "#d1d5db",
    meStatus:       "#6b6f78",
    searchBg:       "#18191a",
    searchBorder:   "#2c2c2e",
    searchColor:    "#d1d5db",
    listLabel:      "#6b6f78",
    emptyIcon:      "#2c2c2e",
    emptyText:      "#6b6f78",
    itemHover:      "rgba(255,255,255,0.04)",
    itemActive:     "rgba(162,165,171,0.08)",
    statusBorder:   "#111112",
    userName:       "#d1d5db",
    badgeOnlineBg:  "rgba(72,187,120,0.15)",
    badgeOnlineC:   "#48bb78",
    badgeOffBg:     "rgba(255,255,255,0.05)",
    badgeOffC:      "#6b6f78",
    lastMsg:        "#6b6f78",
    scrollThumb:    "#2c2c2e",
    chatEmptyBg:    "#18191a",
    chatEmptyTitle: "#d1d5db",
    chatEmptyText:  "#6b6f78",
    hintBg:         "#1c1c1e",
    hintText:       "#a2a5ab",
    modalBg:        "#1c1c1e",
    modalScrollT:   "#2c2c2e",
    modalBorder:    "#2c2c2e",
    sectionBorder:  "#2c2c2e",
    sectionLabel:   "#6b6f78",
    userName2:      "#e1e6f0",
    userEmail:      "#6b6f78",
    fieldLabel:     "#a2a5ab",
    inputBg:        "#111112",
    inputBorder:    "#2c2c2e",
    inputColor:     "#d1d5db",
    inputFocusBg:   "#111112",
    previewBorder:  "#2c2c2e",
    closeBtnBg:     "#18191a",
    closeBtnBorder: "#2c2c2e",
    closeBtnColor:  "#6b6f78",
  } : {
    pageBg:         "#f3f4f6",
    sidebarBg:      "#ffffff",
    sidebarBorder:  "#e5e7eb",
    headerBorder:   "#f0f0f0",
    brandName:      "#111112",
    logoutBg:       "#fff5f5",
    logoutColor:    "#a2a5ab",
    logoutHoverBg:  "#fed7d7",
    userCardBg:     "rgba(162,165,171,0.06)",
    userCardBorder: "rgba(162,165,171,0.12)",
    userCardHover:  "rgba(162,165,171,0.1)",
    meOnlineBorder: "#fff",
    meName:         "#111112",
    meStatus:       "#9ca3af",
    searchBg:       "#f9fafb",
    searchBorder:   "#e5e7eb",
    searchColor:    "#111112",
    listLabel:      "#9ca3af",
    emptyIcon:      "#d1d5db",
    emptyText:      "#9ca3af",
    itemHover:      "#f9fafb",
    itemActive:     "rgba(162,165,171,0.1)",
    statusBorder:   "#fff",
    userName:       "#111112",
    badgeOnlineBg:  "#f0fff4",
    badgeOnlineC:   "#276749",
    badgeOffBg:     "#f3f4f6",
    badgeOffC:      "#9ca3af",
    lastMsg:        "#9ca3af",
    scrollThumb:    "#e5e7eb",
    chatEmptyBg:    "#f9fafb",
    chatEmptyTitle: "#111112",
    chatEmptyText:  "#9ca3af",
    hintBg:         "#ffffff",
    hintText:       "#4a5568",
    modalBg:        "#ffffff",
    modalScrollT:   "#e5e7eb",
    modalBorder:    "#e5e7eb",
    sectionBorder:  "#f0f0f0",
    sectionLabel:   "#9ca3af",
    userName2:      "#111112",
    userEmail:      "#9ca3af",
    fieldLabel:     "#6b7280",
    inputBg:        "#f9fafb",
    inputBorder:    "#e5e7eb",
    inputColor:     "#111112",
    inputFocusBg:   "#ffffff",
    previewBorder:  "#e5e7eb",
    closeBtnBg:     "#ffffff",
    closeBtnBorder: "#e5e7eb",
    closeBtnColor:  "#9ca3af",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        @import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; width: 100%; overflow: hidden; font-family: 'Inter', sans-serif; }
        .sidebar-search-input:focus { border-color: #a2a5ab !important; }
        .profile-input:focus { border-color: #a2a5ab !important; }
        .profile-preview-box:hover { border-color: #a2a5ab !important; }
        .profile-close-btn:hover { border-color: #a2a5ab !important; color: #a2a5ab !important; }
        .sidebar-user-item:hover { background: ${t.itemHover} !important; }
        .sidebar-current-user:hover { background: ${t.userCardHover} !important; }
        .sidebar-current-user:hover .sidebar-me-edit-hint { opacity: 1 !important; }
        .profile-save-name-btn:hover:not(:disabled), .profile-upload-btn:hover:not(:disabled) { transform: translateY(-1px); }
        .profile-save-name-btn:disabled, .profile-upload-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        @keyframes profileFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes profileSlideUp { from { opacity: 0; transform: translateY(24px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .sidebar-users-list::-webkit-scrollbar { width: 4px; }
        .sidebar-users-list::-webkit-scrollbar-track { background: transparent; }
        .sidebar-users-list::-webkit-scrollbar-thumb { background: ${t.scrollThumb}; border-radius: 4px; }
        .profile-modal::-webkit-scrollbar { width: 4px; }
        .profile-modal::-webkit-scrollbar-thumb { background: ${t.modalScrollT}; border-radius: 4px; }
        @media (max-width: 768px) {
          .messenger-sidebar { position: fixed; top: 0; left: 0; bottom: 0; z-index: 100; width: 100vw !important; min-width: unset !important; transform: translateX(0); transition: transform 0.3s ease; }
          .messenger-sidebar.hidden { transform: translateX(-100%); }
          .messenger-chat-area { position: fixed; inset: 0; z-index: 99; }
          .profile-name-row { flex-direction: column !important; gap: 12px !important; }
        }
        @media (min-width: 769px) and (max-width: 1100px) { .messenger-sidebar { width: 280px !important; min-width: 280px !important; } }
        @media (min-width: 1101px) { .messenger-sidebar { width: 340px !important; min-width: 340px !important; } }
      `}</style>

      <ThemeToggle style={{ top: 16, right: 16 }} />

      <div style={{ display:"flex", height:"100vh", width:"100vw", background:t.pageBg, overflow:"hidden", fontFamily:"'Inter', sans-serif", transition:"background 0.3s ease" }}>
        {/* ── Sidebar ── */}
        <div className={`messenger-sidebar ${!showSidebar ? 'hidden' : ''}`} style={{ width:320, minWidth:320, background:t.sidebarBg, borderRight:`1px solid ${t.sidebarBorder}`, display:"flex", flexDirection:"column", height:"100vh", overflow:"hidden", boxShadow:"2px 0 12px rgba(0,0,0,0.06)", flexShrink:0, transition:"background 0.3s ease" }}>
          <div style={{ padding:"18px 16px 14px", borderBottom:`1px solid ${t.headerBorder}`, flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                {/* Updated with /message-icon.png */}
                <div style={{ width:38, height:38, borderRadius:10, background:"linear-gradient(135deg, #a2a5ab, #18191a)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                   <img src="/dpcbits1.png" alt="Logo" style={{ width:70, height:40, objectFit: "contain" }} />
                </div>
                <span style={{ fontSize:18, fontWeight:700, color:t.brandName, transition:"color 0.3s" }}>DREAM PC BUILD</span>
              </div>
              <button onClick={handleLogout} title="Logout" style={{ width:38, height:38, borderRadius:10, border:"none", background:t.logoutBg, color:t.logoutColor, fontSize:16, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"background 0.2s, transform 0.15s", flexShrink:0 }}
                onMouseEnter={e => e.currentTarget.style.background = t.logoutHoverBg}
                onMouseLeave={e => e.currentTarget.style.background = t.logoutBg}>
                <i className="fa-solid fa-right-from-bracket"></i>
              </button>
            </div>

            <div className="sidebar-current-user" onClick={handleOpenProfile} title="Edit profile" style={{ display:"flex", alignItems:"center", gap:12, background:t.userCardBg, padding:"12px 14px", borderRadius:14, marginBottom:14, border:`1px solid ${t.userCardBorder}`, cursor:"pointer", transition:"background 0.2s", position:"relative" }}>
              <div style={{ position:"relative", flexShrink:0 }}>
                <img src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=a2a5ab&color=fff`} alt={user?.firstName} style={{ width:44, height:44, borderRadius:"50%", objectFit:"cover", border:"2px solid #a2a5ab" }} />
                <div style={{ position:"absolute", bottom:1, right:1, width:12, height:12, borderRadius:"50%", background:"#48bb78", border:`2px solid ${t.meOnlineBorder}` }} />
              </div>
              <div>
                <div style={{ fontSize:14, fontWeight:600, color:t.meName, transition:"color 0.3s" }}>{user?.firstName} {user?.lastName}</div>
                <div style={{ fontSize:12, color:t.meStatus, display:"flex", alignItems:"center", gap:5, marginTop:2 }}>
                  <i className="fa-solid fa-circle" style={{ fontSize:8, color:"#48bb78" }}></i> Active now
                </div>
              </div>
              <div className="sidebar-me-edit-hint" style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", fontSize:11, color:"#a2a5ab", fontWeight:600, opacity:0, transition:"opacity 0.2s", display:"flex", alignItems:"center", gap:4 }}>
                <i className="fa-solid fa-pen" style={{ fontSize:10 }}></i> Edit
              </div>
            </div>

            <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
              <i className="fa-solid fa-magnifying-glass" style={{ position:"absolute", left:12, color:"#a0aec0", fontSize:13, zIndex:1 }}></i>
              <input type="text" placeholder="Search people..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="sidebar-search-input"
                style={{ width:"100%", height:40, padding:"0 36px", borderRadius:10, border:`1.5px solid ${t.searchBorder}`, fontSize:13, outline:"none", background:t.searchBg, color:t.searchColor, fontFamily:"'Inter', sans-serif", transition:"border-color 0.2s" }} />
              {searchTerm && <i className="fa-solid fa-xmark" onClick={() => setSearchTerm("")} style={{ position:"absolute", right:12, color:"#a0aec0", fontSize:12, cursor:"pointer" }} />}
            </div>
          </div>

          <div className="sidebar-users-list" style={{ flex:1, overflowY:"auto", padding:"6px 8px" }}>
            <p style={{ fontSize:11, fontWeight:600, color:t.listLabel, textTransform:"uppercase", letterSpacing:"0.8px", padding:"10px 10px 6px", display:"flex", alignItems:"center", gap:6 }}>
              <i className="fa-solid fa-users"></i>
              {isSearchActive ? 'Search Results' : 'All Conversations'}
            </p>
            {users.length === 0 ? (
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"40px 20px" }}>
                <i className="fa-solid fa-user-slash" style={{ fontSize:32, color:t.emptyIcon, marginBottom:12 }}></i>
                <p style={{ fontSize:14, color:t.emptyText, textAlign:"center" }}>{isSearchActive ? "No users found" : "No users available"}</p>
              </div>
            ) : (
              users.map((u) => (
                <div key={u._id} className="sidebar-user-item" onClick={() => handleSelectUser(u)}
                  style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:14, cursor:"pointer", transition:"background 0.15s", marginBottom:2, borderLeft:`3px solid ${selectedUserId === u._id ? "#a2a5ab" : "transparent"}`, background: selectedUserId === u._id ? t.itemActive : "transparent" }}>
                  <div style={{ position:"relative", flexShrink:0 }}>
                    <img src={u.avatar || `https://ui-avatars.com/api/?name=${u.firstName}+${u.lastName}&background=4a4d52&color=fff`} alt={u.firstName} style={{ width:48, height:48, borderRadius:"50%", objectFit:"cover" }} />
                    <div style={{ position:"absolute", bottom:1, right:1, width:13, height:13, borderRadius:"50%", border:`2px solid ${t.statusBorder}`, background: isOnline(u._id) ? '#48bb78' : '#6b6f78' }} />
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:3 }}>
                      <span style={{ fontSize:14, fontWeight:600, color:t.userName, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", transition:"color 0.3s" }}>{u.firstName} {u.lastName}</span>
                      <span style={{ fontSize:10, fontWeight:600, padding:"2px 7px", borderRadius:20, flexShrink:0, marginLeft:6, background: isOnline(u._id) ? t.badgeOnlineBg : t.badgeOffBg, color: isOnline(u._id) ? t.badgeOnlineC : t.badgeOffC }}>
                        {isOnline(u._id) ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    <p style={{ fontSize:12, color:t.lastMsg, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", display:"flex", alignItems:"center", gap:4 }}>
                      {u.lastMessageIsYours && <i className="fa-solid fa-reply" style={{ fontSize:10, color:"#a2a5ab", flexShrink:0 }}></i>}
                      {u.lastMessage}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Chat Area ── */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", height:"100vh", overflow:"hidden", minWidth:0 }}>
          {selectedUserId ? (
            <Chat inlineUserId={selectedUserId} inlineChatUser={selectedUser} onBack={handleBackToList} />
          ) : (
            <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", background:t.chatEmptyBg, transition:"background 0.3s ease" }}>
              <div style={{ textAlign:"center", padding:20 }}>
                <div style={{ width:96, height:96, borderRadius:"50%", background:"rgba(162,165,171,0.08)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}>
                   <img src="/dpcc.png" alt="Logo" style={{ width:90, height:90, objectFit: "contain" }} />
                </div>
                <h2 style={{ fontSize:26, fontWeight:700, color:t.chatEmptyTitle, marginBottom:10, transition:"color 0.3s" }}>Your Messages</h2>
                <p style={{ fontSize:15, color:t.chatEmptyText, marginBottom:32 }}>Select a conversation to start chatting</p>
                <div style={{ display:"flex", flexDirection:"column", gap:10, alignItems:"center" }}>
                  {[
                    { icon:'fa-solid fa-arrow-pointer', text:'Click any user to open chat' },
                    { icon:'fa-solid fa-paper-plane',   text:'Send messages instantly' },
                    { icon:'fa-solid fa-bolt',          text:'Real-time delivery' },
                  ].map((h,i) => (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:10, background:t.hintBg, padding:"11px 22px", borderRadius:12, boxShadow:"0 2px 8px rgba(0,0,0,0.06)" }}>
                      <i className={h.icon} style={{ fontSize:14, background:"linear-gradient(135deg, #a2a5ab, #18191a)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}></i>
                      <span style={{ fontSize:13, color:t.hintText, fontWeight:500 }}>{h.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Profile Modal ── */}
        {showProfile && (
          <div className="profile-overlay" onClick={(e) => e.target === e.currentTarget && handleCloseProfile()}
            style={{ position:"fixed", inset:0, zIndex:200, background:"rgba(0,0,0,0.5)", backdropFilter:"blur(4px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20, animation:"profileFadeIn 0.2s ease forwards" }}>
            <div className="profile-modal" style={{ background:t.modalBg, borderRadius:24, width:"100%", maxWidth:460, boxShadow:"0 24px 80px rgba(0,0,0,0.3)", animation:"profileSlideUp 0.3s ease forwards", overflow:"hidden", maxHeight:"90vh", overflowY:"auto", border:`1px solid ${t.modalBorder}`, transition:"background 0.3s ease" }}>
              <div style={{ background:"linear-gradient(135deg, #a2a5ab, #18191a)", padding:"28px 28px 64px", position:"relative", textAlign:"center" }}>
                <button className="profile-modal-close" onClick={handleCloseProfile} style={{ position:"absolute", top:16, right:16, width:32, height:32, borderRadius:"50%", border:"none", background:"rgba(255,255,255,0.2)", color:"#fff", fontSize:14, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"background 0.2s" }}>
                  <i className="fa-solid fa-xmark"></i>
                </button>
                <div style={{ fontSize:20, fontWeight:700, color:"#fff" }}>Profile Settings</div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.8)", marginTop:4 }}>Update your name and photo</div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", marginTop:-52, padding:"0 28px 20px", position:"relative" }}>
                <div style={{ position:"relative", marginBottom:14 }}>
                  <img src={profilePreview || user?.avatar || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=a2a5ab&color=fff&size=200`} alt="avatar" style={{ width:100, height:100, borderRadius:"50%", objectFit:"cover", border:"4px solid #fff", boxShadow:"0 4px 20px rgba(0,0,0,0.2)" }} />
                  <label className="profile-avatar-edit-btn" htmlFor="profile-avatar-input" title="Change photo" style={{ position:"absolute", bottom:2, right:2, width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg, #a2a5ab, #18191a)", border:"2px solid #fff", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", transition:"transform 0.2s" }}>
                    <i className="fa-solid fa-camera" style={{ fontSize:12, color:"#fff" }}></i>
                  </label>
                  <input id="profile-avatar-input" type="file" accept="image/jpeg,image/jpg,image/png" style={{ display:"none" }} onChange={handleProfileImageChange} />
                </div>
                <div style={{ fontSize:18, fontWeight:700, color:t.userName2 }}>{user?.firstName} {user?.lastName}</div>
                <div style={{ fontSize:13, color:t.userEmail, marginTop:3 }}>{user?.email}</div>
              </div>

              {/* Edit Name */}
              <div style={{ padding:"0 28px 20px" }}>
                <div style={{ fontSize:11, fontWeight:700, color:t.sectionLabel, textTransform:"uppercase", letterSpacing:"0.7px", marginBottom:14, display:"flex", alignItems:"center", gap:7, paddingBottom:8, borderBottom:`1px solid ${t.sectionBorder}` }}>
                  <i className="fa-solid fa-user-pen" style={{ color:"#a2a5ab", fontSize:12 }}></i> Edit Name
                </div>
                <div className="profile-name-row" style={{ display:"flex", gap:12 }}>
                  {[
                    { label:"First Name", value:firstName, setter:setFirstName },
                    { label:"Last Name",  value:lastName,  setter:setLastName  },
                  ].map((field, i) => (
                    <div key={i} style={{ display:"flex", flexDirection:"column", gap:6, flex:1 }}>
                      <label style={{ fontSize:12, fontWeight:600, color:t.fieldLabel, display:"flex", alignItems:"center", gap:6 }}>
                        <i className="fa-solid fa-user" style={{ color:"#a2a5ab", fontSize:11 }}></i> {field.label}
                      </label>
                      <input type="text" value={field.value} placeholder={field.label}
                        onChange={e => { field.setter(e.target.value); setNameError(""); setNameSuccess(""); }}
                        className="profile-input"
                        style={{ height:44, width:"100%", fontSize:14, padding:"0 14px", borderRadius:10, border:`2px solid ${t.inputBorder}`, outline:"none", background:t.inputBg, color:t.inputColor, fontFamily:"'Inter', sans-serif", transition:"border-color 0.2s, background 0.2s" }} />
                    </div>
                  ))}
                </div>
                <button className="profile-save-name-btn" onClick={handleSaveName} disabled={nameLoading || !firstName.trim() || !lastName.trim()}
                  style={{ width:"100%", height:44, borderRadius:10, border:"none", background:"linear-gradient(135deg, #a2a5ab, #18191a)", color:"#e1e6f0", fontSize:14, fontWeight:600, fontFamily:"'Inter', sans-serif", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginTop:14, transition:"opacity 0.2s, transform 0.15s", boxShadow:"0 3px 12px rgba(0,0,0,0.3)" }}>
                  {nameLoading ? <><i className="fa-solid fa-spinner fa-spin"></i> Saving...</> : <><i className="fa-solid fa-floppy-disk"></i> Save Name</>}
                </button>
              </div>
              {nameError && <div style={{ margin:"0 28px 14px", padding:"10px 14px", borderRadius:10, fontSize:13, display:"flex", alignItems:"center", gap:8, background:"rgba(220,50,50,0.1)", border:"1px solid rgba(220,50,50,0.25)", color:"#fc8181" }}><i className="fa-solid fa-circle-exclamation"></i>{nameError}</div>}
              {nameSuccess && <div style={{ margin:"0 28px 14px", padding:"10px 14px", borderRadius:10, fontSize:13, display:"flex", alignItems:"center", gap:8, background:"rgba(56,161,105,0.1)", border:"1px solid rgba(56,161,105,0.25)", color:"#68d391" }}><i className="fa-solid fa-circle-check"></i>{nameSuccess}</div>}

              {/* Profile Photo */}
              <div style={{ padding:"0 28px 20px" }}>
                <div style={{ fontSize:11, fontWeight:700, color:t.sectionLabel, textTransform:"uppercase", letterSpacing:"0.7px", marginBottom:14, display:"flex", alignItems:"center", gap:7, paddingBottom:8, borderBottom:`1px solid ${t.sectionBorder}` }}>
                  <i className="fa-solid fa-image" style={{ color:"#a2a5ab", fontSize:12 }}></i> Profile Photo
                </div>
                <div className="profile-preview-box" style={{ border:`2px dashed ${t.previewBorder}`, borderRadius:12, padding:18, textAlign:"center", cursor:"pointer", transition:"border-color 0.2s, background 0.2s" }}>
                  <label htmlFor="profile-avatar-input" style={{ cursor:"pointer", display:"block" }}>
                    {profilePreview ? (
                      <><img src={profilePreview} alt="preview" style={{ width:72, height:72, borderRadius:"50%", objectFit:"cover", border:"3px solid #a2a5ab", margin:"0 auto 10px", display:"block" }} />
                      <span style={{ fontSize:13, color:"#a2a5ab", fontWeight:600 }}><i className="fa-solid fa-check" style={{ marginRight:6 }}></i>Photo selected — click Save Photo to upload</span></>
                    ) : (
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5 }}>
                        <i className="fa-solid fa-cloud-arrow-up" style={{ fontSize:26, color:t.sectionLabel }}></i>
                        <span style={{ fontSize:13, color:t.sectionLabel }}>Click to choose a photo</span>
                        <small style={{ fontSize:11, color:t.sectionLabel }}>JPEG, JPG, PNG — max 5MB</small>
                      </div>
                    )}
                  </label>
                </div>
                <button className="profile-upload-btn" onClick={handleProfileUpload} disabled={!profileImage || profileLoading}
                  style={{ width:"100%", height:44, borderRadius:10, border:"none", background:"linear-gradient(135deg, #a2a5ab, #18191a)", color:"#e1e6f0", fontSize:14, fontWeight:600, fontFamily:"'Inter', sans-serif", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginTop:14, transition:"opacity 0.2s, transform 0.15s", boxShadow:"0 3px 12px rgba(0,0,0,0.3)" }}>
                  {profileLoading ? <><i className="fa-solid fa-spinner fa-spin"></i> Uploading...</> : <><i className="fa-solid fa-cloud-arrow-up"></i> Save Photo</>}
                </button>
              </div>
              {profileError && <div style={{ margin:"0 28px 14px", padding:"10px 14px", borderRadius:10, fontSize:13, display:"flex", alignItems:"center", gap:8, background:"rgba(220,50,50,0.1)", border:"1px solid rgba(220,50,50,0.25)", color:"#fc8181" }}><i className="fa-solid fa-circle-exclamation"></i>{profileError}</div>}
              {profileSuccess && <div style={{ margin:"0 28px 14px", padding:"10px 14px", borderRadius:10, fontSize:13, display:"flex", alignItems:"center", gap:8, background:"rgba(56,161,105,0.1)", border:"1px solid rgba(56,161,105,0.25)", color:"#68d391" }}><i className="fa-solid fa-circle-check"></i>{profileSuccess}</div>}

              <div style={{ padding:"0 28px 28px" }}>
                <button className="profile-close-btn" onClick={handleCloseProfile}
                  style={{ width:"100%", height:44, borderRadius:10, border:`2px solid ${t.closeBtnBorder}`, background:t.closeBtnBg, color:t.closeBtnColor, fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:"'Inter', sans-serif", transition:"border-color 0.2s, color 0.2s" }}>
                  <i className="fa-solid fa-xmark" style={{ marginRight:8 }}></i>Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Users;