"use client";

import { useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Building, FileText, Folder, Loader2, LogOut, Package, PanelLeftClose, PanelLeftOpen, Settings, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Layout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [isExpanded, setIsExpanded] = useState(true);

    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    if (status === "loading") {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-slate-50">
                <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        );
    }

    if (!session) return null;

    const renderNavItem = (item: { href: string; icon: any; label: string }, isLink: boolean = true) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        const content = (
            <div className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-slate-100',
                isActive && 'bg-white text-primary shadow-sm border border-slate-100',
                !isExpanded && 'justify-center px-2'
            )}>
                <Icon className={cn("h-5 w-5 shrink-0 transition-colors", isActive ? "text-primary" : "text-slate-500")} />
                {isExpanded && <span className="truncate text-sm font-medium">{item.label}</span>}
            </div>
        );

        if (!isExpanded) {
            return (
                <TooltipProvider key={item.label} delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild>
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
        <div className="flex h-screen bg-gray-50">
            <aside
                className={cn(
                    "border-r bg-white/50 backdrop-blur-xl md:flex flex-col h-screen sticky top-0 transition-all duration-300 ease-in-out border-slate-200 shadow-sm z-30",
                    isExpanded ? "w-[220px]" : "w-[52px]"
                )}
            >
                <div className="flex h-10 items-center border-b border-slate-100 px-2 justify-between shrink-0">
                    {isExpanded ? (
                        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-800 transition-opacity duration-300">
                            <div className="bg-primary/10 p-1 rounded-lg">
                                <Package className="h-5 w-5 text-primary" />
                            </div>
                            <span className='ellipsis truncate'>Vibe Studio</span>
                        </Link>
                    ) : (
                        <Link href="/" className="mx-auto">
                            <div className="bg-primary/10 p-1 rounded-lg hover:bg-primary/20 transition-colors">
                                <Package className="h-5 w-5 text-primary" />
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
                    {[
                        { label: 'Leads', icon: User, href: '/leads' },
                        { label: 'Projects', icon: Folder, href: '/projects' },
                        { label: 'Vendors', icon: Building, href: '/vendors' },
                        { label: 'Catalog', icon: Package, href: '/catalog' },
                        { label: 'Template', icon: FileText, href: '/templates' },
                    ].map(item => renderNavItem(item))}
                </nav>
                <div className="mt-auto px-3 py-1 border-t border-slate-100 bg-slate-50/50">
                    {!isExpanded ? (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsExpanded(true)}
                            className="w-full h-10 text-slate-500 hover:text-primary hover:bg-primary/5"
                        >
                            <PanelLeftOpen className="h-5 w-5" />
                        </Button>
                    ) : (
                        <>
                            {renderNavItem({ href: '/logout', icon: LogOut, label: 'Logout' })}
                            {renderNavItem({ href: '/settings', icon: Settings, label: 'Settings' })}
                        </>
                    )}

                    {!isExpanded && (
                        <>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => signOut()}
                                className="w-full h-10 text-slate-500 hover:text-primary hover:bg-primary/5"
                            >
                                <LogOut className="h-5 w-5" />
                            </Button>
                            <div className="mt-2">
                                {renderNavItem({ href: '/settings', icon: Settings, label: 'Settings' })}
                            </div>
                        </>
                    )}
                </div>
            </aside>

            <main className="flex-1 overflow-y-auto p-4">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
