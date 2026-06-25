"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import {
  LogOut,
  Menu,
  Home,
  Share2,
  Upload,
  Zap,
  X,
} from "lucide-react";

const sidebarItems = [
  { href: "/home", icon: Home, label: "Dashboard", badge: null },
  { href: "/video-upload", icon: Upload, label: "Upload Video", badge: null },
  { href: "/social-share", icon: Share2, label: "Social Share", badge: null },
];

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useClerk();
  const { user, isLoaded } = useUser();

  useEffect(() => {
    if (isLoaded) {
      setIsLoading(false);
    }
  }, [isLoaded]);

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push("/");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="drawer lg:drawer-open h-screen flex flex-col">
      <input
        id="sidebar-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={sidebarOpen}
        onChange={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="drawer-content flex flex-col h-full">
        {/* ===== NAVBAR ===== */}
        <header className="navbar bg-base-100 border-b border-base-300 shadow-sm sticky top-0 z-30">
          <div className="flex-1 px-4 lg:px-8">
            <div className="flex items-center gap-4">
              {/* Mobile Menu Button */}
              <button
                className="btn btn-ghost btn-circle lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Logo */}
              <Link href="/home" className="flex items-center gap-2 group">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/70 group-hover:shadow-lg transition-shadow">
                  <Zap className="w-6 h-6 text-primary-content" />
                </div>
                <div className="hidden md:flex flex-col">
                  <h1 className="text-lg font-bold leading-none">Cloudinary</h1>
                  <p className="text-xs text-base-content/60">Showcase</p>
                </div>
              </Link>
            </div>
          </div>

          {/* User Info */}
          <div className="flex-none gap-2 px-4 lg:px-8">
            {isLoading ? (
              <div className="skeleton w-10 h-10 rounded-full" />
            ) : user ? (
              <div className="flex items-center gap-3">
                {/* User Avatar */}
                <div className="avatar online">
                  <div className="w-10 rounded-full ring-2 ring-primary ring-offset-2 ring-offset-base-100">
                    <img
                      src={user.imageUrl}
                      alt={user.username || "User"}
                      className="object-cover"
                    />
                  </div>
                </div>

                {/* User Name (Hidden on Mobile) */}
                <div className="hidden sm:flex flex-col text-sm">
                  <p className="font-medium">
                    {user.username || user.firstName || "User"}
                  </p>
                  <p className="text-xs text-base-content/60 truncate max-w-xs">
                    {user.emailAddresses[0]?.emailAddress}
                  </p>
                </div>

                {/* Sign Out Button */}
                <button
                  onClick={handleSignOut}
                  className="btn btn-ghost btn-circle tooltip tooltip-left"
                  data-tip="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : null}
          </div>
        </header>

        {/* ===== MAIN CONTENT ===== */}
        <main className="flex-1 overflow-y-auto bg-base-50">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
      </div>

      {/* ===== SIDEBAR ===== */}
      <div className="drawer-side z-40">
        {/* Overlay */}
        <label
          htmlFor="sidebar-drawer"
          className="drawer-overlay lg:hidden"
        />

        {/* Sidebar Content */}
        <aside className="bg-base-100 w-64 h-full flex flex-col border-r border-base-300 shadow-xl lg:shadow-none">
          {/* Close Button (Mobile) */}
          <button
            className="btn btn-ghost btn-circle absolute top-4 right-4 lg:hidden"
            onClick={closeSidebar}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Logo Section */}
          <div className="p-6 border-b border-base-200 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-primary/70">
                <Zap className="w-7 h-7 text-primary-content" />
              </div>
              <div className="flex flex-col">
                <h2 className="text-lg font-bold">Cloudinary</h2>
                <p className="text-xs text-base-content/60">Showcase</p>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="flex-1 overflow-y-auto p-4">
            <ul className="menu menu-compact gap-2">
              {sidebarItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeSidebar}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                        isActive
                          ? "bg-primary text-primary-content shadow-md"
                          : "hover:bg-base-200 text-base-content"
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? "flex-shrink-0" : ""}`} />
                      <span className="font-medium flex-1">{item.label}</span>
                      {isActive && (
                        <div className="w-2 h-2 rounded-full bg-primary-content hidden sm:block" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* User Profile Card (Mobile & Desktop) */}
          {!isLoading && user && (
            <>
              <div className="divider m-0" />
              <div className="p-4">
                <div className="card bg-base-200 shadow-sm">
                  <div className="card-body p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="avatar">
                        <div className="w-10 rounded-full">
                          <img src={user.imageUrl} alt={user.username || "User"} />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">
                          {user.username || user.firstName || "User"}
                        </p>
                        <p className="text-xs text-base-content/60 truncate">
                          {user.emailAddresses[0]?.emailAddress}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="btn btn-outline btn-sm w-full gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Footer Note */}
          <div className="px-4 py-3 border-t border-base-200 text-center text-xs text-base-content/50">
            <p>Content Creation Suite</p>
          </div>
        </aside>
      </div>
    </div>
  );
}