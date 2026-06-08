import React, { useState } from 'react';
import { useAppStore } from '../store';

export const ProjectManager: React.FC = () => {
  const {
    showProjectManager,
    setShowProjectManager,
    savedProjects,
    loadProject,
    deleteProject,
    newProject,
    project: currentProject,
    updateProjectName,
  } = useAppStore();

  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(currentProject.name);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  if (!showProjectManager) return null;

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      updateProjectName(tempName.trim());
    } else {
      setTempName(currentProject.name);
    }
    setEditingName(false);
  };

  return (
    <div
      style={overlayStyle}
      onClick={() => setShowProjectManager(false)}
    >
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={modalHeaderStyle}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>📁 项目管理</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
              所有项目都保存在本地浏览器中
            </div>
          </div>
          <button
            onClick={() => setShowProjectManager(false)}
            style={closeBtnStyle}
          >
            ✕
          </button>
        </div>

        <div style={currentSectionStyle}>
          <div style={sectionLabelStyle}>⭐ 当前项目</div>
          <div style={currentCardStyle}>
            <div style={{ flex: 1 }}>
              {editingName ? (
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={handleSaveName}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                    if (e.key === 'Escape') {
                      setTempName(currentProject.name);
                      setEditingName(false);
                    }
                  }}
                  autoFocus
                  style={nameInputStyle}
                />
              ) : (
                <div
                  style={projectNameStyle}
                  onClick={() => {
                    setTempName(currentProject.name);
                    setEditingName(true);
                  }}
                >
                  {currentProject.name}
                  <span style={{ fontSize: 11, color: '#94a3b8', marginLeft: 8 }}>✏️ 点击重命名</span>
                </div>
              )}
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 6 }}>
                元素数量：{currentProject.elements.length} · 更新于 {formatDate(currentProject.updatedAt)}
              </div>
            </div>
            <button
              onClick={newProject}
              style={{
                padding: '8px 14px',
                background: '#8b5cf6',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ✨ 新建项目
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 20px' }}>
          <div style={sectionLabelStyle}>💾 已保存的项目 ({savedProjects.length})</div>
          {savedProjects.length === 0 ? (
            <div style={emptyStyle}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>📭</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>还没有保存的项目</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                点击左侧「保存项目」按钮保存当前工作
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {savedProjects
                .sort((a, b) => b.updatedAt - a.updatedAt)
                .map((p) => (
                  <div key={p.id} style={savedCardStyle}>
                    <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => loadProject(p.id)}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>
                        {p.name}
                        {p.id === currentProject.id && (
                          <span style={currentBadgeStyle}>当前</span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                        {p.elements.length} 个元素 · 画布 {p.canvasHeight}px · {formatDate(p.updatedAt)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => loadProject(p.id)}
                        style={actionBtnStyle('#3b82f6')}
                        title="加载项目"
                      >
                        📂 加载
                      </button>
                      {confirmDelete === p.id ? (
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                          <button
                            onClick={() => {
                              deleteProject(p.id);
                              setConfirmDelete(null);
                            }}
                            style={actionBtnStyle('#ef4444')}
                          >
                            确认
                          </button>
                          <button
                            onClick={() => setConfirmDelete(null)}
                            style={actionBtnStyle('#64748b')}
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(p.id)}
                          style={actionBtnStyle('#94a3b8')}
                          title="删除项目"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 10000,
  backdropFilter: 'blur(4px)',
};

const modalStyle: React.CSSProperties = {
  width: 560,
  maxHeight: '80vh',
  background: 'white',
  borderRadius: 16,
  boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

const modalHeaderStyle: React.CSSProperties = {
  padding: '20px 24px',
  borderBottom: '1px solid #e2e8f0',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
};

const closeBtnStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  border: 'none',
  background: '#f1f5f9',
  borderRadius: 8,
  fontSize: 14,
  cursor: 'pointer',
  color: '#64748b',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const currentSectionStyle: React.CSSProperties = {
  padding: '16px 20px',
  background: '#f8fafc',
  borderBottom: '1px solid #e2e8f0',
};

const sectionLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  color: '#64748b',
  textTransform: 'uppercase',
  letterSpacing: 0.5,
  marginBottom: 10,
  marginTop: 4,
};

const currentCardStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: 16,
  background: 'white',
  borderRadius: 12,
  border: '1px solid #e2e8f0',
};

const projectNameStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  color: '#1e293b',
  cursor: 'pointer',
};

const nameInputStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  color: '#1e293b',
  padding: '4px 8px',
  border: '2px solid #3b82f6',
  borderRadius: 6,
  outline: 'none',
  width: '80%',
};

const emptyStyle: React.CSSProperties = {
  padding: 40,
  textAlign: 'center',
  background: '#f8fafc',
  borderRadius: 12,
  marginTop: 8,
};

const savedCardStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: 14,
  background: '#f8fafc',
  borderRadius: 10,
  border: '1px solid #e2e8f0',
  transition: 'border-color 0.15s',
};

const currentBadgeStyle: React.CSSProperties = {
  display: 'inline-block',
  marginLeft: 8,
  padding: '2px 8px',
  background: '#dbeafe',
  color: '#2563eb',
  borderRadius: 10,
  fontSize: 10,
  fontWeight: 700,
};

const actionBtnStyle = (color: string): React.CSSProperties => ({
  padding: '6px 10px',
  background: color,
  color: 'white',
  border: 'none',
  borderRadius: 6,
  fontSize: 11,
  fontWeight: 600,
  cursor: 'pointer',
});
