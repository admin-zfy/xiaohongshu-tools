const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3002;
const IS_VERCEL = !!process.env.VERCEL;
const IS_PROD = process.env.NODE_ENV === 'production' || IS_VERCEL;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// 加载模板
const templates = {};
const industries = [];

function loadTemplates() {
  const dir = path.join(__dirname, 'templates');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
    const id = file.replace('.json', '');
    templates[id] = data;
    industries.push({ id, icon: data.icon, name: data.industry });
  }
}

loadTemplates();

// 标题生成引擎
function generateTitles(industry, keywords) {
  const tmpl = templates[industry];
  if (!tmpl) return [];

  const results = [];
  for (const t of tmpl.templates) {
    let title = t;
    for (const [key, value] of Object.entries(keywords)) {
      if (value && value.trim()) {
        title = title.replace(new RegExp(`\\{${key}\\}`, 'g'), value.trim());
      } else {
        // 占位符保留默认值
        const kw = tmpl.keywords.find(k => k.key === key);
        title = title.replace(new RegExp(`\\{${key}\\}`, 'g'), kw?.placeholder || '');
      }
    }
    // 清理未替换的占位符
    title = title.replace(/\{[^}]+\}/g, '______');
    results.push(title);
  }
  return results;
}

// ===== API =====

app.get('/api/industries', (req, res) => {
  res.json({ success: true, industries });
});

app.get('/api/templates/:industry', (req, res) => {
  const tmpl = templates[req.params.industry];
  if (!tmpl) return res.status(404).json({ success: false, error: '行业模板不存在' });
  res.json({ success: true, keywords: tmpl.keywords, count: tmpl.templates.length });
});

app.post('/api/generate/titles', (req, res) => {
  const { industry, keywords } = req.body;
  if (!industry || !templates[industry]) {
    return res.status(400).json({ success: false, error: '请选择行业' });
  }
  const titles = generateTitles(industry, keywords || {});
  res.json({ success: true, titles });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', industries: Object.keys(templates).length });
});

// 生产环境托管前端
if (IS_PROD) {
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientDist));
  app.get(/^(?!\/api\/).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

if (!IS_VERCEL) {
  app.listen(PORT, () => {
    console.log(`🎨 小红书创作工具箱 Server: http://localhost:${PORT}`);
  });
}

module.exports = app;
