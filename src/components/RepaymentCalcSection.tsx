import React, { useState, useEffect } from "react";
import contentData from "../data/contentData.json";
import { RepaymentPeriod, RepaymentSummary } from "../types";
import { 
  Calculator, 
  Table, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  Coins, 
  Info, 
  HelpCircle, 
  ArrowRight,
  TrendingDown,
  DollarSign,
  AlertCircle
} from "lucide-react";

export default function RepaymentCalcSection() {
  const config = contentData.loanCalculator;

  // Form Inputs
  const [propertyValueStr, setPropertyValueStr] = useState<string>("33.333.333.333");
  const [loanAmountStr, setLoanAmountStr] = useState<string>("6.666.666.667");
  const [termMonths, setTermMonths] = useState<number>(240); // 240 months
  const [annualRate, setAnnualRate] = useState<number>(8); // 8% per year
  const [disbursementDate, setDisbursementDate] = useState<string>("2026-01-10"); // Default 10/01/2026
  const [dueDay, setDueDay] = useState<number>(25); // Default day 25
  const [selectedCycle, setSelectedCycle] = useState<string>("monthly"); // monthly, quarterly, semiannually, annually
  const [roundingId, setRoundingId] = useState<string>("vnd"); // vnd, 1k-vnd

  // UI state
  const [showSchedule, setShowSchedule] = useState<boolean>(false);
  const [schedule, setSchedule] = useState<RepaymentPeriod[]>([]);
  const [summary, setSummary] = useState<RepaymentSummary | null>(null);

  // Validation States
  const [formError, setFormError] = useState<string>("");

  // Parsing helpers
  const parseCurrency = (str: string): number => {
    return parseFloat(str.replace(/\./g, "").replace(/,/g, "")) || 0;
  };

  const formatCurrency = (num: number): string => {
    return Math.round(num).toLocaleString("vi-VN").replace(/,/g, ".");
  };

  const formatInputCurrency = (rawVal: string): string => {
    const digitsOnly = rawVal.replace(/[^0-9]/g, "");
    if (digitsOnly === "") return "";
    return parseInt(digitsOnly, 10).toLocaleString("vi-VN").replace(/,/g, ".");
  };

  const formatDateString = (date: Date): string => {
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  };

  // Run schedule generation
  const handleCalculate = () => {
    const propertyValue = parseCurrency(propertyValueStr);
    const loanAmount = parseCurrency(loanAmountStr);

    if (loanAmount <= 0) {
      setFormError("Vui lòng nhập số tiền vay hợp lệ.");
      setShowSchedule(false);
      return;
    }

    if (propertyValue > 0 && loanAmount > propertyValue) {
      setFormError("Cảnh báo: Số tiền vay vượt quá giá trị bất động sản đảm bảo.");
    } else {
      setFormError("");
    }

    // Determine values
    const cycleInfo = config.cycles.find(c => c.id === selectedCycle) || config.cycles[0];
    const roundingInfo = config.roundings.find(r => r.id === roundingId) || config.roundings[0];
    const roundingUnit = roundingInfo.value;

    // Convert interest rate per year to rate per cycle period
    // Formula from business rules:
    // Hằng tháng: Lãi suất năm / 12
    // Hằng quý: Lãi suất năm / 4
    // 6 tháng: Lãi suất năm / 2
    // Hằng năm: Lãi suất năm
    let ratePerCycle = annualRate / 100;
    let totalPeriods = termMonths; // Term is entered in total months

    if (selectedCycle === "monthly") {
      ratePerCycle = annualRate / 100 / 12;
      totalPeriods = termMonths;
    } else if (selectedCycle === "quarterly") {
      ratePerCycle = annualRate / 100 / 4;
      totalPeriods = Math.ceil(termMonths / 3);
    } else if (selectedCycle === "semiannually") {
      ratePerCycle = annualRate / 100 / 2;
      totalPeriods = Math.ceil(termMonths / 6);
    } else if (selectedCycle === "annually") {
      ratePerCycle = annualRate / 100 / 1;
      totalPeriods = Math.ceil(termMonths / 12);
    }

    if (totalPeriods <= 0) {
      setFormError("Thời gian vay không hợp lệ.");
      return;
    }

    // Base constant principal payment per period (before rounding)
    const basePrincipalPay = loanAmount / totalPeriods;

    let currentRemaining = loanAmount;
    const computedPeriods: RepaymentPeriod[] = [];
    
    // Sums
    let totalPrincipalPaid = 0;
    let totalInterestPaid = 0;

    // Date generation variables
    const baseDate = new Date(disbursementDate);
    const incrementMonths = selectedCycle === "monthly" ? 1 : 
                            selectedCycle === "quarterly" ? 3 : 
                            selectedCycle === "semiannually" ? 6 : 12;

    for (let p = 1; p <= totalPeriods; p++) {
      const beginningBalance = currentRemaining;
      
      // Compute standard principal payment
      let principalPay = basePrincipalPay;
      
      // Calculate due date for period `p`
      const nextDate = new Date(baseDate);
      nextDate.setMonth(baseDate.getMonth() + (p * incrementMonths));
      
      // Adjust to the chosen payment due day
      nextDate.setDate(dueDay);
      // Handle month overflow (e.g. day 31 in Feb)
      if (nextDate.getDate() !== dueDay) {
        nextDate.setDate(0); // Set to the last day of previous month (the target month)
      }

      // Compute standard interest payment
      const interestPayRaw = beginningBalance * ratePerCycle;
      let interestPay = interestPayRaw;

      // Apply rounding
      if (roundingUnit === 1000) {
        principalPay = Math.round(principalPay / 1000) * 1000;
        interestPay = Math.round(interestPay / 1000) * 1000;
      } else {
        principalPay = Math.round(principalPay);
        interestPay = Math.round(interestPay);
      }

      // Safeguard for final period or overpaying
      if (p === totalPeriods) {
        // Adjust final period discrepancy: "Sai lệch do làm tròn được điều chỉnh vào kỳ trả nợ cuối cùng."
        principalPay = loanAmount - totalPrincipalPaid;
      } else {
        if (totalPrincipalPaid + principalPay > loanAmount) {
          principalPay = loanAmount - totalPrincipalPaid;
        }
      }

      const totalPay = principalPay + interestPay;
      const endingBalance = beginningBalance - principalPay;

      computedPeriods.push({
        period: p,
        dueDate: formatDateString(nextDate),
        beginningBalance,
        principalPay,
        interestPay,
        totalPay,
        endingBalance: Math.max(0, endingBalance)
      });

      totalPrincipalPaid += principalPay;
      totalInterestPaid += interestPay;
      currentRemaining = endingBalance;

      if (endingBalance <= 0) break;
    }

    setSchedule(computedPeriods);
    
    // Set Summary Info
    if (computedPeriods.length > 0) {
      setSummary({
        totalPrincipal: totalPrincipalPaid,
        totalInterest: totalInterestPaid,
        totalPayment: totalPrincipalPaid + totalInterestPaid,
        initialMonthlyPayment: computedPeriods[0].totalPay,
        finalMonthlyPayment: computedPeriods[computedPeriods.length - 1].totalPay
      });
    }
    
    setShowSchedule(true);
  };

  // Run calculation initially or on key param change
  useEffect(() => {
    // Standard auto-calc on mount or inputs
    handleCalculate();
  }, [selectedCycle, roundingId, termMonths, annualRate, dueDay, disbursementDate]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 text-[#0054a5] rounded-xl">
            <Calculator className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#0054a5] tracking-wider uppercase">Lịch Trả Nợ Vay</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
              Bảng Tính Lịch Trả Nợ (Dư Nợ Giảm Dần)
            </h2>
          </div>
        </div>
        
        <div className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100 flex items-center gap-1">
          <span>●</span> Trả nợ gốc đều, giảm dần hàng tháng
        </div>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Step 1: User Inputs Form - Redesigned cleanly without Sliders */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm">Bước 1: Nhập thông tin vay</h3>
            <p className="text-xs text-slate-400 mt-0.5">Vui lòng điền các tham số tài chính bên dưới</p>
          </div>

          {formError && (
            <div className="bg-rose-50 text-rose-700 p-3 rounded-lg text-xs font-semibold flex items-start gap-1.5 border border-rose-100">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Property Value Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Giá trị tài sản đảm bảo (VND)</label>
            <div className="relative">
              <input
                type="text"
                value={propertyValueStr}
                onChange={(e) => setPropertyValueStr(formatInputCurrency(e.target.value))}
                className="w-full bg-slate-50 focus:bg-white text-sm font-semibold px-3 py-2.5 pr-12 rounded-lg border border-slate-200 focus:border-[#0054a5] focus:ring-1 focus:ring-[#0054a5] outline-hidden transition-all"
                placeholder="Nhập giá trị tài sản..."
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs font-mono">VND</span>
            </div>
          </div>

          {/* Loan Amount Input (Redesigned from sliders to clean input box per instruction) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Số tiền muốn vay (VND) <span className="text-rose-500">*</span></label>
            <div className="relative">
              <input
                type="text"
                value={loanAmountStr}
                onChange={(e) => setLoanAmountStr(formatInputCurrency(e.target.value))}
                className="w-full bg-slate-50 focus:bg-white text-sm font-bold px-3 py-2.5 pr-12 rounded-lg border border-slate-200 focus:border-[#0054a5] focus:ring-1 focus:ring-[#0054a5] outline-hidden transition-all"
                placeholder="Nhập số tiền vay..."
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-extrabold text-slate-400 text-xs font-mono">VND</span>
            </div>
            {/* Quick quick buttons for ratios */}
            <div className="flex gap-1.5 pt-1">
              {[0.5, 0.7, 0.8].map((ratio) => {
                const propVal = parseCurrency(propertyValueStr);
                const calcAmt = propVal * ratio;
                return (
                  <button
                    key={ratio}
                    onClick={() => setLoanAmountStr(formatCurrency(calcAmt))}
                    className="text-[10px] font-semibold text-slate-500 hover:text-[#0054a5] bg-slate-100 hover:bg-blue-50 px-2 py-0.5 rounded border border-slate-200/50 transition-colors cursor-pointer"
                  >
                    {ratio * 100}% LTV ({Math.round(ratio * 100)}%)
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loan Term and Rate */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase">Thời gian vay</label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="480"
                  value={termMonths}
                  onChange={(e) => setTermMonths(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-slate-50 focus:bg-white text-sm font-semibold px-3 py-2.5 pr-12 rounded-lg border border-slate-200 focus:border-[#0054a5] focus:ring-1 focus:ring-[#0054a5] outline-hidden"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">Tháng</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase">Lãi suất (%/năm)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="30"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 focus:bg-white text-sm font-semibold px-3 py-2.5 pr-10 rounded-lg border border-slate-200 focus:border-[#0054a5] focus:ring-1 focus:ring-[#0054a5] outline-hidden"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">%/Năm</span>
              </div>
            </div>
          </div>

          {/* Dates & Payment Settings */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                <Calendar className="h-3 w-3 text-slate-400" /> Ngày giải ngân
              </label>
              <input
                type="date"
                value={disbursementDate}
                onChange={(e) => setDisbursementDate(e.target.value)}
                className="w-full bg-slate-50 focus:bg-white text-xs font-semibold px-2 py-2.5 rounded-lg border border-slate-200 focus:border-[#0054a5] outline-hidden cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase">Ngày trả nợ định kỳ</label>
              <select
                value={dueDay}
                onChange={(e) => setDueDay(parseInt(e.target.value, 10))}
                className="w-full bg-slate-50 focus:bg-white text-xs font-semibold px-2 py-2.5 rounded-lg border border-slate-200 focus:border-[#0054a5] outline-hidden cursor-pointer"
              >
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                  <option key={day} value={day}>
                    Ngày {day} hằng tháng
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Frequency & Rounding options */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase">Chu kỳ trả nợ</label>
              <select
                value={selectedCycle}
                onChange={(e) => setSelectedCycle(e.target.value)}
                className="w-full bg-slate-50 focus:bg-white text-xs font-semibold px-2 py-2 rounded-lg border border-slate-200 focus:border-[#0054a5] outline-hidden cursor-pointer"
              >
                {config.cycles.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase">Quy tắc làm tròn</label>
              <select
                value={roundingId}
                onChange={(e) => setRoundingId(e.target.value)}
                className="w-full bg-slate-50 focus:bg-white text-xs font-semibold px-2 py-2 rounded-lg border border-slate-200 focus:border-[#0054a5] outline-hidden cursor-pointer"
              >
                {config.roundings.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Trigger calculations button */}
          <button
            onClick={handleCalculate}
            className="w-full py-3 bg-[#0054a5] hover:bg-[#00a4e4] text-white font-bold rounded-xl shadow-md shadow-blue-500/10 hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            Tạo Lịch Trả Nợ Chi Tiết
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Step 2: Live calculation results and details */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {summary && (
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md grid grid-cols-2 md:grid-cols-4 gap-6 relative overflow-hidden">
              {/* Design overlay */}
              <div className="absolute right-0 bottom-0 translate-y-1/2 translate-x-12 w-32 h-32 bg-[#00a4e4]/10 rounded-full blur-xl pointer-events-none"></div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Tổng nợ gốc</span>
                <p className="text-lg font-bold text-white mt-1">{formatCurrency(summary.totalPrincipal)} đ</p>
              </div>
              
              <div>
                <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider">Tổng tiền lãi phải trả</span>
                <p className="text-lg font-bold text-sky-300 mt-1">+{formatCurrency(summary.totalInterest)} đ</p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Tổng gốc + lãi trả</span>
                <p className="text-lg font-extrabold text-white mt-1 border-b border-slate-700 pb-1">{formatCurrency(summary.totalPayment)} đ</p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-[#00a4e4] tracking-wider">Kỳ trả đầu / cuối</span>
                <p className="text-xs font-bold text-slate-200 mt-1 leading-tight">
                  Đầu: <span className="text-[#00a4e4] font-mono">{formatCurrency(summary.initialMonthlyPayment)} đ</span>
                  <br />
                  Cuối: <span className="text-[#00a4e4] font-mono">{formatCurrency(summary.finalMonthlyPayment)} đ</span>
                </p>
              </div>
            </div>
          )}

          {/* Stepper View table detail toggler */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex-1 flex flex-col">
            <div className="bg-slate-50/80 px-6 py-4.5 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
              <div className="flex items-center space-x-2">
                <Table className="h-5 w-5 text-[#0054a5]" />
                <h3 className="font-extrabold text-slate-800 text-sm">
                  Bảng tính lịch trả nợ chi tiết ({schedule.length} Kỳ)
                </h3>
              </div>
              
              <button
                onClick={() => setShowSchedule(!showSchedule)}
                className="text-xs font-bold text-[#0054a5] hover:text-[#00a4e4] transition-colors flex items-center gap-1 cursor-pointer"
              >
                {showSchedule ? "Ẩn danh sách bảng tính" : "Xem chi tiết bảng tính"}
                {showSchedule ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>

            {showSchedule ? (
              <div className="overflow-x-auto flex-1 max-h-[500px] overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider sticky top-0 z-10 shadow-xs border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-center">Stt</th>
                      <th className="px-4 py-3">Kỳ trả nợ</th>
                      <th className="px-4 py-3 text-right">Dư nợ đầu kỳ</th>
                      <th className="px-4 py-3 text-right">Gốc</th>
                      <th className="px-4 py-3 text-right">Lãi</th>
                      <th className="px-4 py-3 text-right text-[#0054a5]">Tổng Gốc + Lãi</th>
                      <th className="px-4 py-3 text-right">Dư nợ cuối kỳ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {/* Month 0 (Disbursement row) */}
                    <tr className="bg-sky-50/40 text-slate-500 italic">
                      <td className="px-4 py-2.5 text-center font-bold font-mono text-slate-400">0</td>
                      <td className="px-4 py-2.5 font-mono">{formatDateString(new Date(disbursementDate))}</td>
                      <td className="px-4 py-2.5 text-right">-</td>
                      <td className="px-4 py-2.5 text-right">-</td>
                      <td className="px-4 py-2.5 text-right">-</td>
                      <td className="px-4 py-2.5 text-right text-[#0054a5] font-bold">-</td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-700">{formatCurrency(parseCurrency(loanAmountStr))} đ</td>
                    </tr>

                    {schedule.map((item) => (
                      <tr 
                        key={item.period} 
                        className={`hover:bg-slate-50/50 transition-colors ${
                          item.period % 2 === 0 ? "bg-slate-50/20" : "bg-white"
                        }`}
                      >
                        <td className="px-4 py-2.5 text-center font-bold font-mono text-slate-400">{item.period}</td>
                        <td className="px-4 py-2.5 font-semibold text-slate-700 font-mono">{item.dueDate}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-500">{formatCurrency(item.beginningBalance)} đ</td>
                        <td className="px-4 py-2.5 text-right font-semibold font-mono text-emerald-600">-{formatCurrency(item.principalPay)} đ</td>
                        <td className="px-4 py-2.5 text-right font-semibold font-mono text-amber-600">-{formatCurrency(item.interestPay)} đ</td>
                        <td className="px-4 py-2.5 text-right font-bold font-mono text-[#0054a5]">{formatCurrency(item.totalPay)} đ</td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-500">{formatCurrency(item.endingBalance)} đ</td>
                      </tr>
                    ))}
                  </tbody>
                  
                  {/* Totals summation footer row */}
                  {summary && (
                    <tfoot className="bg-slate-100/90 text-slate-800 font-extrabold border-t-2 border-slate-300 sticky bottom-0 z-10 shadow-md">
                      <tr>
                        <td className="px-4 py-3 text-center uppercase" colSpan={2}>TỔNG CỘNG</td>
                        <td className="px-4 py-3 text-right">-</td>
                        <td className="px-4 py-3 text-right font-mono text-emerald-700">{formatCurrency(summary.totalPrincipal)} đ</td>
                        <td className="px-4 py-3 text-right font-mono text-amber-700">{formatCurrency(summary.totalInterest)} đ</td>
                        <td className="px-4 py-3 text-right font-mono text-[#0054a5] text-sm bg-blue-50/60 border-l border-blue-100">{formatCurrency(summary.totalPayment)} đ</td>
                        <td className="px-4 py-3 text-right font-mono">0 đ</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 flex flex-col justify-center items-center gap-2">
                <Info className="h-8 w-8 text-slate-300" />
                <p className="text-sm font-semibold">Bảng lịch trả nợ đang thu gọn</p>
                <p className="text-xs">Bấm nút "Xem chi tiết bảng tính" ở góc trên bên phải để mở rộng lịch trình thanh toán chi tiết.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
