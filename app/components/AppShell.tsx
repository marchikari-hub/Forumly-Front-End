"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./sidebar";
import { RightSidebarInfo } from "./RightSidebarInfo";
import InboxBadge from "./InboxBadge";

const FULL_SCREEN_ROUTES = ["/login", "/register"];

export default function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const fullScreen = FULL_SCREEN_ROUTES.includes(pathname);

    useEffect(() => {
        try {
        const dark = localStorage.getItem("theme") === "dark";
        document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
        } catch {}
    }, [fullScreen]);

    if (fullScreen) return <>{children}</>;

    return (
        <div className="app-container">
        <InboxBadge />
        <Sidebar />
        <main className="main-content">{children}</main>
        <aside className="right-sidebar">
            <RightSidebarInfo />
        </aside>
        </div>
    );
}