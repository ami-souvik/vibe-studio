"use client";

import { useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Menu, X, FileText, Folder, LayoutGrid, Loader2, LogOut, Package, Settings, User, CreditCard, MapPin, ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SettingsDialog } from '@/components/settings-dialog';
import { AgenticChatPanel } from '@/components/agentic-chat';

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
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        );
    }

    if (!session) return null;

    const navItems = [
        // { label: 'Dashboard', title: 'Dashboard', icon: LayoutGrid, href: '/' },
        { label: 'Tasks', title: 'Tasks', icon: ClipboardList, href: '/tasks' },
        { label: 'Leads', title: 'Leads', icon: User, href: '/leads' },
        { label: 'Site Visits', title: 'Site Visits', icon: MapPin, href: '/site-visit' },
        { label: 'Projects', title: 'Projects', icon: Folder, href: '/projects' },
        { label: 'Quotations', title: 'Quotations', icon: FileText, href: '/quotation' },
        { label: 'Payments', title: 'Payments', icon: CreditCard, href: '/payments' },
        { label: 'Master List', title: 'Master List', icon: Package, href: '/master-list' },
    ];

    const currentTitle = navItems.find(item => pathname === item.href || pathname.startsWith(item.href !== '/' ? item.href : '/___impossible'))?.title || 'Dashboard';

    const renderNavItem = (item: { href: string; icon: any; label: string }, isLink: boolean = true) => {
        const Icon = item.icon;
        const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

        const content = (
            <div className={cn(
                'flex items-center gap-3 rounded-none px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/5',
                isActive && 'bg-primary/10 text-primary border-none',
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
                        <TooltipTrigger asChild className="hidden md:flex justify-center">
                            {isLink ? <Link href={item.href} className="w-full">{content}</Link> : <div className="w-full cursor-default">{content}</div>}
                        </TooltipTrigger>
                        <TooltipContent side="right" className="font-medium bg-slate-900 text-white border-0">
                            {item.label}
                        </TooltipContent>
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
        <div className="flex flex-col md:flex-row h-screen bg-background overflow-hidden font-sans">
            <aside
                className={cn(
                    "hidden md:flex flex-col border-r bg-card/50 backdrop-blur-xl sticky top-0 transition-all duration-300 ease-in-out border-white/5 shadow-sm z-30",
                    isExpanded ? "w-[220px]" : "w-[64px]"
                )}
            >
                <div className={cn("flex items-center px-2 shrink-0 transition-all duration-300", isExpanded ? "h-14 mt-4 mb-2 justify-between" : "flex-col gap-4 mt-6 mb-6 justify-center")}>
                    {isExpanded ? (
                        <>
                            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-foreground transition-opacity duration-300 ml-2">
                                <div className="bg-primary p-1.5 rounded-none text-white">
                                    <Package className="h-5 w-5" />
                                </div>
                                <h1 className='ellipsis truncate text-primary'>Atelier</h1>
                            </Link>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsExpanded(false)}
                                className="h-8 w-8 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link href="/">
                                <div className="bg-primary/10 p-1.5 rounded-none hover:bg-primary/20 transition-colors">
                                    <Package className="h-5 w-5 text-primary" />
                                </div>
                            </Link>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsExpanded(true)}
                                className="h-8 w-8 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </>
                    )}
                </div>

                <nav className="p-2 space-y-1">
                    {navItems.map(item => renderNavItem(item))}
                </nav>

                <div className="mt-auto flex flex-col items-center">
                    <div className="p-4 w-full">
                        {isExpanded ? (
                            <div className="flex items-center justify-between mb-4 p-2 bg-muted/30 rounded-none border border-border/50">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-none bg-primary/10 flex items-center justify-center shrink-0 border border-primary/10">
                                        <User className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-[13px] font-bold text-foreground truncate">{session?.user?.name || "User"}</span>
                                        <span className="text-[10px] text-slate-500 truncate">{session?.user?.email}</span>
                                    </div>
                                </div>
                                <SettingsDialog trigger={
                                    <Button variant="ghost" size="icon-sm" className="rounded-none hover:bg-background hover:shadow-sm transition-all text-muted-foreground hover:text-primary">
                                        <Settings className="h-3.5 w-3.5" />
                                    </Button>
                                } />
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-4 mb-4">
                                <SettingsDialog trigger={
                                    <Button variant="ghost" size="icon-sm" className="rounded-none hover:bg-slate-100 transition-all text-slate-500">
                                        <Settings className="h-5 w-5" />
                                    </Button>
                                } />
                                <div className="w-8 h-8 rounded-none bg-slate-100 flex items-center justify-center border border-slate-200">
                                    <User className="h-4 w-4 text-slate-400" />
                                </div>
                            </div>
                        )}

                        {isExpanded ? (
                            <Button variant="outline" className="w-full justify-start gap-2 border-slate-200 hover:bg-red-50 hover:border-red-100 transition-all group rounded-none" onClick={() => signOut()}>
                                <LogOut className="h-4 w-4 text-slate-400 group-hover:text-red-400" />
                                <span className="text-sm text-slate-400 group-hover:text-red-400 font-medium">Logout</span>
                            </Button>
                        ) : (
                            <Button variant="ghost" size="icon" className="w-full hover:bg-red-50 hover:text-red-600 transition-all" onClick={() => signOut()}>
                                <LogOut className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                </div>
            </aside>

            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between px-4 py-3 bg-background border-b sticky top-0 z-40">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                        <div className="text-primary">
                            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </div>
                    </Button>
                    <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-800">
                        <div className="bg-primary p-1 rounded-none text-white">
                            <Package className="h-4 w-4" />
                        </div>
                        <h1 className='text-primary'>Atelier</h1>
                    </Link>
                </div>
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
                    "md:hidden fixed inset-y-0 left-0 w-[240px] bg-background z-50 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col",
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="p-4 border-b flex items-center gap-2 font-bold text-xl text-slate-800">
                    <div className="bg-primary p-1.5 rounded-none text-white">
                        <Package className="h-5 w-5" />
                    </div>
                    <h1 className="text-primary">Atelier</h1>
                </div>
                <nav className="p-3 space-y-1 flex-1">
                    {navItems.map(item => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium transition-colors",
                                (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href))
                                    ? "bg-primary/10 text-primary rounded-none" : "text-slate-600 hover:bg-slate-50 rounded-none"
                            )}
                        >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="p-4 border-t bg-muted/30 flex items-center gap-2">
                    <Button variant="outline" className="flex-1 justify-start gap-2 group" onClick={() => signOut()}>
                        <LogOut className="h-4 w-4 text-slate-400 group-hover:text-red-400" />
                        <span className="text-sm text-slate-400 group-hover:text-red-400 font-medium">Logout</span>
                    </Button>
                    <SettingsDialog trigger={
                        <Button variant="ghost" size="icon" className="h-10 w-10 border bg-background">
                            <Settings className="h-5 w-5 text-slate-500" />
                        </Button>
                    } />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto overflow-x-hidden h-full">
                <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
                    {children}
                </div>
            </main>
            <AgenticChatPanel />
        </div>
    );
}
