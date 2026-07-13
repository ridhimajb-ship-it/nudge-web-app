import React, { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { 
  Home, 
  PlusCircle, 
  BookOpen, 
  Sparkles, 
  Star, 
  Heart, 
  Target, 
  Calendar,
  LogOut,
  Menu,
  X
} from "lucide-react";
import { useListPendingReflections, getListPendingReflectionsQueryKey } from "@workspace/api-client-react";
import { Button } from "./ui/button";

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: Home },
  { path: "/log", label: "Log Expense", icon: PlusCircle },
  { path: "/journal", label: "Journal", icon: BookOpen },
  { path: "/insights", label: "Insights", icon: Sparkles },
  { path: "/personality", label: "Personality", icon: Star },
  { path: "/reflect", label: "Reflect", icon: Heart },
  { path: "/challenges", label: "Challenges", icon: Target },
  { path: "/monthly", label: "Monthly", icon: Calendar },
];

export function MainLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  
  const { data: pendingReflections } = useListPendingReflections({
    query: { enabled: !!user, queryKey: getListPendingReflectionsQueryKey() },
  });
  
  const pendingCount = pendingReflections?.length || 0;

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-sidebar px-4 py-6">
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-serif italic text-xl">
            N
          </div>
          <span className="font-serif italic text-2xl tracking-tight text-sidebar-foreground">Nudge</span>
        </div>
        
        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path} className="block">
                <div 
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? "bg-primary/10 text-primary font-medium" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} strokeWidth={isActive ? 2.5 : 2} />
                  <span>{item.label}</span>
                  
                  {item.path === "/reflect" && pendingCount > 0 && (
                    <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {pendingCount}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="pt-6 border-t border-border mt-auto">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium overflow-hidden">
              {user?.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || "U"
              )}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{user?.firstName || "User"}</span>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-md border-b border-border z-30 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-serif italic text-sm">
            N
          </div>
          <span className="font-serif italic text-lg tracking-tight">Nudge</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-foreground">
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-20 bg-background pt-16 pb-20 overflow-y-auto">
          <div className="p-4 space-y-2">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path} onClick={() => setIsMobileMenuOpen(false)} className="block">
                  <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground"
                  }`}>
                    <item.icon className="w-5 h-5" />
                    <span className="text-lg">{item.label}</span>
                    {item.path === "/reflect" && pendingCount > 0 && (
                      <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {pendingCount}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
            <div className="pt-6 mt-6 border-t border-border">
              <Button variant="ghost" className="w-full justify-start text-lg h-12 text-destructive" onClick={logout}>
                <LogOut className="w-5 h-5 mr-3" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative bg-card/30 md:bg-transparent pb-20 md:pb-0 pt-16 md:pt-0">
        <div className="max-w-4xl mx-auto p-4 md:p-8 min-h-full">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur-lg border-t border-border pb-safe z-30">
        <div className="flex items-center justify-around px-2 py-2">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path} className="flex-1">
                <div className="flex flex-col items-center justify-center py-1 gap-1 relative">
                  {isActive && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-b-full" />
                  )}
                  <item.icon 
                    className={`w-6 h-6 transition-all ${isActive ? "text-primary scale-110" : "text-muted-foreground"}`} 
                    strokeWidth={isActive ? 2.5 : 2} 
                  />
                  <span className={`text-[10px] transition-all ${isActive ? "text-primary font-medium" : "text-muted-foreground"}`}>
                    {item.label}
                  </span>
                  
                  {item.path === "/reflect" && pendingCount > 0 && (
                    <span className="absolute top-0 right-1/4 flex h-3 w-3 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-primary-foreground">
                      {pendingCount}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
