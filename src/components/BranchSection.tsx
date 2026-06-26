import React, { useState, useEffect, useRef } from "react";
import contentData from "../data/contentData.json";
import { Branch } from "../types";
import { 
  MapPin, 
  Phone, 
  Clock, 
  Map, 
  Navigation, 
  ChevronRight, 
  ExternalLink,
  CalendarCheck,
  Building
} from "lucide-react";

export default function BranchSection() {
  const config = contentData.branchNetwork;
  const [selectedBranchId, setSelectedBranchId] = useState<number>(1);
  const [isOpenNow, setIsOpenNow] = useState<boolean>(false);
  
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const selectedBranch = config.branches.find(b => b.id === selectedBranchId) || config.branches[0];

  // Logic to determine if VietinBank is open right now based on local time
  useEffect(() => {
    const checkOpenStatus = () => {
      const now = new Date();
      const day = now.getDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
      
      // Working days are Mon (1) to Fri (5)
      if (day >= 1 && day <= 5) {
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const totalMinutes = hours * 60 + minutes;

        const morningStart = 7 * 60 + 30; // 07:30 AM
        const morningEnd = 11 * 60 + 30;   // 11:30 AM
        const afternoonStart = 13 * 60;    // 01:00 PM
        const afternoonEnd = 16 * 60 + 30; // 04:30 PM

        if ((totalMinutes >= morningStart && totalMinutes <= morningEnd) || 
            (totalMinutes >= afternoonStart && totalMinutes <= afternoonEnd)) {
          setIsOpenNow(true);
        } else {
          setIsOpenNow(false);
        }
      } else {
        setIsOpenNow(false);
      }
    };

    checkOpenStatus();
    const interval = setInterval(checkOpenStatus, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  // Smooth scroll to map on mobile when branch selection changes
  const handleSelectBranch = (id: number) => {
    setSelectedBranchId(id);
    setTimeout(() => {
      if (window.innerWidth < 1024 && mapContainerRef.current) {
        mapContainerRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }, 100);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 text-[#0054a5] rounded-xl">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#0054a5] tracking-wider uppercase">Mạng Lưới Giao Dịch</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
              Danh sách chi nhánh, phòng giao dịch & Bản đồ VietinBank
            </h2>
          </div>
        </div>

        {/* Live operational badge */}
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${isOpenNow ? "bg-emerald-500 animate-ping" : "bg-rose-400"}`}></span>
          <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
            isOpenNow ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}>
            {isOpenNow ? "Quầy Đang Mở Cửa" : "Quầy Đang Đóng Cửa"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Directory of Branches (7 items) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Business Hours Info block */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4.5 space-y-3 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Clock className="h-4 w-4 text-[#0054a5]" />
              Thời gian giao dịch toàn hệ thống
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="font-bold text-slate-700 block mb-1">Thứ 2 đến Thứ 6:</span>
                <span className="text-slate-500 block">Sáng: 07:30 AM - 11:30 AM</span>
                <span className="text-slate-500 block">Chiều: 01:00 PM - 04:30 PM</span>
              </div>
              <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-100/50">
                <span className="font-bold text-rose-700 block mb-1">Thứ 7 & Chủ nhật:</span>
                <span className="text-rose-600 font-medium">Nghỉ giao dịch</span>
                <span className="text-slate-400 block text-[10px] mt-1">Hệ thống ATM hoạt động 24/7</span>
              </div>
            </div>
          </div>

          {/* List of Branches */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex-1 flex flex-col">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200/60 font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Hệ thống các quầy tại Phú Thọ</span>
              <span className="text-[10px] bg-blue-50 text-[#0054a5] font-bold px-2 py-0.5 rounded-full font-mono">{config.branches.length} Địa điểm</span>
            </div>

            <div className="divide-y divide-slate-100 overflow-y-auto max-h-[420px] flex-1 no-scrollbar">
              {config.branches.map((branch: Branch) => {
                const isSelected = branch.id === selectedBranchId;
                return (
                  <button
                    key={branch.id}
                    onClick={() => handleSelectBranch(branch.id)}
                    className={`w-full text-left p-4 transition-all duration-200 flex items-start gap-3 border-l-4 cursor-pointer hover:bg-slate-50/70 ${
                      isSelected ? "bg-blue-50/40 border-l-[#0054a5] shadow-xs" : "border-l-transparent"
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-md flex-shrink-0 flex items-center justify-center font-bold text-xs font-mono border ${
                      isSelected ? "bg-[#0054a5] text-white border-[#0054a5]" : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}>
                      {branch.id}
                    </span>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className={`text-xs font-bold leading-snug transition-colors ${
                        isSelected ? "text-[#0054a5]" : "text-slate-800"
                      }`}>
                        {branch.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">{branch.address}</p>
                      
                      {branch.phone && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 mt-1.5 bg-slate-100 px-2 py-0.5 rounded-md">
                          <Phone className="h-2.5 w-2.5 text-[#00a4e4]" /> {branch.phone}
                        </span>
                      )}
                    </div>

                    <ChevronRight className={`h-4 w-4 text-slate-400 flex-shrink-0 transition-transform ${
                      isSelected ? "translate-x-0.5 text-[#0054a5]" : ""
                    }`} />
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right column: Interactive Google Map view */}
        <div ref={mapContainerRef} className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            {/* Selected Counter Info card */}
            <div className="bg-[#0054a5]/5 border border-[#0054a5]/10 rounded-xl p-4.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[#0054a5] font-extrabold text-xs uppercase tracking-wider">
                  <Building className="h-3.5 w-3.5" /> Quầy đang chọn:
                </div>
                <h3 className="font-extrabold text-slate-800 text-base leading-tight">
                  {selectedBranch.name}
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-rose-500 flex-shrink-0" /> {selectedBranch.address}
                </p>
              </div>

              {selectedBranch.phone && (
                <a
                  href={`tel:${selectedBranch.phone}`}
                  className="px-3.5 py-2 bg-white hover:bg-slate-50 text-[#0054a5] border border-slate-200 hover:border-blue-300 rounded-xl font-bold text-xs shadow-3xs flex items-center gap-1.5 transition-all whitespace-nowrap self-stretch sm:self-auto justify-center"
                >
                  <Phone className="h-3.5 w-3.5 text-[#00a4e4]" /> {selectedBranch.phone}
                </a>
              )}
            </div>

            {/* Embedded map iframe */}
            <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-100 aspect-video md:min-h-[380px] shadow-xs flex-1 flex items-center justify-center">
              <iframe
                src={selectedBranch.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`Bản đồ ${selectedBranch.name}`}
                className="absolute inset-0 w-full h-full"
              ></iframe>
            </div>

            {/* Directions assistance helper */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-400 border-t border-slate-100 pt-4.5">
              <span className="flex items-center gap-1">
                <Navigation className="h-3.5 w-3.5 text-[#00a4e4] animate-pulse" /> Bản đồ nhúng Google Map chính thức của VietinBank.
              </span>
              
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedBranch.name + " " + selectedBranch.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#0054a5] hover:bg-[#00a4e4] text-white rounded-lg flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                Chỉ đường trên Google Maps <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
