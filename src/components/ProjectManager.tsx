import { useState } from 'react';
import type { FC } from 'react';
import { useAppStore } from '../store';
import styles from './ProjectManager.module.css';

export const ProjectManager: FC = () => {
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
      className={styles.pmOverlay}
      onClick={() => setShowProjectManager(false)}
    >
      <div className={styles.pmModal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.pmModalHeader}>
          <div>
            <div className={styles.pmModalTitle}>📁 项目管理</div>
            <div className={styles.pmModalSub}>
              所有项目都保存在本地浏览器中
            </div>
          </div>
          <button
            onClick={() => setShowProjectManager(false)}
            className={styles.pmCloseBtn}
          >
            ✕
          </button>
        </div>

        <div className={styles.pmCurrentSection}>
          <div className={styles.pmSectionLabel}>⭐ 当前项目</div>
          <div className={styles.pmCurrentCard}>
            <div className={styles.pmCurrentLeft}>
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
                  className={styles.pmNameInput}
                />
              ) : (
                <div
                  className={styles.pmNameLink}
                  onClick={() => {
                    setTempName(currentProject.name);
                    setEditingName(true);
                  }}
                >
                  {currentProject.name}
                  <span className={styles.pmNameLinkHint}>✏️ 点击重命名</span>
                </div>
              )}
              <div className={styles.pmMetaText}>
                元素数量：{currentProject.elements.length} · 更新于 {formatDate(currentProject.updatedAt)}
              </div>
            </div>
            <button
              onClick={newProject}
              className={styles.pmNewBtn}
            >
              ✨ 新建项目
            </button>
          </div>
        </div>

        <div className={styles.pmListArea}>
          <div className={styles.pmSectionLabel}>💾 已保存的项目 ({savedProjects.length})</div>
          {savedProjects.length === 0 ? (
            <div className={styles.pmEmpty}>
              <div className={styles.pmEmptyIcon}>📭</div>
              <div className={styles.pmEmptyText}>还没有保存的项目</div>
              <div className={styles.pmEmptyHint}>
                点击左侧「保存项目」按钮保存当前工作
              </div>
            </div>
          ) : (
            <div className={styles.pmList}>
              {savedProjects
                .sort((a, b) => b.updatedAt - a.updatedAt)
                .map((p) => (
                  <div key={p.id} className={styles.pmSavedCard}>
                    <div className={styles.pmSavedCardInfo} onClick={() => loadProject(p.id)}>
                      <div className={styles.pmSavedCardTitle}>
                        {p.name}
                        {p.id === currentProject.id && (
                          <span className={styles.pmCurrentBadge}>当前</span>
                        )}
                      </div>
                      <div className={styles.pmSavedCardMeta}>
                        {p.elements.length} 个元素 · 画布 {p.canvasHeight}px · {formatDate(p.updatedAt)}
                      </div>
                    </div>
                    <div className={styles.pmActions}>
                      <button
                        onClick={() => loadProject(p.id)}
                        className={styles.pmActionBtn}
                        style={{ background: '#3b82f6' }}
                        title="加载项目"
                      >
                        📂 加载
                      </button>
                      {confirmDelete === p.id ? (
                        <div className={styles.pmConfirmRow}>
                          <button
                            onClick={() => {
                              deleteProject(p.id);
                              setConfirmDelete(null);
                            }}
                            className={styles.pmActionBtn}
                            style={{ background: '#ef4444' }}
                          >
                            确认
                          </button>
                          <button
                            onClick={() => setConfirmDelete(null)}
                            className={styles.pmActionBtn}
                            style={{ background: '#64748b' }}
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(p.id)}
                          className={styles.pmActionBtn}
                          style={{ background: '#94a3b8' }}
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
