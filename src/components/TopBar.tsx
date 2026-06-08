import React from 'react';
import { useAppStore } from '../store';

export const TopBar: React.FC = () => {
  const { project, isPreviewMode, setIsPreviewMode, saveProject, setShowProjectManager, exportToHTML } = useAppStore();

  const handleExport = () => {
    const html = exportToHTML();
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name || 'scroll-animation'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={containerStyle}>
      <div style={leftStyle}>
        <div style={logoStyle}>
          <span style={{ fontSize: 22 }}>🎬</span>
          <span style={logoTextStyle}>ScrollTrigger Studio</span>
        </div>
      </div>

      <div style={centerStyle}>
        <div style={projectNameBadgeStyle}>
          <span style={{ color: '#94a3b8', fontSize: 12 }}>📁</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#334155', marginLeft: 6 }}>
            {project.name}
          </span>
          {project.elements.length > 0 && (
            <span style={elementCountStyle}>{project.elements.length} 元素</span>
          )}
        </div>
      </div>

      <div style={rightStyle}>
        <div style={modeToggleStyle}>
          <button
            onClick={() => setIsPreviewMode(false)}
            style={{
              ...modeBtnStyle,
              background: !isPreviewMode ? '#3b82f6' : 'transparent',
              color: !isPreviewMode ? 'white' : '#64748b',
            }}
          >
            ✏️ 编辑
          </button>
          <button
            onClick={() => setIsPreviewMode(true)}
            style={{
              ...modeBtnStyle,
              background: isPreviewMode ? '#10b981' : 'transparent',
              color: isPreviewMode ? 'white' : '#64748b',
            }}
          >
            👁️ 预览
          </button>
        </div>

        <div style={dividerStyle} />

        <button onClick={saveProject} style={iconBtnStyle} title="保存项目 (Ctrl+S)">
          💾
          <span style={btnLabelStyle}>保存</span>
        </button>

        <button onClick={() => setShowProjectManager(true)} style={iconBtnStyle} title="项目管理">
          📁
          <span style={btnLabelStyle}>项目</span>
        </button>

        <button onClick={handleExport} style={exportBtnStyle} title="导出为完整 HTML">
          📥
          <span style={btnLabelStyle}>导出HTML</span>
        </button>
      </div>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  height: 56,
  background: 'white',
  borderBottom: '1px solid #e2e8f0',
  display: 'flex',
  alignItems: 'center',
  padding: '0 20px',
  gap: 20,
  flexShrink: 0,
};

const leftStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
};

const logoStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const logoTextStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 800,
  background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

const centerStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  justifyContent: 'center',
};

const projectNameBadgeStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: '6px 14px',
  background: '#f8fafc',
  borderRadius: 20,
  border: '1px solid #e2e8f0',
};

const elementCountStyle: React.CSSProperties = {
  marginLeft: 10,
  padding: '2px 8px',
  background: '#e2e8f0',
  color: '#475569',
  borderRadius: 10,
  fontSize: 10,
  fontWeight: 600,
};

const rightStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexShrink: 0,
};

const modeToggleStyle: React.CSSProperties = {
  display: 'flex',
  background: '#f1f5f9',
  borderRadius: 8,
  padding: 3,
  gap: 2,
};

const modeBtnStyle: React.CSSProperties = {
  padding: '6px 14px',
  border: 'none',
  borderRadius: 6,
  fontSize: 12,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.15s',
};

const dividerStyle: React.CSSProperties = {
  width: 1,
  height: 28,
  background: '#e2e8f0',
  margin: '0 4px',
};

const iconBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 12px',
  background: 'transparent',
  border: '1px solid transparent',
  borderRadius: 8,
  fontSize: 14,
  cursor: 'pointer',
  color: '#475569',
  transition: 'all 0.15s',
};

const btnLabelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 500,
};

const exportBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 14px',
  background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
  border: 'none',
  borderRadius: 8,
  fontSize: 14,
  cursor: 'pointer',
  color: 'white',
  fontWeight: 600,
  boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
  transition: 'transform 0.15s',
};
