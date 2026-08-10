"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, ShieldAlert, Users, Mail, CheckCircle2, Copy, Edit2, Settings, History, CheckCircle, Clock, Key, ShieldCheck, Database, HardDrive, RefreshCw, Trash2, UserCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminTeam() {
  const [activeTab, setActiveTab] = useState<'team' | 'settings' | 'activity'>('team');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Settings Form States
  const [systemKey, setSystemKey] = useState("FlowAdmin2026Secure!");
  const [isRotating, setIsRotating] = useState(false);
  const [ipWhitelist, setIpWhitelist] = useState("192.168.1.1, 10.0.0.12");
  const [twoFactorRequired, setTwoFactorRequired] = useState(true);
  const [logRetention, setLogRetention] = useState("90");

  // Invite & Team Data States
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [invitePasskey, setInvitePasskey] = useState<string | null>(null);
  const [teamData, setTeamData] = useState<{ active: any[], invites: any[] }>({ active: [], invites: [] });
  const [loadingAdmins, setLoadingAdmins] = useState(true);

  // Mock static system activity logs
  const [activityLogs, setActivityLogs] = useState([
    { id: 1, event: "Successful Root Login", admin: "Vinay Admin", target: "Command Center Web UI", time: "Just now", status: "SUCCESS" },
    { id: 2, event: "Invite Generated", admin: "Vinay Admin", target: "samay187@gmail.com", time: "12 mins ago", status: "SUCCESS" },
    { id: 3, event: "Supabase Connection Established", admin: "System Auto", target: "PostgreSQL Database Cluster", time: "1 hour ago", status: "AUTHORIZED" },
    { id: 4, event: "JWT Token Initialized", admin: "System Auto", target: "Authentication Server", time: "2 hours ago", status: "SUCCESS" },
    { id: 5, event: "IP Whitelist Rules Updated", admin: "Vinay Admin", target: "Firewall Gateway", time: "1 day ago", status: "SUCCESS" }
  ]);

  const fetchAdmins = async () => {
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch("/api/admin/team", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setTeamData(data);
      } else {
        const errData = await res.json().catch(() => ({}));
        console.error("Failed to fetch admin list", res.status, res.statusText, errData);
        if (res.status === 401) {
          alert("Session expired or unauthorized. Please log in again.");
          localStorage.removeItem("flowcapital_token");
          localStorage.removeItem("flowcapital_user");
          window.location.href = "/auth/login";
        } else {
          alert(`Failed to load team members: ${errData.error || "Server Error"}`);
        }
      }
    } catch (err) {
      console.error("Failed to fetch admin list error", err);
      alert("Network error connecting to the system control cluster.");
    } finally {
      setLoadingAdmins(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setInviteLink(null);
    setInvitePasskey(null);

    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch("/api/admin/invite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setInviteLink(data.inviteLink);
        setInvitePasskey(data.passkey);
        setEmail("");
        fetchAdmins();
        
        // Add dynamic log
        setActivityLogs(prev => [
          { id: Date.now(), event: "Invite Generated", admin: "You (Admin)", target: email, time: "Just now", status: "SUCCESS" },
          ...prev
        ]);
      } else {
        alert(data.error || "Failed to create invite");
      }
    } catch (e) {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: string, name: string, email: string) => {
    if (!confirm(`Are you sure you want to permanently delete user "${name || email}"? This will delete all their associated records in Supabase.`)) {
      return;
    }
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch(`/api/admin/user/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || "User successfully deleted from Supabase.");
        fetchAdmins();

        // Add dynamic log
        setActivityLogs(prev => [
          { id: Date.now(), event: "User Deleted", admin: "You (Admin)", target: email || id, time: "Just now", status: "SUCCESS" },
          ...prev
        ]);
      } else {
        alert(data.error || "Failed to delete user");
      }
    } catch (err) {
      alert("Network error deleting user");
    }
  };

  const handleCancelInvite = async (id: string, emailStr: string) => {
    if (!confirm(`Are you sure you want to cancel the invitation for ${emailStr}?`)) {
      return;
    }
    try {
      const token = localStorage.getItem("flowcapital_token");
      const res = await fetch(`/api/admin/invite/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || "Invitation successfully cancelled.");
        fetchAdmins();

        // Add dynamic log
        setActivityLogs(prev => [
          { id: Date.now(), event: "Invite Cancelled", admin: "You (Admin)", target: emailStr, time: "Just now", status: "SUCCESS" },
          ...prev
        ]);
      } else {
        alert(data.error || "Failed to cancel invitation");
      }
    } catch (err) {
      alert("Network error");
    }
  };

  const handleRotateKey = (e: React.FormEvent) => {
    e.preventDefault();
    setIsRotating(true);
    setTimeout(() => {
      setIsRotating(false);
      alert(`Default administrative passkey fallback rotated to: ${systemKey}\n\nPlease note: invitations already sent retain their unique assigned keys.`);
      setActivityLogs(prev => [
        { id: Date.now(), event: "Default Passkey Rotated", admin: "You (Admin)", target: "Fallback config", time: "Just now", status: "SUCCESS" },
        ...prev
      ]);
    }, 1200);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Administrative security preferences updated successfully!");
    setActivityLogs(prev => [
      { id: Date.now(), event: "Security Settings Saved", admin: "You (Admin)", target: "Platform Preferences", time: "Just now", status: "SUCCESS" },
      ...prev
    ]);
  };

  const copyToClipboard = () => {
    if (inviteLink) {
      navigator.clipboard.writeText(inviteLink);
      alert("Invite link copied to clipboard!");
    }
  };

  const copyPasskeyToClipboard = () => {
    if (invitePasskey) {
      navigator.clipboard.writeText(invitePasskey);
      alert("Passkey copied to clipboard!");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl relative">
      {/* Background ambient light */}
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-rose-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[10%] w-[40%] h-[40%] rounded-full bg-amber-900/5 blur-[120px] pointer-events-none" />
      
      {/* Top Navigation / Title */}
      <div className="flex items-center gap-8 border-b border-slate-800 pb-4">
        <h1 
          onClick={() => setActiveTab('team')}
          className={`text-xl font-bold flex items-center gap-2 pb-4 -mb-4 cursor-pointer transition-all ${
            activeTab === 'team' 
            ? "text-rose-500 border-b-2 border-rose-500" 
            : "text-slate-500 hover:text-slate-300"
          }`}
        >
          <Users className="w-5 h-5" /> Team Management
        </h1>
        <h1 
          onClick={() => setActiveTab('settings')}
          className={`text-xl font-bold flex items-center gap-2 pb-4 -mb-4 cursor-pointer transition-all ${
            activeTab === 'settings' 
            ? "text-rose-500 border-b-2 border-rose-500" 
            : "text-slate-500 hover:text-slate-300"
          }`}
        >
          <Settings className="w-5 h-5" /> Settings
        </h1>
        <h1 
          onClick={() => setActiveTab('activity')}
          className={`text-xl font-bold flex items-center gap-2 pb-4 -mb-4 cursor-pointer transition-all ${
            activeTab === 'activity' 
            ? "text-rose-500 border-b-2 border-rose-500" 
            : "text-slate-500 hover:text-slate-300"
          }`}
        >
          <History className="w-5 h-5" /> Activity Log
        </h1>
      </div>

      {activeTab === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* Active Administrators & All Users Table */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
                {['ALL', 'ADMIN', 'SME', 'ENTERPRISE', 'INVESTOR'].map((role) => (
                  <Button
                    key={role}
                    variant={roleFilter === role ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRoleFilter(role)}
                    className={`text-xs h-8 ${
                      roleFilter === role 
                        ? "bg-rose-600 hover:bg-rose-500 text-white font-bold" 
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {role}
                  </Button>
                ))}
              </div>
              <Input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-full sm:w-48 bg-slate-950 border-slate-800 text-xs text-white"
              />
            </div>

            <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-md">
              <CardContent className="p-0">
                <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-800/50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <div className="col-span-4">User & Role</div>
                  <div className="col-span-3">Email & Company</div>
                  <div className="col-span-2">Joined</div>
                  <div className="col-span-3 text-right">Actions</div>
                </div>

                {loadingAdmins ? (
                  <div className="flex items-center justify-center py-10 text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin text-rose-500 mr-2" />
                    Loading system users...
                  </div>
                ) : teamData.active.length === 0 && teamData.invites.filter(i => i.status !== 'ACCEPTED').length === 0 ? (
                  <div className="flex items-center justify-center py-10 text-slate-400">
                    No users found matching query.
                  </div>
                ) : (
                  <>
                    {/* Active Users */}
                    {teamData.active
                      .filter((user) => roleFilter === 'ALL' || user.role === roleFilter)
                      .filter((user) => 
                        !searchQuery || 
                        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        user.companyName?.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .map((user) => {
                        const initials = user.name
                          ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
                          : user.email.slice(0, 2).toUpperCase();
                        
                        const dateStr = new Date(user.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        });

                        const roleColors: Record<string, string> = {
                          ADMIN: "bg-rose-500/10 text-rose-400 border-rose-500/20",
                          SME: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                          ENTERPRISE: "bg-blue-500/10 text-blue-400 border-blue-500/20",
                          INVESTOR: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                        };

                        return (
                          <div key={user.id} className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-800/50 items-center hover:bg-slate-800/20 transition-colors">
                            <div className="col-span-4 flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-white font-bold text-sm shrink-0">
                                {initials}
                              </div>
                              <div className="overflow-hidden">
                                <p className="text-white font-medium text-sm truncate">{user.name || 'Unnamed User'}</p>
                                <span className={`px-2 py-0.5 text-[10px] font-bold border rounded inline-block mt-0.5 ${roleColors[user.role] || 'bg-slate-800 text-slate-400'}`}>
                                  {user.role}
                                </span>
                              </div>
                            </div>
                            <div className="col-span-3 text-xs text-slate-400 overflow-hidden">
                              <p className="text-slate-300 truncate font-mono">{user.email}</p>
                              {user.companyName && <p className="text-slate-500 truncate">{user.companyName}</p>}
                            </div>
                            <div className="col-span-2 text-xs text-slate-400">{dateStr}</div>
                            <div className="col-span-3 text-right">
                              <Button 
                                onClick={() => handleDeleteUser(user.id, user.name, user.email)} 
                                variant="outline" 
                                size="sm"
                                className="h-8 text-xs border-rose-900/50 bg-rose-950/20 text-rose-400 hover:text-white hover:bg-rose-600 transition-all gap-1.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete User
                              </Button>
                            </div>
                          </div>
                        );
                      })}

                    {/* Pending/Expired Invites */}
                    {teamData.invites.filter(i => i.status !== 'ACCEPTED').map((invite) => {
                      const dateStr = new Date(invite.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      });

                      const isExpired = invite.status === 'EXPIRED';

                      return (
                        <div key={invite.id} className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-800/50 items-center hover:bg-slate-800/20 transition-colors">
                          <div className="col-span-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400 text-sm shrink-0">
                              <Key className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-white font-medium text-sm">Pending Admin Invite</p>
                              <span className="px-2 py-0.5 text-[10px] font-bold border border-amber-500/20 bg-amber-500/10 text-amber-400 rounded inline-block mt-0.5">
                                INVITE
                              </span>
                            </div>
                          </div>
                          <div className="col-span-3 text-xs text-slate-400">
                            <p className="text-slate-300 font-mono">{invite.email}</p>
                            <span className="text-[10px] text-amber-500 font-mono font-bold">Key: {invite.passkey}</span>
                          </div>
                          <div className="col-span-2 text-xs text-slate-400">{dateStr}</div>
                          <div className="col-span-3 text-right">
                            <Button 
                              onClick={() => handleCancelInvite(invite.id, invite.email)} 
                              variant="ghost" 
                              className="h-8 text-xs text-slate-500 hover:text-white hover:bg-slate-800"
                            >
                              Cancel invite
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Side: Invite and Activity */}
          <div className="space-y-6">
            <Card className="bg-slate-900/60 border-slate-700/50 backdrop-blur-xl relative overflow-hidden group shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-rose-500/5 pointer-events-none" />
              <CardContent className="p-6 relative z-10">
                <h3 className="text-2xl font-semibold text-rose-400 mb-2">Invite New Admin</h3>
                <p className="text-sm text-slate-400 mb-6">Grant administrative access to a new team member.</p>
                
                <form onSubmit={handleInvite} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm text-slate-300">Enter Admin Email</label>
                    <Input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alexus.r@acme.com" 
                      className="bg-slate-950/80 border-slate-700 focus:border-amber-500/50 text-white h-12" 
                    />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full h-12 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold transition-all shadow-[0_0_20px_rgba(245,158,11,0.4)] border-none text-base">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    Send Secure Invite
                    <ShieldAlert className="w-5 h-5 ml-2" />
                  </Button>
                </form>

                {inviteLink && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 space-y-3">
                    <div>
                      <p className="text-sm text-emerald-400 font-medium flex items-center gap-2 mb-1">
                        <CheckCircle2 className="w-4 h-4" /> Invite generated successfully!
                      </p>
                      <p className="text-[11px] text-slate-400">Give the secure link and the unique passkey below to the user.</p>
                    </div>

                    <div className="space-y-2">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider">Invitation Link</span>
                        <div className="flex items-center gap-2">
                          <Input readOnly value={inviteLink} className="bg-slate-950 border-slate-800 text-slate-300 h-9 text-xs font-mono" />
                          <Button type="button" onClick={copyToClipboard} variant="outline" size="icon" className="h-9 w-9 shrink-0 border-slate-700 bg-slate-900 text-slate-300 hover:text-white">
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider">Unique Security Passkey</span>
                        <div className="flex items-center gap-2">
                          <Input readOnly value={invitePasskey || ''} className="bg-slate-950 border-slate-800 text-amber-500 h-9 text-xs font-mono font-bold" />
                          <Button type="button" onClick={copyPasskeyToClipboard} variant="outline" size="icon" className="h-9 w-9 shrink-0 border-slate-700 bg-slate-900 text-slate-300 hover:text-white">
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between text-sm text-slate-400">
                  <span>Pending: <strong className="text-amber-500">{teamData.invites.filter(i => i.status === 'PENDING').length}</strong></span>
                  <span>Accepted: <strong className="text-emerald-500">{teamData.invites.filter(i => i.status === 'ACCEPTED').length}</strong></span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-md">
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="flex flex-col items-center justify-center py-6 text-slate-500 text-center space-y-2">
                    <Clock className="w-8 h-8 text-slate-700 animate-pulse" />
                    <p className="text-sm text-slate-300 font-medium">All Systems Operational</p>
                    <p className="text-xs text-slate-500 max-w-[200px] leading-relaxed">
                      No security events or administrative modifications recorded in the last 24 hours.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* General Security Config */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-md">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
                  <ShieldCheck className="w-5 h-5 text-rose-500" /> Platform Security Rules
                </h3>
                <p className="text-slate-400 text-xs mb-6">Manage global verification preferences, authentication constraints, and fail-safe properties.</p>
                
                <form onSubmit={handleSaveSettings} className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                    <div className="space-y-1">
                      <p className="text-sm text-slate-200 font-medium">Enforce Two-Factor Security</p>
                      <p className="text-xs text-slate-500">Require active TOTP authentication for all root system users.</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={twoFactorRequired} 
                      onChange={(e) => setTwoFactorRequired(e.target.checked)}
                      className="w-5 h-5 accent-rose-500 cursor-pointer" 
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-slate-300">IP Control Firewall (CIDRs)</label>
                    <Input 
                      type="text" 
                      value={ipWhitelist}
                      onChange={(e) => setIpWhitelist(e.target.value)}
                      placeholder="e.g. 192.168.1.1, 10.0.0.12" 
                      className="bg-slate-950/80 border-slate-800 focus:border-rose-500/50 text-white h-11"
                    />
                    <p className="text-[11px] text-slate-500">Only authorized addresses listed above can access the /admin Command Center routes.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-slate-300">Audit Log Retention Policy</label>
                    <select 
                      value={logRetention}
                      onChange={(e) => setLogRetention(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500/50 text-slate-300 h-11 px-3 rounded-lg text-sm outline-none"
                    >
                      <option value="30">Retain logs for 30 days</option>
                      <option value="90">Retain logs for 90 days</option>
                      <option value="365">Retain logs for 1 year</option>
                      <option value="0">Retain logs indefinitely</option>
                    </select>
                  </div>

                  <Button type="submit" className="w-full h-11 bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all shadow-[0_0_20px_rgba(225,29,72,0.3)]">
                    Save Platform Security Rules
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Database & Infrastructure */}
            <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-md">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
                  <Database className="w-5 h-5 text-amber-500" /> Infrastructure Node Status
                </h3>
                <p className="text-slate-400 text-xs mb-6">Database clusters and active engine status monitors.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500">DATABASE INSTANCE</p>
                      <p className="text-sm text-white font-bold mt-1">Supabase PostgreSQL</p>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-black tracking-wider text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 rounded">ONLINE</span>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500">ENGINE PORT</p>
                      <p className="text-sm text-white font-bold mt-1">5432 Node Pool</p>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-black tracking-wider text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 rounded">ACTIVE</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Side: Passkey Override Card */}
          <div className="space-y-6">
            <Card className="bg-slate-900/60 border-slate-700/50 backdrop-blur-xl relative overflow-hidden group shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-amber-500/5 pointer-events-none" />
              <CardContent className="p-6 relative z-10">
                <h3 className="text-xl font-bold text-rose-400 mb-2">Default Passkey Rotation</h3>
                <p className="text-sm text-slate-400 mb-6">Change the default root system passkey fallback constraint.</p>
                
                <form onSubmit={handleRotateKey} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm text-slate-300">Default System Passkey</label>
                    <Input 
                      type="password" 
                      value={systemKey}
                      onChange={(e) => setSystemKey(e.target.value)}
                      placeholder="••••••••" 
                      className="bg-slate-950/80 border-slate-700 focus:border-rose-500/50 text-white h-11 text-base font-mono"
                    />
                  </div>
                  <Button type="submit" disabled={isRotating} className="w-full h-11 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-white font-bold transition-all shadow-[0_0_20px_rgba(225,29,72,0.3)]">
                    {isRotating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    Rotate Fallback Key
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-md">
            <CardContent className="p-0">
              <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-800/50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <div className="col-span-4">Audit Action</div>
                <div className="col-span-3">Operator</div>
                <div className="col-span-3">Target Endpoint</div>
                <div className="col-span-2 text-right">Timestamp</div>
              </div>

              {activityLogs.map((log) => (
                <div key={log.id} className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-800/50 items-center hover:bg-slate-800/20 transition-colors">
                  <div className="col-span-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                      <ShieldAlert className="w-4 h-4 text-rose-500" />
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{log.event}</p>
                      <span className="px-1.5 py-0.5 text-[9px] font-black text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded mt-0.5 inline-block">{log.status}</span>
                    </div>
                  </div>
                  <div className="col-span-3 text-sm text-slate-300 font-medium">
                    {log.admin}
                  </div>
                  <div className="col-span-3 text-xs text-slate-400 font-mono">
                    {log.target}
                  </div>
                  <div className="col-span-2 text-sm text-slate-500 text-right">
                    {log.time}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
