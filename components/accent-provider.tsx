"use client"

import * as React from "react"

export const ACCENT_COLORS = [
    { label: 'Terracotta', color: '#D97757', accent: '#FFEDD4' },
    { label: 'Ocean', color: '#3B82F6', accent: '#A9CAFF' },
    { label: 'Forest', color: '#10B981', accent: '#AAF4DC' },
    { label: 'Amethyst', color: '#8B5CF6', accent: '#D8C7FE' },
    { label: 'Rose', color: '#F43F5E', accent: '#FFB8C4' },
]

export function AccentProvider({ children }: { children: React.ReactNode }) {
    React.useEffect(() => {
        const savedColor = localStorage.getItem("ryv-accent-color")
        if (savedColor) {
            const color = ACCENT_COLORS.find(c => c.label === savedColor);
            if (color) {
                const root = document.documentElement;
                root.style.setProperty('--primary', color.color);
                root.style.setProperty('--accent', color.accent);
                root.style.setProperty('--sidebar-primary', color.color);
                root.style.setProperty('--sidebar-accent', color.accent);
            }
        }
    }, [])

    return <>{children}</>
}
