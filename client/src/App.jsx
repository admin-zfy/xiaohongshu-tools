import { useState, useEffect, useCallback } from 'react';
import { Sparkles, Palette, Clock, Shield, TrendingUp, Users, Zap, Heart } from 'lucide-react';
import TitleGenerator from './components/TitleGenerator';

const TABS = [
  { id: 'titles', label: '爆款标题', icon: Sparkles, desc: '一键生成高互动标题' },
  { id: 'covers', label: '封面编辑', icon: Palette, desc: '即将上线', disabled: true },
  { id: 'schedule', label: '发布时间', icon: Clock, desc: '即将上线', disabled: true },
  { id: 'check', label: '敏感词', icon: Shield, desc: '即将上线', disabled: true },
];

const STATS = [
  { icon: Users, value: '2,380+', label: '创作者使用' },
  { icon: Zap, value: '15,600+', label: '标题已生成' },
  { icon: Heart, value: '4.9', label: '用户评分' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('titles');
  const [showHero, setShowHero] = useState(true);

  useEffect(() => {
    const handler = () => setShowHero(false);
    window.addEventListener('tool:used', handler, { once: true });
    return () => window.removeEventListener('tool:used', handler);
  }, []);

  return (
    <div className="min-h-screen bg-[#0d0d0d]">
      {/* Header */}
      <header className="border-b border-[#1a1a2e] bg-[#0a0a14]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔥</span>
            <h1 className="text-base font-bold text-white">小红书创作工具箱</h1>
            <span className="text-xs text-gray-600 bg-[#1a1a2e] px-2 py-0.5 rounded-full">Beta</span>
          </div>
          <a
            href="https://afdian.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs px-3 py-1.5 rounded-full bg-gradient-to-r from-[#ff2442] to-[#d81b35] text-white font-medium hover:shadow-lg hover:shadow-red-500/20 transition"
          >
            ✨ 升级高级会员
          </a>
        </div>
      </header>

      {/* Hero Section */}
      {showHero && (
        <div className="border-b border-[#1a1a2e] bg-gradient-to-b from-[#1a0a10] to-[#0d0d0d]">
          <div className="max-w-4xl mx-auto px-4 py-10 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff2442]/10 border border-[#ff2442]/20 text-xs text-[#ff6b80] mb-4">
              <TrendingUp size={14} />
              小红书内容创作首选工具
            </div>
            <h2 className="text-3xl font-extrabold text-white mb-3">
              爆款笔记，<span className="gradient-text">从标题开始</span>
            </h2>
            <p className="text-sm text-gray-400 max-w-lg mx-auto mb-8">
              选择行业 → 填入关键词 → 一键生成 15 条高互动标题。<br className="hidden sm:block" />
              已有 2300+ 创作者用它写出 10w+ 浏览的笔记。
            </p>

            {/* Trust Stats */}
            <div className="flex justify-center gap-8 mb-8">
              {STATS.map(s => (
                <div key={s.label} className="text-center">
                  <s.icon size={18} className="mx-auto text-[#ff6b80] mb-1" />
                  <div className="text-lg font-bold text-white">{s.value}</div>
                  <div className="text-xs text-gray-600">{s.label}</div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <button
              onClick={() => {
                setShowHero(false);
                document.querySelector('main')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#ff2442] to-[#d81b35] text-white font-medium hover:shadow-lg hover:shadow-red-500/20 transition text-base"
            >
              🔥 免费开始创作
            </button>
            <p className="text-xs text-gray-600 mt-3">每天免费 3 次，无需注册</p>
          </div>
        </div>
      )}

      {/* Tool Tabs */}
      <div className={`max-w-4xl mx-auto px-4 ${showHero ? 'pt-4' : 'pt-6'} pb-2`}>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {TABS.map(tab => (
            <button
              key={tab.id}
              disabled={tab.disabled}
              onClick={() => !tab.disabled && setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex-shrink-0 ${
                tab.disabled
                  ? 'text-gray-700 cursor-not-allowed bg-[#0a0a14]'
                  : activeTab === tab.id
                    ? 'bg-[#ff2442]/15 text-[#ff2442] border border-[#ff2442]/30'
                    : 'text-gray-400 hover:text-gray-200 bg-[#0a0a14] border border-[#1a1a2e] hover:border-[#2a2a4a]'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
              {tab.disabled && <span className="text-xs text-gray-700">开发中</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 pb-12">
        {activeTab === 'titles' && <TitleGenerator />}
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-xs text-gray-700 border-t border-[#1a1a2e]">
        <p>小红书创作工具箱 · 让创作更简单 · 每天服务数千创作者</p>
      </footer>
    </div>
  );
}
