import React, { useState } from "react";
import Header from "./components/Header";
import FAQSection from "./components/FAQSection";
import DepositCalcSection from "./components/DepositCalcSection";
import RepaymentCalcSection from "./components/RepaymentCalcSection";
import BranchSection from "./components/BranchSection";
import { 
  HelpCircle, 
  Coins, 
  Calculator, 
  MapPin, 
  ChevronRight,
  Info,
  CalendarDays
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"faq" | "deposit" | "repayment" | "branches">("faq");

  // Quick navigation handler passed to components
  const handleBackToMainMenu = () => {
    setActiveTab("faq");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-[#00a4e4]/30 selection:text-[#0054a5]">
      {/* Upper Brand Header */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        
        {/* Navigation Tabs - Specially designed for kiosk tactile tapping */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-2 sm:p-3 shadow-xs">
          <nav className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {/* Tab 1: FAQ Guides */}
            <button
              onClick={() => setActiveTab("faq")}
              className={`flex flex-col sm:flex-row items-center sm:justify-center gap-2 px-4 py-3.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-300 cursor-pointer ${
                activeTab === "faq"
                  ? "bg-[#0054a5] text-white shadow-md shadow-blue-500/10"
                  : "text-slate-600 hover:text-[#0054a5] hover:bg-slate-50 border border-transparent hover:border-slate-200/50"
              }`}
            >
              <HelpCircle className="h-4.5 w-4.5" />
              <span>1. Giải đáp thắc mắc</span>
            </button>

            {/* Tab 2: Deposit Interest */}
            <button
              onClick={() => setActiveTab("deposit")}
              className={`flex flex-col sm:flex-row items-center sm:justify-center gap-2 px-4 py-3.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-300 cursor-pointer ${
                activeTab === "deposit"
                  ? "bg-[#0054a5] text-white shadow-md shadow-blue-500/10"
                  : "text-slate-600 hover:text-[#0054a5] hover:bg-slate-50 border border-transparent hover:border-slate-200/50"
              }`}
            >
              <Coins className="h-4.5 w-4.5" />
              <span>2. Tính lãi tiền gửi</span>
            </button>

            {/* Tab 3: Loan Monthly Payment */}
            <button
              onClick={() => setActiveTab("repayment")}
              className={`flex flex-col sm:flex-row items-center sm:justify-center gap-2 px-4 py-3.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-300 cursor-pointer ${
                activeTab === "repayment"
                  ? "bg-[#0054a5] text-white shadow-md shadow-blue-500/10"
                  : "text-slate-600 hover:text-[#0054a5] hover:bg-slate-50 border border-transparent hover:border-slate-200/50"
              }`}
            >
              <Calculator className="h-4.5 w-4.5" />
              <span>3. Lịch trả nợ tháng</span>
            </button>

            {/* Tab 4: Branch Directory */}
            <button
              onClick={() => setActiveTab("branches")}
              className={`flex flex-col sm:flex-row items-center sm:justify-center gap-2 px-4 py-3.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-300 cursor-pointer ${
                activeTab === "branches"
                  ? "bg-[#0054a5] text-white shadow-md shadow-blue-500/10"
                  : "text-slate-600 hover:text-[#0054a5] hover:bg-slate-50 border border-transparent hover:border-slate-200/50"
              }`}
            >
              <MapPin className="h-4.5 w-4.5" />
              <span>4. Bản đồ chi nhánh</span>
            </button>
          </nav>
        </div>

        {/* Dynamic Tab Panel Content view */}
        <div className="flex-1">
          {activeTab === "faq" && (
            <FAQSection onBackToMainMenu={handleBackToMainMenu} />
          )}
          {activeTab === "deposit" && (
            <DepositCalcSection />
          )}
          {activeTab === "repayment" && (
            <RepaymentCalcSection />
          )}
          {activeTab === "branches" && (
            <BranchSection />
          )}
        </div>

      </main>

      {/* Universal Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 mt-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <p className="font-bold text-slate-300">© 2026 Ngân hàng Thương mại Cổ phần Công thương Việt Nam (VietinBank)</p>
            <p className="text-slate-500 mt-0.5">Bản quyền phần mềm thuộc về hệ thống quầy tự động thông minh VietinBank Chi nhánh Bắc Phú Thọ.</p>
          </div>

          <div className="flex items-center gap-4 text-slate-500">
            <span className="hover:text-slate-300 cursor-pointer">Chính sách bảo mật</span>
            <span>•</span>
            <span className="hover:text-slate-300 cursor-pointer">Điều khoản sử dụng</span>
            <span>•</span>
            <a href="tel:1900558868" className="text-[#00a4e4] hover:underline font-bold">Hotline: 1900 558 868</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
