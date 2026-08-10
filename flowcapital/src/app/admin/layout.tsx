import { AdminSidebar } from "@/components/admin-sidebar";
import { RoleGuard } from "@/components/role-guard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col md:flex-row selection:bg-rose-500/30">
      <AdminSidebar />
      <main className="flex-1 min-w-0 flex flex-col h-screen overflow-y-auto relative z-10">
        {/* Deep Command Center Background Glows */}
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-rose-900/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] left-[10%] w-[40%] h-[40%] rounded-full bg-amber-900/10 blur-[120px] pointer-events-none" />
        
        <div className="flex-1 p-6 md:p-8 w-full max-w-7xl mx-auto relative z-10">
          <RoleGuard>
            {children}
          </RoleGuard>
        </div>
      </main>
    </div>
  );
}
