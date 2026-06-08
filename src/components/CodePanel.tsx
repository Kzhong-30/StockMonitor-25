import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store';
import { generateFullCode, generateElementCode, generateHTMLStructure, generateCSS } from '../utils/codeGenerator';
import type { CanvasElement } from '../types';

export const CodePanel: React.FC = () => {
  const { project, selectedElementId, exportToHTML } = useAppStore();
  const [activeTab, setActiveTab] = useState<'full' | 'element' | 'html' | 'css'>('full');
  const [copied, setCopied] = useState<string | null>(null);

  const selectedElement = project.elements.find((el) => el.id === selectedElementId);

  const codeContent = useMemo(() => {
    switch (activeTab) {
      case 'full':
        return generateFullCode(project);
      case 'element':
        if (!selectedElement) return '// 请选择一个元素查看其动画代码';
        return generateElementCode(selectedElement as CanvasElement);
      case 'html':
        return generateHTMLStructure(project);
      case 'css':
        return project.elements.map((el) => generateCSS(el)).join('\n\n');
      default:
        return '';
    }
  }, [activeTab, project, selectedElement]);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const handleExportHTML = () => {
    const html = exportToHTML();
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name || 'scroll-animation'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { key: 'full', label: '完整 JS', icon: '📜' },
    { key: 'element', label: '选中元素', icon: '🎯' },
    { key: 'html', label: 'HTML 结构', icon: '🌐' },
    { key: 'css', label: 'CSS 样式', icon: '🎨' },
  ] as const;

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>代码生成</div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>GSAP ScrollTrigger</div>
          </div>
          <button onClick={handleExportHTML} style={exportBtnStyle}>
            📥 导出 HTML
          </button>
        </div>
      </div>

      <div style={tabContainerStyle}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            style={{
              ...tabStyle,
              background: activeTab === t.key ? '#e2e8f0' : 'transparent',
              color: activeTab === t.key ? '#1e293b' : '#64748b',
              fontWeight: activeTab === t.key ? 600 : 400,
            }}
          >
            <span>{t.icon}</span>
            <span style={{ fontSize: 11 }}>{t.label}</span>
          </button>
        ))}
      </div>

      <div style={codeAreaContainerStyle}>
        <div style={codeHeaderStyle}>
          <div style={{ display: 'flex', gap: 6 }}>
            <div style={{ ...dotStyle, background: '#ff5f57' }} />
            <div style={{ ...dotStyle, background: '#febc2e' }} />
            <div style={{ ...dotStyle, background: '#28c840' }} />
          </div>
          <button
            onClick={() => copyToClipboard(codeContent, activeTab)}
            style={copyBtnStyle}
          >
            {copied === activeTab ? '✅ 已复制' : '📋 复制代码'}
          </button>
        </div>
        <pre style={codeStyle}>
          <code>{codeContent}</code>
        </pre>
      </div>

      {project.elements.length === 0 && (
        <div style={hintStyle}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>💡</div>
          <div style={{ fontSize: 12, color: '#64748b', textAlign: 'center', lineHeight: 1.6 }}>
            从左侧添加元素到画布
            <br />
            即可自动生成 GSAP 动画代码
          </div>
        </div>
      )}
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  width: 400,
  height: '100%',
  background: '#1e293b',
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
};

const headerStyle: React.CSSProperties = {
  padding: '16px 20px',
  borderBottom: '1px solid #334155',
  background: '#0f172a',
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};

const exportBtnStyle: React.CSSProperties = {
  padding: '8px 14px',
  background: '#10b981',
  color: 'white',
  border: 'none',
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'opacity 0.15s',
};

const tabContainerStyle: React.CSSProperties = {
  display: 'flex',
  padding: '8px 8px 0 8px',
  gap: 4,
  background: '#0f172a',
};

const tabStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '8px 6px',
  border: 'none',
  borderRadius: '8px 8px 0 0',
  cursor: 'pointer',
  fontSize: 12,
  transition: 'all 0.15s',
};

const codeAreaContainerStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  background: '#0f172a',
  overflow: 'hidden',
};

const codeHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 14px',
  background: '#020617',
  borderBottom: '1px solid #1e293b',
};

const dotStyle: React.CSSProperties = {
  width: 12,
  height: 12,
  borderRadius: '50%',
};

const copyBtnStyle: React.CSSProperties = {
  padding: '5px 10px',
  background: 'transparent',
  color: '#94a3b8',
  border: '1px solid #334155',
  borderRadius: 6,
  fontSize: 11,
  cursor: 'pointer',
  transition: 'all 0.15s',
};

const codeStyle: React.CSSProperties = {
  flex: 1,
  margin: 0,
  padding: 16,
  overflowY: 'auto',
  fontSize: 12,
  lineHeight: 1.6,
  color: '#e2e8f0',
  fontFamily: '"SF Mono", "Fira Code", "Cascadia Code", Consolas, monospace',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
};

const hintStyle: React.CSSProperties = {
  padding: 24,
  background: '#020617',
  borderTop: '1px solid #1e293b',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
};
