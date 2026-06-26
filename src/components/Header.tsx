import React, { useState, useEffect } from "react";
import contentData from "../data/contentData.json";
import { Clock, HelpCircle, PhoneCall, Building2 } from "lucide-react";

export default function Header() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      setTime(now.toLocaleTimeString("vi-VN", options));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo and Branch info */}
          <div className="flex items-center space-x-4">
            <img 
              src={contentData.logoUrl} 
              alt="VietinBank Logo" 
              className="h-10 object-contain"
              referrerPolicy="no-referrer"
            />
            <div className="hidden sm:block border-l border-slate-300 pl-4">
              <h1 className="text-lg font-bold text-[#0054a5] tracking-tight flex items-center gap-1.5">
                <span>{contentData.bankName}</span>
                <span className="text-xs font-semibold px-2 py-0.5 bg-[#00a4e4]/10 text-[#0054a5] rounded-full">
                  {contentData.branchSystemName}
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">Hệ Thống Trợ Lý Giao Dịch Tự Động</p>
            </div>
          </div>

          {/* Clock & Branch Status */}
          <div className="flex items-center space-x-6">
            {/* Live Clock */}
            <div className="flex items-center space-x-2 bg-slate-100/80 px-3.5 py-1.5 rounded-lg border border-slate-200/50">
              <Clock className="h-4.5 w-4.5 text-[#0054a5] animate-pulse" />
              <span className="font-mono text-sm font-semibold text-slate-700 tracking-wider">
                {time || "00:00:00"}
              </span>
            </div>

            {/* Quick Helpline */}
            <div className="hidden md:flex flex-col items-end text-xs">
              <span className="text-slate-400 font-medium">Hỗ trợ khẩn cấp tại quầy:</span>
              <a 
                href={`tel:${contentData.advisor.phone}`} 
                className="font-bold text-[#0054a5] hover:text-[#00a4e4] transition-colors flex items-center gap-1"
              >
                <PhoneCall className="h-3 w-3" /> {contentData.advisor.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
