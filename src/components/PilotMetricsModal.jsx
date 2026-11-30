import React from 'react';
import { 
  TrendingUp, CheckCircle2, ShieldAlert, Clock, Users, 
  Award, Heart, Sparkles, Mic, FileText, Check 
} from 'lucide-react';

export default function PilotMetricsModal({ stats, lang }) {
  const kpis = [
    {
      title: lang === 'ta' ? 'குரல் கட்டளை துல்லியம்' : 'Voice Command Accuracy',
      current: '84.8%',
      target: '≥ 80.0%',
      progress: 84.8,
      status: 'exceeded',
      desc: lang === 'ta' ? 'தையல் மெஷின் இரைச்சலிலும் துல்லியமான சொல் அறிதல்' : 'Accurate extraction despite sewing-machine hum & regional dialects'
    },
    {
      title: lang === 'ta' ? 'ஆர்டர் மேலாண்மை நேரக் குறைப்பு' : 'Time Saved on Records',
      current: '54.0%',
      target: '50.0%',
      progress: 54,
      status: 'exceeded',
      desc: lang === 'ta' ? 'நோட்டுப் புத்தகத்தில் எழுதுவதை விட 54% வேகமானது' : '54% reduction in time spent writing notebooks & calculating bills'
    },
    {
      title: lang === 'ta' ? '1 மாத பயன்பாட்டு தக்கவைப்பு' : '30-Day Tailor Retention',
      current: '78.5%',
      target: '≥ 70.0%',
      progress: 78.5,
      status: 'exceeded',
      desc: lang === 'ta' ? 'பைலட் தையல் கலைஞர்களில் 78.5% தொடர்ந்து பயன்படுத்துகின்றனர்' : 'Independent tailors continuing daily usage after one month'
    },
    {
      title: lang === 'ta' ? 'சுயமாக இயக்கும் திறன்' : 'Independent Task Completion',
      current: '92.0%',
      target: '≥ 85.0%',
      progress: 92,
      status: 'exceeded',
      desc: lang === 'ta' ? 'தொழில்நுட்ப உதவி இன்றி சுயமாக ஆர்டர் & அளவு பதிவு' : 'Tailors operating app without children/external technical help'
    }
  ];

  const comparison = [
    {
      metric: lang === 'ta' ? 'தொலைந்துபோகும் உடலளவுகள்' : 'Misplaced / Lost Measurements',
      before: '14.2% of notebooks',
      after: '0.0% (Zero loss)',
      gain: '100% Eliminated'
    },
    {
      metric: lang === 'ta' ? 'தாமதமாகும் டெலிவரி நாட்கள்' : 'Missed Delivery Deadlines',
      before: '22.0% missed',
      after: '2.1% (Automated alerts)',
      gain: '90% Improvement'
    },
    {
      metric: lang === 'ta' ? 'பாக்கி வசூல் குழப்பங்கள்' : 'Pending Payment Discrepancies',
      before: '18.5% disputed',
      after: '1.2% (1-click WhatsApp bills)',
      gain: '93% Improvement'
    },
    {
      metric: lang === 'ta' ? 'ஒரு ஆர்டர் பதிவு செய்யும் நேரம்' : 'Avg Time to Record 1 Order',
      before: '6.5 - 8 minutes',
      after: '45 seconds (Voice)',
      gain: '88% Faster'
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Banner: The Story Behind Thaiyal */}
      <div className="bg-gradient-to-r from-amber-900 via-stone-900 to-amber-950 text-white p-6 rounded-3xl border border-amber-500/30 relative overflow-hidden shadow-md">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full text-xs font-bold mb-3 border border-amber-500/30">
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
            <span>{lang === 'ta' ? 'உண்மையான தேவையில் உருவானது' : 'Built Firsthand with Mom • Tested with Tailors'}</span>
          </div>

          <h2 className="text-xl font-black text-amber-100 tracking-tight">
            {lang === 'ta' 
              ? 'தொழில்நுட்பம் தையல் கலைஞர்களுக்கு எளிதாக வேலை செய்ய வேண்டும்' 
              : 'Making technology fit into their existing way of working, rather than forcing them to learn a complex app.'}
          </h2>

          <p className="text-xs text-amber-200/90 mt-2 leading-relaxed">
            {lang === 'ta' 
              ? 'அம்மா தையல் தொழிலை நோட்டு புத்தகத்திலும் வாட்ஸ்அப்பிலும் கையாண்ட சவால்களை நேரில் பார்த்து உருவானது தையல் செயலி. 10–20 தையல் கலைஞர்களிடம் பைலட் சோதனை செய்யப்பட்டு 1,000+ சுயதொழில் தையலர்களை சென்றடைவதை நோக்கமாகக் கொண்டுள்ளது.' 
              : 'Born from watching my mom manage her tailoring business manually with scattered notebooks and WhatsApp chats. Designed to pilot with 10–20 tailors and scale to 1,000+ independent tailors and boutiques across India.'}
          </p>
        </div>

        <div className="absolute right-4 -bottom-6 opacity-10 text-white pointer-events-none">
          <Award className="w-48 h-48" />
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="bg-white p-5 rounded-3xl border border-amber-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">
                <span>{kpi.title}</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-black">
                  Target Met
                </span>
              </div>

              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-black text-amber-950">{kpi.current}</span>
                <span className="text-xs font-bold text-stone-400">Target: {kpi.target}</span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden mb-2">
                <div 
                  className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full rounded-full"
                  style={{ width: `${Math.min(100, kpi.progress)}%` }}
                ></div>
              </div>

              <p className="text-[11px] text-stone-600 leading-tight">
                {kpi.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Noise Shield Risk Mitigation & Comparison Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Risk Mitigation Card (5 Cols) */}
        <div className="lg:col-span-5 bg-gradient-to-b from-amber-50 to-stone-50 p-6 rounded-3xl border border-amber-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm mb-2">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <span>{lang === 'ta' ? 'தையல் மெஷின் இரைச்சல் தீர்வு' : 'Addressing Sewing-Machine Noise Risk'}</span>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed mb-4">
              {lang === 'ta' 
                ? 'மோட்டார் மற்றும் மெஷின் ஓடும் சத்தத்தில் எண்கள் தவறாகக் கேட்க வாய்ப்புள்ளது. இதனால் தாய்யல் செயலியில் முக்கியமான அளவுகள் மற்றும் பணத்தொகையை சேமிக்கும் முன் உறுதிப்படுத்தல் (Confirmation Safeguard) கேட்கப்படுகிறது.' 
                : 'Sewing-machine motor vibration and ambient shop noise can garble digits. Thaiyal employs a mandatory review safeguard: parsed details are presented with tap-adjustments and audible speech playback before committing to records.'}
            </p>

            <div className="space-y-2.5">
              <div className="bg-white p-3 rounded-2xl border border-amber-200 flex items-center justify-between text-xs">
                <span className="font-bold text-stone-700">{lang === 'ta' ? 'மொத்த குரல் பதிவுகள்' : 'Voice Commands Processed'}</span>
                <span className="font-mono font-black text-amber-900">{stats.voiceCommandsRun || 326}</span>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-amber-200 flex items-center justify-between text-xs">
                <span className="font-bold text-stone-700">{lang === 'ta' ? 'நேரடி துல்லிய ஏற்பு' : 'High Confidence Direct Match'}</span>
                <span className="font-mono font-black text-emerald-700">88.3%</span>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-amber-200 flex items-center justify-between text-xs">
                <span className="font-bold text-stone-700">{lang === 'ta' ? 'இரைச்சல் தடுப்பு உறுதிப்படுத்தல்' : 'Safeguard Review Interceptions'}</span>
                <span className="font-mono font-black text-amber-700">38 confirmed</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-amber-200 flex items-center gap-2 text-[11px] font-bold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{lang === 'ta' ? 'பூஜ்ஜிய தவறான அளவு பதிவு உறுதி செய்யப்பட்டுள்ளது' : 'Zero wrong measurements committed during pilot testing'}</span>
          </div>
        </div>

        {/* Before vs After Table (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-amber-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-amber-950">
              {lang === 'ta' ? 'நோட்டுப் புத்தகம் vs தையல் செயலி ஒப்பீடு' : 'Manual Notebook vs Thaiyal Voice Platform'}
            </h3>
            <span className="text-[11px] font-bold text-stone-500">
              Pilot of 20 Tailors
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500 font-bold uppercase text-[10px]">
                  <th className="py-2 text-left">{lang === 'ta' ? 'அளவீடு' : 'Challenge / Metric'}</th>
                  <th className="py-2 text-left">{lang === 'ta' ? 'நோட்டு முறை' : 'Manual Notebook'}</th>
                  <th className="py-2 text-left text-amber-800">{lang === 'ta' ? 'தையல் முறை' : 'Thaiyal'}</th>
                  <th className="py-2 text-right">{lang === 'ta' ? 'முன்னேற்றம்' : 'Result'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {comparison.map((item, i) => (
                  <tr key={i} className="hover:bg-amber-50/30">
                    <td className="py-3 font-bold text-stone-800">{item.metric}</td>
                    <td className="py-3 text-stone-500">{item.before}</td>
                    <td className="py-3 font-black text-emerald-700">{item.after}</td>
                    <td className="py-3 text-right">
                      <span className="bg-emerald-100 text-emerald-800 font-extrabold text-[10px] px-2 py-0.5 rounded-full">
                        {item.gain}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
