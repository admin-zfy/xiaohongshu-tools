import { useState, useEffect, useCallback } from 'react';
import { Copy, Loader2, Sparkles, Wand2, ChevronDown } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

// 免费用户每天限制次数
const FREE_LIMIT = 3;

function getTodayKey() {
  return `xhs_tool_${new Date().toISOString().slice(0, 10)}`;
}

export default function TitleGenerator() {
  const [industries, setIndustries] = useState([]);
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [keywordsMeta, setKeywordsMeta] = useState([]);
  const [keywords, setKeywords] = useState({});
  const [titles, setTitles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(-1);

  // 免费次数
  const [dailyCount, setDailyCount] = useState(() => {
    const saved = localStorage.getItem(getTodayKey());
    return saved ? parseInt(saved, 10) : 0;
  });
  const remainingFree = Math.max(0, FREE_LIMIT - dailyCount);
  const isPremium = localStorage.getItem('xhs_tool_premium') === 'true';

  useEffect(() => {
    fetch(`${API_BASE}/industries`)
      .then(r => r.json())
      .then(data => {
        if (data.success) setIndustries(data.industries);
      })
      .catch(() => {
        setIndustries([
          { id: 'food', icon: '🍔', name: '餐饮' },
          { id: 'fashion', icon: '👗', name: '服装' },
          { id: 'beauty', icon: '💄', name: '美妆' },
        ]);
      });
  }, []);

  const handleSelectIndustry = useCallback(async (id) => {
    setSelectedIndustry(id);
    setTitles([]);
    setKeywords({});
    try {
      const res = await fetch(`${API_BASE}/templates/${id}`);
      const data = await res.json();
      if (data.success) {
        setKeywordsMeta(data.keywords);
        const init = {};
        data.keywords.forEach(k => { init[k.key] = ''; });
        setKeywords(init);
      }
    } catch { /* offline fallback handled */ }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!isPremium && remainingFree <= 0) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/generate/titles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industry: selectedIndustry, keywords }),
      });
      const data = await res.json();
      if (data.success) {
        setTitles(data.titles);
        if (!isPremium) {
          const newCount = dailyCount + 1;
          setDailyCount(newCount);
          localStorage.setItem(getTodayKey(), String(newCount));
        }
      }
    } catch (err) {
      console.error('生成失败:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedIndustry, keywords, dailyCount, isPremium, remainingFree]);

  const handleCopy = useCallback((text, idx) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(-1), 1500);
    });
  }, []);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && (isPremium || remainingFree > 0)) {
      handleGenerate();
    }
  }, [handleGenerate, isPremium, remainingFree]);

  return (
    <div className="space-y-6">
      {/* Step 1: Industry */}
      <section>
        <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#ff2442]/20 text-[#ff2442] text-xs flex items-center justify-center font-bold">1</span>
          选择行业
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {industries.map(ind => (
            <button
              key={ind.id}
              onClick={() => handleSelectIndustry(ind.id)}
              className={`p-4 rounded-xl text-center transition-all duration-200 border ${
                selectedIndustry === ind.id
                  ? 'bg-[#ff2442]/10 border-[#ff2442]/40'
                  : 'bg-[#0a0a14] border-[#1a1a2e] hover:border-[#2a2a4a]'
              }`}
            >
              <div className="text-2xl mb-1">{ind.icon}</div>
              <div className="text-sm font-medium text-white">{ind.name}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Step 2: Keywords */}
      {keywordsMeta.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#ff2442]/20 text-[#ff2442] text-xs flex items-center justify-center font-bold">2</span>
            填写信息（可选，越详细效果越好）
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {keywordsMeta.map(kw => (
              <div key={kw.key} className="space-y-1">
                <label className="text-xs text-gray-500">{kw.label}</label>
                <input
                  type="text"
                  value={keywords[kw.key] || ''}
                  onChange={e => setKeywords(prev => ({ ...prev, [kw.key]: e.target.value }))}
                  onKeyDown={handleKeyDown}
                  placeholder={kw.placeholder}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a14] border border-[#1a1a2e] text-sm text-white placeholder-gray-700 focus:outline-none focus:border-[#ff2442]/40 transition"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Generate Button */}
      {selectedIndustry && (
        <div className="flex items-center gap-3">
          <button
            onClick={handleGenerate}
            disabled={loading || (!isPremium && remainingFree <= 0)}
            className="btn-primary px-6 py-3 rounded-xl text-sm font-medium flex items-center gap-2 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <><Loader2 size={18} className="animate-spin" /> 生成中...</>
            ) : (
              <><Wand2 size={18} /> 生成爆款标题</>
            )}
          </button>
          {!isPremium && (
            <span className="text-xs text-gray-600">
              今日剩余 <span className="text-[#ff6b80] font-bold">{remainingFree}</span> 次
            </span>
          )}
          {isPremium && (
            <span className="text-xs text-yellow-500 font-medium">👑 高级会员 · 无限次</span>
          )}
        </div>
      )}

      {/* Results */}
      {titles.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <Sparkles size={16} className="text-[#ff2442]" />
              生成结果 ({titles.length} 条)
            </h3>
            <button
              onClick={() => handleCopy(titles.join('\n'), -1)}
              className="text-xs text-gray-500 hover:text-[#ff2442] transition flex items-center gap-1"
            >
              <Copy size={12} />
              一键复制全部
            </button>
          </div>
          <div className="grid gap-2">
            {titles.map((title, i) => (
              <div
                key={i}
                className="group bg-[#0a0a14] border border-[#1a1a2e] hover:border-[#2a2a4a] rounded-xl p-4 flex items-start gap-3 transition-all"
              >
                <span className="text-xs text-gray-700 mt-1 flex-shrink-0">{i + 1}</span>
                <p className="flex-1 text-sm text-gray-200 leading-relaxed">{title}</p>
                <button
                  onClick={() => handleCopy(title, i)}
                  className="flex-shrink-0 p-1.5 rounded-lg hover:bg-[#1a1a2e] transition text-gray-600 hover:text-[#ff2442]"
                  title="复制"
                >
                  {copiedIdx === i ? (
                    <span className="text-xs text-green-400 font-medium">已复制</span>
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>
            ))}
          </div>

          {/* Free limit reach */}
          {!isPremium && remainingFree <= 0 && (
            <div className="mt-6 bg-gradient-to-r from-[#ff2442]/10 to-[#d81b35]/10 border border-[#ff2442]/20 rounded-xl p-6 text-center">
              <p className="text-sm text-white font-medium mb-2">🎉 今日免费次数已用完</p>
              <p className="text-xs text-gray-500 mb-4">升级高级会员，无限生成 + 所有模板 + 无水印</p>
              <a
                href="https://afdian.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ff2442] to-[#d81b35] text-white text-sm font-medium hover:shadow-lg hover:shadow-red-500/20 transition"
              >
                升级高级会员 19.9/月
              </a>
            </div>
          )}
        </section>
      )}

      {/* Empty state */}
      {!selectedIndustry && titles.length === 0 && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🔥</div>
          <h2 className="text-lg font-bold text-white mb-2">小红书爆款标题生成器</h2>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            选择行业 → 填入关键词 → 一键生成 15 条高互动的爆款标题模板
          </p>
        </div>
      )}
    </div>
  );
}
