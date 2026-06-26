import React, { useState } from "react";
import contentData from "../data/contentData.json";
import { FAQGuide, FAQStep } from "../types";
import { 
  ArrowRight, 
  ArrowLeft, 
  Video, 
  CheckCircle2, 
  XCircle, 
  Phone, 
  User, 
  LogOut, 
  RotateCcw, 
  HelpCircle,
  PlayCircle
} from "lucide-react";

interface FAQSectionProps {
  onBackToMainMenu?: () => void;
}

export default function FAQSection({ onBackToMainMenu }: FAQSectionProps) {
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [feedbackResult, setFeedbackResult] = useState<"ok" | "not-ok" | null>(null);
  const [showThanksScreen, setShowThanksScreen] = useState<boolean>(false);

  const guides: FAQGuide[] = contentData.faqGuides;

  const handleSelectGuide = (id: string) => {
    setSelectedGuideId(id);
    setCurrentStepIndex(0);
    setShowFeedback(false);
    setFeedbackResult(null);
    setShowThanksScreen(false);
  };

  const activeGuide = guides.find(g => g.id === selectedGuideId);

  const handleNextStep = () => {
    if (activeGuide && currentStepIndex < activeGuide.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      // Reached the end of steps
      setShowFeedback(true);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleFeedback = (isOk: boolean) => {
    if (isOk) {
      setFeedbackResult("ok");
      // Back to main menu or let them choose
    } else {
      setFeedbackResult("not-ok");
    }
  };

  const handleEndChat = () => {
    setShowThanksScreen(true);
  };

  const handleReset = () => {
    setSelectedGuideId(null);
    setCurrentStepIndex(0);
    setShowFeedback(false);
    setFeedbackResult(null);
    setShowThanksScreen(false);
    if (onBackToMainMenu) onBackToMainMenu();
  };

  if (showThanksScreen) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center max-w-2xl mx-auto my-8 shadow-md animate-fade-in">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-100">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-bold text-[#0054a5] mb-4">Giao Dịch Hoàn Thành</h2>
        <p className="text-slate-600 text-lg mb-8 font-medium">
          {contentData.advisor.thanksResponse}
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button 
            onClick={handleReset}
            className="px-6 py-3 bg-[#0054a5] hover:bg-[#00a4e4] text-white font-semibold rounded-xl transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-2"
          >
            <RotateCcw className="h-4.5 w-4.5" />
            Bắt đầu phiên mới
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title block */}
      {!selectedGuideId ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2.5 bg-blue-50 rounded-xl text-[#0054a5]">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#0054a5] tracking-wider uppercase">Trung Tâm Hỗ Trợ iPay</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
                Anh/chị đang gặp khó khăn với nội dung nào?
              </h2>
            </div>
          </div>
          <p className="text-slate-500 text-sm mb-6 max-w-2xl">
            Vui lòng chọn một trong các nội dung hướng dẫn dưới đây để xem các bước thao tác chi tiết, trực quan cùng hình ảnh minh họa thực tế.
          </p>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guides.map((guide, idx) => (
              <button
                key={guide.id}
                onClick={() => handleSelectGuide(guide.id)}
                className="group relative bg-slate-50 hover:bg-gradient-to-br hover:from-white hover:to-blue-50/40 text-left p-5 rounded-xl border border-slate-200 hover:border-[#0054a5] transition-all duration-300 hover:shadow-md cursor-pointer flex items-start space-x-4"
              >
                {/* Number Badge */}
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-white group-hover:bg-blue-100 group-hover:text-[#0054a5] border border-slate-200 group-hover:border-blue-200 flex items-center justify-center font-bold text-slate-600 text-sm transition-colors">
                  {idx + 1}
                </span>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-800 text-base mb-1 group-hover:text-[#0054a5] transition-colors flex items-center gap-1.5">
                    {guide.title}
                    <ArrowRight className="h-4 w-4 text-slate-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">
                    {guide.description}
                  </p>
                </div>

                {/* Subtle right glow bar */}
                <div className="absolute right-0 top-1/4 bottom-1/4 w-1 bg-[#0054a5] rounded-l-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Selected Guide Stepper View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left panel: Info & Stepper flow */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between border-r border-slate-100">
            <div>
              {/* Breadcrumb / Back button */}
              <button 
                onClick={() => setSelectedGuideId(null)}
                className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0054a5] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Quay lại danh sách hướng dẫn
              </button>

              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0054a5] mb-2">
                {activeGuide.title}
              </h2>
              <p className="text-slate-500 text-xs mb-6 font-medium">
                {activeGuide.description}
              </p>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-2 font-mono">
                  <span>Tiến trình</span>
                  <span className="text-[#0054a5] bg-blue-50 px-2 py-0.5 rounded-md">
                    Bước {currentStepIndex + 1} / {activeGuide.steps.length}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-0.5">
                  {activeGuide.steps.map((_, idx) => (
                    <div 
                      key={idx}
                      className={`h-full flex-1 rounded-sm transition-all duration-300 ${
                        idx <= currentStepIndex ? "bg-[#0054a5]" : "bg-slate-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Current Step Text */}
              <div className="bg-blue-50/50 rounded-xl p-5 border border-blue-100/50 min-h-[100px] flex items-start space-x-3.5">
                <span className="flex-shrink-0 w-7 h-7 bg-[#0054a5] text-white text-xs font-bold rounded-full flex items-center justify-center font-mono shadow-sm">
                  {currentStepIndex + 1}
                </span>
                <div className="flex-1">
                  <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider mb-0.5">Thao tác cần làm:</h4>
                  <p className="text-slate-800 font-semibold text-base leading-relaxed">
                    {activeGuide.steps[currentStepIndex].text}
                  </p>
                </div>
              </div>
            </div>

            {/* Steps Controller Buttons */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              {!showFeedback ? (
                <div className="flex justify-between items-center gap-3">
                  <button
                    disabled={currentStepIndex === 0}
                    onClick={handlePrevStep}
                    className="px-4.5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Bước trước
                  </button>

                  <button
                    onClick={handleNextStep}
                    className="px-5 py-2.5 rounded-xl bg-[#0054a5] hover:bg-[#00a4e4] text-white font-semibold text-sm flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                  >
                    {currentStepIndex === activeGuide.steps.length - 1 ? "Xem video & Đánh giá" : "Bước kế tiếp"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                /* Feedback section at the end of guide */
                <div className="space-y-4 animate-fade-in">
                  <h3 className="font-bold text-slate-800 text-sm">Anh/chị đã thực hiện được hướng dẫn này ổn chưa?</h3>
                  
                  {!feedbackResult ? (
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleFeedback(true)}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold text-sm flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Đã thực hiện ổn
                      </button>
                      <button
                        onClick={() => handleFeedback(false)}
                        className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-semibold text-sm flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Gặp khó khăn / Chưa ổn
                      </button>
                    </div>
                  ) : feedbackResult === "ok" ? (
                    <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-100 text-sm font-medium flex items-start gap-2.5 animate-fade-in">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                      <div>
                        Rất tốt! VietinBank chúc mừng anh/chị đã hoàn thành thao tác thành công. Anh/chị có thể quay lại trang chủ hoặc chọn dịch vụ khác.
                      </div>
                    </div>
                  ) : (
                    <div className="bg-amber-50 text-amber-900 p-5 rounded-xl border border-amber-100 text-sm leading-relaxed animate-fade-in">
                      <div className="flex items-center gap-2 font-bold mb-1.5 text-amber-800">
                        <User className="h-4.5 w-4.5" />
                        Kết nối ngay Chuyên viên Tư vấn
                      </div>
                      <p className="mb-3 font-medium">
                        {contentData.advisor.unresolvedResponse}
                      </p>
                      <div className="flex gap-4 items-center">
                        <span className="inline-flex items-center gap-1 bg-white px-3 py-1.5 rounded-lg border border-amber-200 text-[#0054a5] font-bold text-xs shadow-2xs font-mono">
                          <Phone className="h-3.5 w-3.5 text-[#00a4e4]" /> {contentData.advisor.phone}
                        </span>
                        <span className="text-slate-500 text-xs font-semibold">Tên tư vấn viên: {contentData.advisor.name}</span>
                      </div>
                    </div>
                  )}

                  {/* Footer Flow Actions (Back to main / End session) */}
                  <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                    <button
                      onClick={handleReset}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      Quay lại menu chính
                    </button>
                    <button
                      onClick={handleEndChat}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Kết thúc cuộc trò chuyện
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Step Visual Illustration and Video Redirect */}
          <div className="lg:col-span-5 bg-slate-50 p-6 flex flex-col justify-between items-center">
            {/* Step Image */}
            <div className="w-full flex-1 flex flex-col justify-center items-center py-4">
              <span className="text-slate-400 text-xs font-bold mb-2 uppercase tracking-widest">Ảnh minh họa thực tế</span>
              <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm max-w-[280px] sm:max-w-[320px] mx-auto aspect-auto group">
                <img
                  src={activeGuide.steps[currentStepIndex].imageUrl}
                  alt={`Bước ${currentStepIndex + 1}`}
                  className="w-full h-auto object-contain max-h-[360px] mx-auto transition-transform duration-300 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    // Fallback if image fails to load
                    e.currentTarget.src = "https://images.unsplash.com/photo-1563013544-824ae1d704d3?q=80&w=350&auto=format&fit=crop";
                  }}
                />
                <div className="absolute top-2 left-2 px-2.5 py-1 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold rounded-md font-mono">
                  Bước {currentStepIndex + 1}
                </div>
              </div>
            </div>

            {/* Video Tutorial Badge Redirect */}
            <div className="w-full mt-4 pt-4 border-t border-slate-200">
              <div className="bg-rose-50 rounded-xl p-4 border border-rose-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-md animate-bounce">
                    <Video className="h-5 w-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-rose-900 text-xs sm:text-sm">Video hướng dẫn trên Youtube</h5>
                    <p className="text-rose-600 text-[11px] font-medium">Bấm xem trực quan đầy đủ quy trình</p>
                  </div>
                </div>
                <a
                  href={activeGuide.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  <PlayCircle className="h-3.5 w-3.5" /> Xem Video
                </a>
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
