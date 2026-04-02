"use client";

import { useSession } from "next-auth/react";
import {
  FileText,
  Bookmark,
  MoreHorizontal,
  Search,
  Sparkles,
  Zap,
  Mail,
  MoreVertical,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const ACTIVITY_LIST = [
  {
    name: "Marketing campaign",
    lastEdited: "Dec 3 10:00 AM",
    category: "Work",
    created: "Aug 24, 2024 10:00 AM",
    color: "bg-[#F3E8FF] text-[#7C3AED]",
    dot: "bg-[#7C3AED]",
    bookmarked: true,
  },
  {
    name: "3D design ideas",
    lastEdited: "Dec 3 10:00 AM",
    category: "Campaign",
    created: "Aug 22, 2024 09:00 AM",
    color: "bg-[#FEF3C7] text-[#D97706]",
    dot: "bg-[#D97706]",
    bookmarked: false,
  },
  {
    name: "User experience research",
    lastEdited: "Dec 3 10:00 AM",
    category: "Research",
    created: "Aug 06, 2024 10:00 AM",
    color: "bg-[#E0F2FE] text-[#0284C7]",
    dot: "bg-[#0284C7]",
    bookmarked: false,
  },
  {
    name: "Animation prototyping",
    lastEdited: "Dec 3 10:00 AM",
    category: "Work",
    created: "Aug 24, 2024 10:00 AM",
    color: "bg-[#F3E8FF] text-[#7C3AED]",
    dot: "bg-[#7C3AED]",
    bookmarked: false,
  },
  {
    name: "User experience research",
    lastEdited: "Dec 3 10:00 AM",
    category: "Study",
    created: "Aug 24, 2024 10:00 AM",
    color: "bg-[#FCE7F3] text-[#DB2777]",
    dot: "bg-[#DB2777]",
    bookmarked: false,
  },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const firstName = session?.user?.name?.split(" ")[0] || "User";

  return (
    <div className="max-w-[1200px] mx-auto space-y-12">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-[32px] font-bold tracking-tight text-[#111827]">
          Welcome back, {firstName}!
        </h1>
        <p className="text-[24px] text-[#9CA3AF] font-medium leading-relaxed">
          Let&apos;s create something amazing.
        </p>
      </div>

      {/* Featured Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: "Blog Post Generator",
            description: "Turn ideas into polished, ready-to-publish articles instantly.",
            icon: Sparkles,
            bgColor: "bg-blue-50/50",
            iconColor: "text-blue-500",
            blobColor: "bg-blue-200/20",
          },
          {
            title: "Social Media Caption Creator",
            description: "Generate creative captions for any platform in seconds.",
            icon: Zap,
            bgColor: "bg-yellow-50/50",
            iconColor: "text-yellow-500",
            blobColor: "bg-yellow-200/20",
          },
          {
            title: "Email Campaign Writer",
            description: "Create professional emails that connect with your audience.",
            icon: Mail,
            bgColor: "bg-pink-50/50",
            iconColor: "text-pink-500",
            blobColor: "bg-pink-200/20",
          },
        ].map((item, i) => (
          <div
            key={i}
            className="group bg-white border border-slate-100 rounded-[20px] p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all cursor-pointer"
          >
            <div
              className={`w-full aspect-[4/3] rounded-2xl mb-6 ${item.bgColor} relative overflow-hidden flex items-center justify-center`}
            >
              <div
                className={`absolute w-32 h-32 rounded-full ${item.blobColor} blur-2xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`}
              />
              <item.icon
                className={`w-16 h-16 ${item.iconColor} relative z-10 opacity-80 group-hover:scale-110 transition-transform duration-500`}
              />
            </div>
            <h3 className="text-[17px] font-bold text-[#111827] mb-2">{item.title}</h3>
            <p className="text-sm text-[#6B7280] leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity Section */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-12 text-[13px] font-semibold text-[#9CA3AF] uppercase tracking-wider px-4">
            <div className="w-[400px]">Name</div>
            <div className="w-[150px]">Category</div>
            <div className="w-[200px]">Created</div>
          </div>
        </div>

        <div className="space-y-1">
          {ACTIVITY_LIST.map((item, i) => (
            <div
              key={i}
              className="group flex items-center justify-between p-4 rounded-2xl hover:bg-[#F8F9FB] transition-all cursor-pointer border-b border-transparent hover:border-slate-50"
            >
              <div className="flex items-center gap-12">
                <div className="w-[400px] flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                    <Activity className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[15px] font-bold text-[#111827]">{item.name}</span>
                    <span className="text-[12px] text-[#9CA3AF]">
                      Last edited {item.lastEdited}
                    </span>
                  </div>
                </div>

                <div className="w-[150px]">
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold ${item.color}`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                    {item.category}
                  </div>
                </div>

                <div className="w-[200px] text-[14px] text-[#6B7280] font-medium">
                  {item.created}
                </div>
              </div>

              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full text-slate-400">
                  <Bookmark
                    className={`h-4 w-4 ${item.bookmarked ? "fill-[#0284C7] text-[#0284C7]" : ""}`}
                  />
                </Button>
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full text-slate-400">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
