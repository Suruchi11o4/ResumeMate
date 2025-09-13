
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User, Resume, SkillAnalysis } from "@/entities/all";
import {
  FileText,
  LayoutDashboard,
  Sparkles,
  Target,
  Palette,
  User as UserIcon,
  Menu,
  X,
  Settings,
  LogOut,
  Shield,
  FileSignature
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "Resume Builder",
    url: createPageUrl("Builder"),
    icon: FileText,
  },
  {
    title: "Cover Letter",
    url: createPageUrl("CoverLetter"),
    icon: FileSignature,
  },
  {
    title: "AI Optimizer",
    url: createPageUrl("Optimizer"),
    icon: Sparkles,
  },
  {
    title: "Skills Analysis",
    url: createPageUrl("SkillsAnalysis"),
    icon: Target,
  },
  {
    title: "ATS Checker",
    url: createPageUrl("ATSChecker"),
    icon: Shield,
  },
  {
    title: "Templates",
    url: createPageUrl("Templates"),
    icon: Palette,
  },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    resumeCount: 0,
    avgScore: 0,
    skillGaps: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      const [resumes, analyses] = await Promise.all([
        Resume.filter({ created_by: currentUser.email }),
        SkillAnalysis.filter({ created_by: currentUser.email }),
      ]);

      const avgScore = resumes.length > 0
        ? resumes.reduce((sum, r) => sum + (r.optimization_score || 0), 0) / resumes.length
        : 0;

      const skillGaps = analyses.reduce((sum, a) => sum + (a.missing_skills?.length || 0), 0);

      setStats({
        resumeCount: resumes.length,
        avgScore: Math.round(avgScore),
        skillGaps,
      });

    } catch (error) {
      console.log("User not authenticated or error loading data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await User.logout();
      window.location.reload();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleLogin = async () => {
    try {
      await User.login();
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --primary-navy: #1e293b;
          --primary-purple: #6366f1;
          --accent-purple: #8b5cf6;
          --soft-gray: #f8fafc;
          --border-light: #e2e8f0;
          --text-primary: #1e293b;
          --text-secondary: #64748b;
        }
        
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
        }
        
        .gradient-bg {
          background: linear-gradient(135deg, var(--primary-navy) 0%, var(--primary-purple) 100%);
        }
        
        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
        
        .text-gradient {
          background: linear-gradient(135deg, var(--primary-purple), var(--accent-purple));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>

      <div className="min-h-screen flex w-full">
        <Sidebar className="border-r border-slate-200 bg-white">
          <SidebarHeader className="border-b border-slate-100 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl text-slate-900">ResumeAI</h2>
                <p className="text-xs text-slate-500 font-medium">Smart Career Builder</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        className={`hover:bg-indigo-50 hover:text-indigo-700 transition-all duration-200 rounded-xl mb-1 font-medium ${location.pathname === item.url
                            ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-500'
                            : 'text-slate-600'
                          }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-3 py-3">
                          <item.icon className="w-5 h-5" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="mt-8">

            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-100 p-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="flex items-center gap-3 hover:bg-slate-50 p-2 rounded-lg transition-colors duration-200 cursor-pointer w-full">
                    <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {user.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-semibold text-slate-900 text-sm truncate">
                        {user.full_name || 'User'}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                  </div>
                </DropdownMenuTrigger>


                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer flex items-center text-red-600 focus:text-red-600 focus:bg-red-50">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign out
                </DropdownMenuItem>

              </DropdownMenu>
            ) : (
              <div
                onClick={handleLogin}
                className="flex items-center gap-3 hover:bg-slate-50 p-2 rounded-lg transition-colors duration-200 cursor-pointer"
              >
                <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                  <UserIcon className="w-4 h-4 text-slate-600" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="font-semibold text-slate-900 text-sm">Sign In</p>
                  <p className="text-xs text-slate-500">Access your resumes</p>
                </div>
              </div>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col bg-slate-50">
          {/* Header for mobile */}
          {/* <header className="bg-white border-b border-slate-200 px-6 py-4 md:hidden"> */}
          {/* <div className="flex items-center gap-4"> */}
          {/* <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200" /> */}
          {/* <h1 className="text-xl font-bold text-slate-900">ResumeAI</h1> */}
          {/* </div> */}
          {/* </header> */}

          {/* Main content */}
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
