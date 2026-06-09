import type { FC } from 'react';
import { useAppStore } from '../store';
import styles from './TopBar.module.css';

export const TopBar: FC = () => {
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
    <div className={styles.topContainer}>
      <div className={styles.topLeft}>
        <div className={styles.topLogo}>
          <span className={styles.topLogoIcon}>🎬</span>
          <span className={styles.topLogoText}>ScrollTrigger Studio</span>
        </div>
      </div>

      <div className={styles.topCenter}>
        <div className={styles.topBadge}>
          <span className={styles.topBadgeIcon}>📁</span>
          <span className={styles.topBadgeName}>
            {project.name}
          </span>
          {project.elements.length > 0 && (
            <span className={styles.topBadgeCount}>{project.elements.length} 元素</span>
          )}
        </div>
      </div>

      <div className={styles.topRight}>
        <div className={styles.topModeToggle}>
          <button
            onClick={() => setIsPreviewMode(false)}
            className={`${styles.topModeBtn} ${!isPreviewMode ? styles.topModeBtnActiveEdit : ''}`}
          >
            ✏️ 编辑
          </button>
          <button
            onClick={() => setIsPreviewMode(true)}
            className={`${styles.topModeBtn} ${isPreviewMode ? styles.topModeBtnActivePreview : ''}`}
          >
            👁️ 预览
          </button>
        </div>

        <div className={styles.topDivider} />

        <button onClick={saveProject} className={styles.topIconBtn} title="保存项目 (Ctrl+S)">
          💾
          <span className={styles.topIconBtnLabel}>保存</span>
        </button>

        <button onClick={() => setShowProjectManager(true)} className={styles.topIconBtn} title="项目管理">
          📁
          <span className={styles.topIconBtnLabel}>项目</span>
        </button>

        <button onClick={handleExport} className={styles.topExportBtn} title="导出为完整 HTML">
          📥
          <span className={styles.topIconBtnLabel}>导出HTML</span>
        </button>
      </div>
    </div>
  );
};
