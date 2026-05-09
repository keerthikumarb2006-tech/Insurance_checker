/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { Search, Loader2, ShieldCheck, AlertTriangle, XCircle, Info, Building2, MapPin, BarChart3, Users, Hospital, ExternalLink } from 'lucide-react';
import { InsuranceData } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const LOADING_MESSAGES = [
  "Scanning regulatory databases...",
  "Pulling user complaints & reviews...",
  "Checking hospital network data...",
  "Analysing claim settlement ratios...",
  "Computing trust score..."
];

export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [result, setResult] = useState<InsuranceData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setLoadingMsgIndex(0);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the insurance company: ${query}. Provide real-time data about their legitimacy, regulatory standing, user complaints, and hospital network coverage if applicable. If you can't find specific data, use your general knowledge and the search tool to find the most recent public reports.`,
        config: {
          systemInstruction: `You are an expert insurance legitimacy analyst. Provide a detailed trust analysis of the insurance company mentioned. 
          Use the search tool to find current regulatory data (IRDAI, states, etc.), claim settlement ratios, and recent user reviews.
          
          Trust Score Calculation (0-100):
          - Regulatory Standing: 25pts
          - Claim Settlement Record: 25pts
          - User Complaints/Reviews: 25pts
          - Network/Coverage Quality: 15pts
          - Solvency/Financial Stability: 10pts
          
          Return ONLY a JSON object that matches the provided schema. Do not include markdown formatting or backticks.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              companyName: { type: Type.STRING },
              founded: { type: Type.STRING },
              headquarters: { type: Type.STRING },
              regulatoryStatus: { type: Type.STRING },
              regulatoryBody: { type: Type.STRING },
              claimSettlementRatio: { type: Type.STRING },
              solvencyRatio: { type: Type.STRING },
              trustScore: { type: Type.NUMBER },
              trustRationale: { type: Type.STRING },
              keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              keyWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              commonComplaints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sentiment: { type: Type.STRING, enum: ["pos", "neg", "neu"] },
                    text: { type: Type.STRING }
                  }
                }
              },
              hospitalCoverage: {
                type: Type.OBJECT,
                properties: {
                  networkSize: { type: Type.STRING },
                  coverageType: { type: Type.STRING },
                  notableExclusions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  states: { type: Type.ARRAY, items: { type: Type.STRING } },
                  lowCoverageAreas: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              },
              validityNotes: { type: Type.STRING },
              sourcesSummary: { type: Type.STRING }
            },
            required: ["companyName", "trustScore", "trustRationale"]
          },
          tools: [{ googleSearch: {} }]
        }
      });

      const data = JSON.parse(response.text || '{}') as InsuranceData;
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch information. Please check the company name and try again.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  const getVerdictInfo = (score: number) => {
    if (score >= 70) return { 
      type: 'legit', 
      icon: <ShieldCheck className="w-8 h-8 text-[#1D9E75]" />, 
      title: `${result?.companyName} appears legitimate`,
      sub: "Strong regulatory standing and acceptable claim records."
    };
    if (score >= 45) return { 
      type: 'caution', 
      icon: <AlertTriangle className="w-8 h-8 text-[#EF9F27]" />, 
      title: `Proceed with caution — ${result?.companyName}`,
      sub: "Mixed signals. Review complaints and coverage gaps before buying."
    };
    return { 
      type: 'risk', 
      icon: <XCircle className="w-8 h-8 text-[#E24B4A]" />, 
      title: `High risk — ${result?.companyName}`,
      sub: "Multiple red flags found. Verify carefully before enrolling."
    };
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-[#e8eaf0] py-10 px-6 font-dm">
      <div className="max-w-[820px] mx-auto">
        <div className="badge mb-5">
          <span className="badge-dot" />
          AI-Powered Checker
        </div>
        
        <h1 className="font-syne text-[clamp(26px,5vw,42px)] font-bold text-white leading-[1.15] mb-3">
          Is your insurer<br />
          <span className="text-[#1D9E75]">actually trustworthy?</span>
        </h1>
        
        <p className="text-[14px] text-[#8899aa] max-w-[420px] leading-[1.7] mb-10">
          Enter any insurance company to get a real-time legitimacy score, user complaint analysis, and hospital network coverage details.
        </p>

        <div className="search-box flex gap-2.5 mb-10 flex-col sm:flex-row">
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="e.g. Star Health, HDFC Ergo, Bajaj Allianz, LIC..."
            className="flex-1 h-[50px] bg-[#131d2e] border border-[#1e2d42] rounded-xl text-[#e8eaf0] px-[1.1rem] outline-none focus:border-[#1D9E75] focus:ring-3 focus:ring-[#1D9E75]/15 transition-all"
          />
          <button 
            onClick={handleSearch}
            disabled={loading || !query.trim()}
            className="h-[50px] px-[1.6rem] bg-[#1D9E75] hover:bg-[#17b885] active:scale-95 disabled:bg-[#1e2d42] disabled:text-[#445566] disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Check Now →
          </button>
        </div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div 
              key="loader"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-4 py-16 text-center"
            >
              <div className="spinner" />
              <div className="text-[13px] text-[#556677]">{LOADING_MESSAGES[loadingMsgIndex]}</div>
            </motion.div>
          )}

          {error && (
            <motion.div 
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-500 text-sm text-center"
            >
              {error}
            </motion.div>
          )}

          {!loading && !result && !error && (
            <div className="text-center py-14 text-[#334455]">
              <div className="text-4xl mb-3 opacity-40">🛡</div>
              <div className="text-[13px]">Search an insurance company above to begin</div>
            </div>
          )}

          {result && !loading && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4"
            >
              {(() => {
                const verdict = getVerdictInfo(result.trustScore);
                return (
                  <div className={`verdict-card ${verdict.type}`}>
                    <div className="mt-0.5">{verdict.icon}</div>
                    <div>
                      <div className="font-syne text-[17px] font-bold text-white mb-1">{verdict.title}</div>
                      <div className="text-[13px] text-[#8899aa] leading-relaxed">{verdict.sub}</div>
                    </div>
                  </div>
                );
              })()}

              <div className="card">
                <div className="text-[10px] font-medium tracking-[0.08em] uppercase text-[#445566] mb-3">Trust Score</div>
                <div className="flex items-baseline justify-between mb-3.5">
                  <div className="font-syne text-[44px] font-bold text-white leading-none">
                    {result.trustScore}<sub className="text-[18px] font-normal text-[#556677] align-baseline ml-1">/ 100</sub>
                  </div>
                  <div className="text-[12px] text-[#556677] text-right max-w-[220px] leading-relaxed">
                    {result.trustRationale}
                  </div>
                </div>
                <div className="bar-bg mb-2.5">
                  <div 
                    className="bar-fill" 
                    style={{ 
                      width: `${result.trustScore}%`, 
                      backgroundColor: result.trustScore >= 70 ? '#1D9E75' : result.trustScore >= 45 ? '#EF9F27' : '#E24B4A' 
                    }} 
                  />
                </div>
                <div className="flex justify-between text-[10px] text-[#334455]">
                  <span>0 – Avoid</span>
                  <span>50 – Caution</span>
                  <span>100 – Trusted</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {[
                  { label: "Founded", val: result.founded, sub: result.headquarters, icon: <Building2 className="w-3.5 h-3.5" /> },
                  { label: "Regulator", val: result.regulatoryBody, sub: result.regulatoryStatus, icon: <ShieldCheck className="w-3.5 h-3.5" /> },
                  { label: "Claim Settlement", val: result.claimSettlementRatio, sub: "Higher is better", icon: <BarChart3 className="w-3.5 h-3.5" /> },
                  { label: "Solvency Ratio", val: result.solvencyRatio, sub: "Min required: 1.5", icon: <Info className="w-3.5 h-3.5" /> },
                ].map((item, idx) => (
                  <div key={idx} className="bg-[#0f1929] rounded-xl p-3.5 border border-[#1e2d42]/30">
                    <div className="text-[11px] color-[#445566] uppercase tracking-wider mb-1.5 flex items-center gap-1.5 opacity-50">
                      {item.icon}
                      {item.label}
                    </div>
                    <div className="text-[17px] font-medium text-[#cdd8e8] leading-tight mb-1">{item.val || '—'}</div>
                    <div className="text-[11px] text-[#556677]">{item.sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="card">
                  <h3 className="font-syne text-[14px] font-bold text-[#cdd8e8] mb-3 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#1D9E75]" />
                    Strengths
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {result.keyStrengths?.map((s, i) => (
                      <li key={i} className="text-[12.5px] text-[#7a8fa8] leading-relaxed flex items-start gap-2">
                        <span className="text-[#334455] mt-1">—</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card">
                  <h3 className="font-syne text-[14px] font-bold text-[#cdd8e8] mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#EF9F27]" />
                    Weaknesses
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {result.keyWeaknesses?.map((w, i) => (
                      <li key={i} className="text-[12.5px] text-[#7a8fa8] leading-relaxed flex items-start gap-2">
                        <span className="text-[#334455] mt-1">—</span>
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="card">
                <h3 className="font-syne text-[14px] font-bold text-[#cdd8e8] mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#1D9E75]" />
                  What users are saying
                </h3>
                <div className="flex flex-col gap-2">
                  {result.commonComplaints?.length > 0 ? (
                    result.commonComplaints.map((c, i) => (
                      <div key={i} className={`complaint ${c.sentiment}`}>
                        {c.text}
                      </div>
                    ))
                  ) : (
                    <div className="complaint neu">No user complaint data found.</div>
                  )}
                </div>
              </div>

              <div className="card">
                <h3 className="font-syne text-[14px] font-bold text-[#cdd8e8] mb-3 flex items-center gap-2">
                  <Hospital className="w-4 h-4 text-[#1D9E75]" />
                  Hospital network & coverage
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  <div className="bg-[#0f1929] rounded-xl p-3.5">
                    <div className="text-[11px] text-[#445566] uppercase tracking-wider mb-1 opacity-50">Network size</div>
                    <div className="text-[14px] font-medium text-[#cdd8e8]">{result.hospitalCoverage?.networkSize || '—'}</div>
                  </div>
                  <div className="bg-[#0f1929] rounded-xl p-3.5">
                    <div className="text-[11px] text-[#445566] uppercase tracking-wider mb-1 opacity-50">Coverage type</div>
                    <div className="text-[14px] font-medium text-[#cdd8e8]">{result.hospitalCoverage?.coverageType || '—'}</div>
                  </div>
                </div>
                
                {result.hospitalCoverage?.states?.length > 0 && (
                  <div className="mt-4">
                    <div className="text-[10px] font-medium tracking-[0.08em] uppercase text-[#445566] mb-2">Strong coverage in</div>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {result.hospitalCoverage.states.map((s, i) => (
                        <span key={i} className="tag">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {result.hospitalCoverage?.lowCoverageAreas?.length > 0 && (
                  <div>
                    <div className="text-[10px] font-medium tracking-[0.08em] uppercase text-[#445566] mb-2">Limited coverage in</div>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {result.hospitalCoverage.lowCoverageAreas.map((s, i) => (
                        <span key={i} className="tag danger">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {result.hospitalCoverage?.notableExclusions?.length > 0 && (
                  <div>
                    <div className="text-[10px] font-medium tracking-[0.08em] uppercase text-[#445566] mb-2">Notable exclusions</div>
                    <ul className="flex flex-col gap-2">
                      {result.hospitalCoverage.notableExclusions.map((e, i) => (
                        <li key={i} className="text-[12.5px] text-[#7a8fa8] leading-relaxed flex items-start gap-2">
                          <span className="text-[#334455] mt-1">—</span>
                          {e}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="bg-[#EF9F27]/10 border border-[#EF9F27]/25 rounded-xl p-4 text-[12.5px] text-[#b8955a] leading-relaxed flex gap-3">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#d4a55a]">Validity & geographic notes —</strong> {result.validityNotes || 'No geographic restriction data found.'}
                </div>
              </div>

              <div className="bg-[#0d1522] border border-[#1a2535] rounded-xl p-4 text-[11.5px] text-[#334455] leading-relaxed flex items-start gap-3">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  ⚠️ This report is AI-generated using publicly available sources ({result.sourcesSummary || 'web search, regulatory data, review sites'}) and is for informational purposes only. Always verify with the insurer directly before purchasing a policy.
                </p>
              </div>

              <div className="text-center py-4 flex justify-center gap-4">
                 <a 
                   href={`https://www.google.com/search?q=${encodeURIComponent(`${result.companyName} insurance reviews`)}`} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="text-[11px] text-[#556677] hover:text-[#1D9E75] flex items-center gap-1 transition-colors"
                 >
                   <ExternalLink className="w-3 h-3" />
                   Verify on Google
                 </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
