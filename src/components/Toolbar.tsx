import React from 'react';
import { useAppStore } from '../store';
import type { TemplateType } from '../types';
import styles from './Toolbar.module.css';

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
    <div className={styles.tbContainer}>
      <div className={styles.tbHeader}>
        <div className={styles.tbHeaderTitle}>🎬 滚动动画工具</div>
        <div className={styles.tbHeaderSub}>
          GSAP ScrollTrigger
        </div>
      </div>

      <div className={styles.tbSection}>
        <div className={styles.tbSectionTitle}>添加元素</div>
        <div className={styles.tbButtonGrid}>
          <button className={`${styles.tbElementBtn} ${styles.tbElementBtnBlue}`} onClick={() => addElement('text')}>
            <span className={styles.tbElementBtnIcon}>📝</span>
            <span className={styles.tbElementBtnLabel}>文本</span>
          </button>
          <button className={`${styles.tbElementBtn} ${styles.tbElementBtnGreen}`} onClick={() => addElement('image')}>
            <span className={styles.tbElementBtnIcon}>🖼️</span>
            <span className={styles.tbElementBtnLabel}>图片</span>
          </button>
          <button className={`${styles.tbElementBtn} ${styles.tbElementBtnPurple}`} onClick={() => addElement('card')}>
            <span className={styles.tbElementBtnIcon}>🎴</span>
            <span className={styles.tbElementBtnLabel}>卡片</span>
          </button>
        </div>
      </div>

      <div className={styles.tbSection}>
        <div className={styles.tbSectionTitle}>动画模板</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {templates.map((t) => (
            <button
              key={t.type}
              onClick={() => applyTemplate(t.type)}
              className={styles.tbTemplateBtn}
            >
              <span className={styles.tbTemplateBtnIcon}>{t.icon}</span>
              <div className={styles.tbTemplateBtnInfo}>
                <div className={styles.tbTemplateBtnTitle}>{t.name}</div>
                <div className={styles.tbTemplateBtnDesc}>{t.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tbSection}>
        <div className={styles.tbSectionTitle}>画布设置</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label className={styles.tbCanvasLabel}>
            画布高度
            <div className={styles.tbCanvasRow}>
              <input
                type="range"
                min={1000}
                max={10000}
                step={100}
                value={project.canvasHeight}
                onChange={(e) => updateCanvasHeight(Number(e.target.value))}
                className={styles.tbCanvasSlider}
              />
              <input
                type="number"
                value={project.canvasHeight}
                onChange={(e) => updateCanvasHeight(Number(e.target.value) || 1000)}
                className={styles.tbCanvasNumInput}
              />
            </div>
          </label>
          <div className={styles.tbCanvasInfo}>
            元素数量：{project.elements.length}
          </div>
        </div>
      </div>

      <div className={styles.tbBottomSection}>
        <div className={styles.tbSectionTitle}>项目</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button onClick={saveProject} className={styles.tbPrimaryBtn}>
            💾 保存项目
          </button>
          <button onClick={() => setShowProjectManager(true)} className={styles.tbSecondaryBtn}>
            📁 项目管理
          </button>
        </div>
      </div>
    </div>
  );
};
