import React from 'react';
import { useAppStore } from '../store';
import type { TemplateType } from '../types';

interface ToolbarProps {}

export const Toolbar: React.FC<ToolbarProps> = () => {
  const {
    addElement,
    applyTemplate,
    saveProject,
    setShowProjectManager,
    project,
    updateCanvasHeight,
  } = useAppStore();

  const templates: { type: TemplateType; name: string; icon: string; desc: string }[] = [
    { type: 'parallax', name: '视差滚动', icon: '🏔️', desc: '多层背景视差效果' },
    { type: 'stickyHeader', name: '固定标题', icon: '📌', desc: '滚动时固定在顶部' },
    { type: 'progress', name: '进度指示器', icon: '📊', desc: '分步骤滚动展示' },
    { type: 'splitScreen', name: '分屏滚动', icon: '📱', desc: '左右交错滚动' },
  ];

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>🎬 滚动动画工具</div>
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
          GSAP ScrollTrigger
        </div>
      </div>

      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>添加元素</div>
        <div style={buttonGridStyle}>
          <button style={elementBtnStyle('#3b82f6')} onClick={() => addElement('text')}>
            <span style={{ fontSize: 22 }}>📝</span>
            <span style={btnLabelStyle}>文本</span>
          </button>
          <button style={elementBtnStyle('#10b981')} onClick={() => addElement('image')}>
            <span style={{ fontSize: 22 }}>🖼️</span>
            <span style={btnLabelStyle}>图片</span>
          </button>
          <button style={elementBtnStyle('#8b5cf6')} onClick={() => addElement('card')}>
            <span style={{ fontSize: 22 }}>🎴</span>
            <span style={btnLabelStyle}>卡片</span>
          </button>
        </div>
      </div>

      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>动画模板</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {templates.map((t) => (
            <button
              key={t.type}
              onClick={() => applyTemplate(t.type)}
              style={templateBtnStyle}
            >
              <span style={{ fontSize: 20 }}>{t.icon}</span>
              <div style={{ textAlign: 'left', flex: 1, marginLeft: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#1e293b' }}>{t.name}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{t.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>画布设置</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={labelStyle}>
            画布高度
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="range"
                min={1000}
                max={10000}
                step={100}
                value={project.canvasHeight}
                onChange={(e) => updateCanvasHeight(Number(e.target.value))}
                style={{ flex: 1, cursor: 'pointer' }}
              />
              <input
                type="number"
                value={project.canvasHeight}
                onChange={(e) => updateCanvasHeight(Number(e.target.value) || 1000)}
                style={numInputStyle}
              />
            </div>
          </label>
          <div style={{ fontSize: 11, color: '#94a3b8' }}>
            元素数量：{project.elements.length}
          </div>
        </div>
      </div>

      <div style={{ ...sectionStyle, marginTop: 'auto' }}>
        <div style={sectionTitleStyle}>项目</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button onClick={saveProject} style={primaryBtnStyle('#3b82f6')}>
            💾 保存项目
          </button>
          <button onClick={() => setShowProjectManager(true)} style={secondaryBtnStyle}>
            📁 项目管理
          </button>
        </div>
      </div>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  width: 260,
  height: '100%',
  background: '#f8fafc',
  borderRight: '1px solid #e2e8f0',
  display: 'flex',
  flexDirection: 'column',
  padding: 16,
  overflowY: 'auto',
  gap: 20,
  flexShrink: 0,
};

const headerStyle: React.CSSProperties = {
  paddingBottom: 16,
  borderBottom: '1px solid #e2e8f0',
};

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: '#475569',
  textTransform: 'uppercase',
  letterSpacing: 0.5,
};

const buttonGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 8,
};

const elementBtnStyle = (color: string): React.CSSProperties => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 4,
  padding: '12px 8px',
  border: `1px solid ${color}33`,
  background: `${color}11`,
  borderRadius: 10,
  cursor: 'pointer',
  transition: 'all 0.15s',
});

const btnLabelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#334155',
};

const templateBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: '10px 12px',
  border: '1px solid #e2e8f0',
  background: 'white',
  borderRadius: 10,
  cursor: 'pointer',
  transition: 'all 0.15s',
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#475569',
  fontWeight: 500,
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
};

const numInputStyle: React.CSSProperties = {
  width: 60,
  padding: '4px 8px',
  border: '1px solid #cbd5e1',
  borderRadius: 6,
  fontSize: 12,
  outline: 'none',
};

const primaryBtnStyle = (color: string): React.CSSProperties => ({
  padding: '10px 16px',
  background: color,
  color: 'white',
  border: 'none',
  borderRadius: 8,
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'opacity 0.15s',
});

const secondaryBtnStyle: React.CSSProperties = {
  padding: '10px 16px',
  background: 'white',
  color: '#475569',
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
};
