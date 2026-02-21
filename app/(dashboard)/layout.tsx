"use client";

import { useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Menu, X, Building, FileText, Folder, LayoutGrid, Loader2, LogOut, Package, PanelLeftClose, PanelLeftOpen, Settings, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

const pathTitles = {
    '/leads': 'Leads',
    '/projects': 'Projects',
    '/floor-plan': 'Floor Plan Manager',
    '/vendors': 'Vendors',
    '/catalog': 'Catalog',
    '/templates': 'PDF Template Settings',
    '/settings': 'Settings'
}

export default function Layout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [isExpanded, setIsExpanded] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    if (status === "loading") {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-slate-50">
                <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        );
    }

    if (!session) return null;

    const navItems = [
        { label: 'Leads', title: 'Leads', icon: User, href: '/leads' },
        { label: 'Projects', title: 'Projects', icon: Folder, href: '/projects' },
        // { label: 'Floor Plan', title: 'Floor Plan Manager', icon: LayoutGrid, href: '/floor-plan' },
        { label: 'Vendors', title: 'Vendors', icon: Building, href: '/vendors' },
        { label: 'Catalog', title: 'Catalog', icon: Package, href: '/catalog' },
        { label: 'Template', title: 'PDF Template Settings', icon: FileText, href: '/templates' },
        { label: 'Settings', title: 'Settings', icon: Settings, href: '/settings' }
    ];

    const renderNavItem = (item: { href: string; icon: any; label: string }, isLink: boolean = true) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        const content = (
            <div className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-slate-100',
                isActive && 'bg-white text-primary shadow-sm border border-slate-100',
                !isExpanded && 'md:justify-center md:px-2'
            )}>
                <Icon className={cn("h-4 w-4 shrink-0 transition-colors", isActive ? "text-primary" : "text-slate-500")} />
                <span className={cn("text-sm font-medium", !isExpanded && "md:hidden")}>{item.label}</span>
            </div>
        );

        if (!isExpanded) {
            return (
                <TooltipProvider key={item.label} delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild className="hidden md:flex">
                            {isLink ? <Link href={item.href} className="w-full">{content}</Link> : <div className="w-full cursor-default">{content}</div>}
                        </TooltipTrigger>
                        <TooltipContent side="right" className="font-medium bg-slate-900 text-white border-0">
                            {item.label}
                        </TooltipContent>
                        {/* Mobile specific version since tooltip trigger is hidden */}
                        <div className="md:hidden w-full">
                            {isLink ? <Link href={item.href} className="w-full">{content}</Link> : <div className="w-full cursor-default">{content}</div>}
                        </div>
                    </Tooltip>
                </TooltipProvider>
            );
        }

        return isLink ? (
            <Link key={item.label} href={item.href} className="w-full">
                {content}
            </Link>
        ) : (
            <div key={item.label} className="w-full">
                {content}
            </div>
        );
    };

    return (
        <div className="flex flex-col md:flex-row h-screen bg-gray-50 overflow-hidden">
            {/* Desktop Sidebar */}
            <aside
                className={cn(
                    "hidden md:flex flex-col border-r bg-white/50 backdrop-blur-xl sticky top-0 transition-all duration-300 ease-in-out border-slate-200 shadow-sm z-30",
                    isExpanded ? "w-[220px]" : "w-[52px]"
                )}
            >
                <div className="flex h-10 items-center border-b border-slate-100 px-2 justify-between shrink-0">
                    {isExpanded ? (
                        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-800 transition-opacity duration-300">
                            <div className="bg-primary/10 p-1 rounded-lg">
                                <Package className="h-4 w-4 text-primary" />
                            </div>
                            <span className='ellipsis truncate'>Vibe Studio</span>
                        </Link>
                    ) : (
                        <Link href="/" className="mx-auto">
                            <div className="bg-primary/10 p-1 rounded-lg hover:bg-primary/20 transition-colors">
                                <Package className="h-4 w-4 text-primary" />
                            </div>
                        </Link>
                    )}

                    {isExpanded && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsExpanded(false)}
                            className="h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                        >
                            <PanelLeftClose className="h-4 w-4" />
                        </Button>
                    )}
                </div>
                <nav className="p-2 space-y-1">
                    {navItems.map(item => renderNavItem(item))}
                </nav>
                <div className="mt-auto p-2 border-t border-slate-100 bg-slate-50/50">
                    {!isExpanded ? (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsExpanded(true)}
                            className="w-full h-10 text-slate-500 hover:text-primary hover:bg-primary/5"
                        >
                            <PanelLeftOpen className="h-4 w-4" />
                        </Button>
                    ) : (
                        <Button variant="ghost" className="w-full gap-2 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => signOut()}>
                            <LogOut className="h-4 w-4" />
                            Logout
                        </Button>
                    )}

                    {!isExpanded && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => signOut()}
                            className="w-full h-10 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                            <LogOut className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </aside>

            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between px-4 py-1 bg-white border-b sticky top-0 z-40">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                        {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </Button>
                    <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-800">
                        <div className="bg-primary/10 p-1 rounded-lg">
                            <Package className="h-4 w-4 text-primary" />
                        </div>
                        <span className='ellipsis truncate'>Vibe Studio</span>
                    </Link>
                </div>
                <Button variant="ghost" size="icon" onClick={() => signOut()}>
                    <LogOut className="h-4 w-4 text-slate-500" />
                </Button>
            </div>

            {/* Mobile Drawer Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Drawer Content */}
            <aside
                className={cn(
                    "md:hidden fixed inset-y-0 left-0 w-[220px] bg-white z-50 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col",
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="h-10 px-2 border-b flex items-center gap-2 font-bold text-lg text-slate-800">
                    <div className="bg-primary/10 p-1 rounded-lg">
                        <Package className="h-4 w-4 text-primary" />
                    </div>
                    <span>Vibe Studio</span>
                </div>
                <nav className="p-2 space-y-1 flex-1">
                    {navItems.map(item => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                pathname === item.href ? "bg-primary/10 text-primary" : "text-slate-600 hover:bg-slate-50"
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="p-4 border-t bg-slate-50">
                    <Button variant="outline" className="w-full gap-2 text-red-600 hover:bg-red-50 hover:text-red-700 border-red-100" onClick={() => signOut()}>
                        <LogOut className="h-4 w-4" />
                        Logout
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto overflow-x-hidden h-full p-4">
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl md:text-sm uppercase font-bold tracking-tight text-gray-900">{
                            pathTitles[pathname]
                        }</h1>
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
}
