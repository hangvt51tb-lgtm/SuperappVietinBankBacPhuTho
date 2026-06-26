import React, { useState, useEffect } from "react";
import contentData from "../data/contentData.json";
import { DepositInterestTerm } from "../types";
import { 
  Calculator, 
  HelpCircle, 
  Coins, 
  TrendingUp, 
  AlertTriangle, 
  ExternalLink,
  DollarSign,
  Flame,
  Info
} from "lucide-react";

export default function DepositCalcSection() {
  const config = contentData.depositInterest;

  // Form states
  const [principalStr, setPrincipalStr] = useState<string>("400.000.000");
  const [selectedTermMonths, setSelectedTermMonths] = useState<number>(12);
  const [interestRate, setInterestRate] = useState<number>(4.6); // Default for 12m is 4.6%

  // Error/validation states
  const [amountError, setAmountError] = useState<string>("");
  const [rateError, setRateError] = useState<string>("");

  // Result states
  const [calculatedInterest, setCalculatedInterest] = useState<number>(18400000); // 400M * 4.6% * 1
  const [totalMaturity, setTotalMaturity] = useState<number>(418400000);

  // Helper: parse string like "400.000.000" to number 400000000
  const parseCurrencyToNumber = (str: string): number => {
    return parseFloat(str.replace(/\./g, "").replace(/,/g, "")) || 0;
  };

  // Helper: format number to "400.000.000"
  const formatNumberToCurrency = (num: number): string => {
    if (isNaN(num)) return "0";
    return num.toLocaleString("vi-VN").replace(/,/g, "."); // Replace comma with dot to match Vietnamese currency standard
  };

  // Handle principal input change
  const handlePrincipalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow digits and dot/comma
    const rawVal = e.target.value.replace(/[^0-9]/g, "");
    
    if (rawVal === "") {
      setPrincipalStr("");
      setAmountError(config.errorMessages.invalidAmount);
      return;
    }

    const numericValue = parseInt(rawVal, 10);
    setPrincipalStr(formatNumberToCurrency(numericValue));
    
    // Validate amount
    if (numericValue < config.minDepositAmount) {
      setAmountError(config.errorMessages.amountTooLow);
    } else {
      setAmountError("");
    }
  };

  // Handle term select change
  const handleTermChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const months = parseInt(e.target.value, 10);
    setSelectedTermMonths(months);

    // Auto update interest rate based on term
    const matchedTerm = config.terms.find(t => t.months === months);
    if (matchedTerm) {
      setInterestRate(matchedTerm.rate);
      setRateError("");
    }
  };

  // Handle manual rate change
  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (isNaN(val) || val < 0) {
      setInterestRate(0);
      setRateError(config.errorMessages.invalidRate);
    } else if (val > config.maxRateLimit) {
      setInterestRate(val);
      setRateError(`Lãi suất không vượt quá mức trần quy định (${config.maxRateLimit}%/năm).`);
    } else {
      setInterestRate(val);
      setRateError("");
    }
  };

  // Calculate results on changes
  useEffect(() => {
    const principal = parseCurrencyToNumber(principalStr);
    
    // Quick guard validations
    if (principal < config.minDepositAmount) {
      setCalculatedInterest(0);
      setTotalMaturity(principal);
      return;
    }

    if (interestRate <= 0 || isNaN(interestRate) || rateError !== "") {
      setCalculatedInterest(0);
      setTotalMaturity(principal);
      return;
    }

    // Formula: Lãi = Tiền Gửi * Lãi Suất (% / năm) * Số Tháng Gửi / 12
    const interest = Math.round(principal * (interestRate / 100) * (selectedTermMonths / 12));
    const total = principal + interest;

    setCalculatedInterest(interest);
    setTotalMaturity(total);
  }, [principalStr, selectedTermMonths, interestRate, rateError]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 text-[#0054a5] rounded-xl">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#0054a5] tracking-wider uppercase">Công Cụ Tiết Kiệm</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
              Công cụ tính lãi suất tiền gửi tiết kiệm thông thường trả lãi sau
            </h2>
          </div>
        </div>

        {/* Dynamic prompt */}
        <div className="flex items-center gap-1.5 text-xs text-[#0054a5] font-medium bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
          <Info className="h-4 w-4" /> Lãi suất ưu đãi cập nhật mới nhất
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left side: Calculator Input Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div className="space-y-5">
            <h3 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-1.5">
              <Calculator className="h-4.5 w-4.5 text-[#0054a5]" />
              Nhập thông tin tiền gửi của anh/chị
            </h3>

            {/* Principal Input */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                Tổng tiền gửi (VND) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={principalStr}
                  onChange={handlePrincipalChange}
                  className={`w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-lg font-bold px-4 py-3.5 pr-14 rounded-xl border transition-all outline-hidden ${
                    amountError ? "border-rose-300 focus:border-rose-500 focus:ring-1 focus:ring-rose-500" : "border-slate-200 focus:border-[#0054a5] focus:ring-1 focus:ring-[#0054a5]"
                  }`}
                  placeholder="Nhập số tiền..."
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">VND</span>
              </div>
              
              {/* Warnings & Suggestions */}
              {amountError ? (
                <div className="text-rose-600 text-xs font-semibold flex items-center gap-1 mt-1">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {amountError}
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {["50.000.000", "100.000.000", "500.000.000", "1.000.000.000"].map((sugg) => (
                    <button
                      key={sugg}
                      onClick={() => {
                        setPrincipalStr(sugg);
                        setAmountError("");
                      }}
                      className="text-[11px] font-semibold text-slate-500 hover:text-[#0054a5] bg-slate-100 hover:bg-blue-50 px-2.5 py-1 rounded-md border border-slate-200/50 transition-all cursor-pointer"
                    >
                      {sugg} đ
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Term Months Selector */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Kỳ hạn gửi <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedTermMonths}
                  onChange={handleTermChange}
                  className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-sm font-semibold px-4 py-3.5 rounded-xl border border-slate-200 focus:border-[#0054a5] focus:ring-1 focus:ring-[#0054a5] transition-all outline-hidden cursor-pointer"
                >
                  {config.terms.map((term: DepositInterestTerm) => (
                    <option key={term.months} value={term.months}>
                      {term.label} (VietinBank: {term.rate}%/năm)
                    </option>
                  ))}
                </select>
              </div>

              {/* Interest Rate */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Lãi suất áp dụng (% / năm) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.05"
                    value={interestRate}
                    onChange={handleRateChange}
                    className={`w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-sm font-semibold px-4 py-3.5 pr-14 rounded-xl border transition-all outline-hidden ${
                      rateError ? "border-rose-300 focus:border-rose-500 focus:ring-1 focus:ring-rose-500" : "border-slate-200 focus:border-[#0054a5] focus:ring-1 focus:ring-[#0054a5]"
                    }`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">%/năm</span>
                </div>
                {rateError && (
                  <div className="text-rose-600 text-xs font-semibold flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {rateError}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick guide and safety disclaimer */}
          <div className="mt-8 p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-500 leading-relaxed">
            <span className="font-bold text-slate-700 block mb-1">💡 Hướng dẫn tính lãi:</span>
            Công thức chuẩn: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">Tiền Lãi = Số Tiền Gửi × Lãi Suất (%/Năm) × Số Tháng Gửi / 12</code>. Hệ thống tự động làm tròn đến đơn vị Đồng theo chuẩn quy định hiện hành tại các quầy giao dịch VietinBank.
          </div>
        </div>

        {/* Right side: Calculator Outputs */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Output Card */}
          <div className="bg-gradient-to-br from-[#0054a5] to-[#003b75] rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden flex-1 flex flex-col justify-between">
            {/* Background design accents */}
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-48 h-48 rounded-full bg-white/5 pointer-events-none"></div>
            <div className="absolute left-0 bottom-0 -translate-x-12 translate-y-12 w-32 h-32 rounded-full bg-sky-400/10 pointer-events-none"></div>

            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase bg-[#00a4e4] px-2.5 py-1 rounded-full text-white inline-block mb-6 shadow-sm">
                Kết Quả Dự Tính Lãi Suất
              </span>

              {/* Interest output */}
              <div className="space-y-1 mb-6">
                <span className="text-xs text-slate-300 font-medium uppercase tracking-wide">Số tiền lãi dự kiến nhận</span>
                <div className="flex items-baseline gap-2">
                  <h4 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {formatNumberToCurrency(calculatedInterest)}
                  </h4>
                  <span className="text-sm font-bold text-sky-300">VND</span>
                </div>
              </div>

              {/* Total Maturity output */}
              <div className="space-y-1 border-t border-white/10 pt-4">
                <span className="text-xs text-slate-300 font-medium uppercase tracking-wide">Tổng số tiền nhận được khi tất toán</span>
                <div className="flex items-baseline gap-2">
                  <h4 className="text-lg sm:text-xl font-bold text-sky-200">
                    {formatNumberToCurrency(totalMaturity)}
                  </h4>
                  <span className="text-xs font-semibold text-sky-300">VND</span>
                </div>
              </div>
            </div>

            {/* Quick summary metrics */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-xs font-medium text-slate-300 font-mono">
              <div>
                <span>Lãi suất gốc:</span>
                <span className="block font-bold text-white text-sm">{interestRate}% / năm</span>
              </div>
              <div>
                <span>Kỳ hạn thực tế:</span>
                <span className="block font-bold text-white text-sm">{selectedTermMonths} Tháng</span>
              </div>
            </div>
          </div>

          {/* Video Tutorial (Tiktok) Badge Redirect */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4.5 flex items-center justify-between gap-4 shadow-2xs hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-slate-900 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-sm">
                <span className="animate-pulse">🎵</span>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-xs sm:text-sm">Video hướng dẫn gửi tiết kiệm</h4>
                <p className="text-slate-500 text-[11px] font-medium">Bấm xem cẩm nang chi tiết trên TikTok</p>
              </div>
            </div>
            <a
              href={config.guideVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-slate-900 hover:bg-[#fe2c55] text-white rounded-xl transition-all shadow-xs flex items-center justify-center cursor-pointer flex-shrink-0"
              title="Xem video trên TikTok"
            >
              <ExternalLink className="h-4.5 w-4.5" />
            </a>
          </div>

        </div>

      </div>
    </div>
  );
}
