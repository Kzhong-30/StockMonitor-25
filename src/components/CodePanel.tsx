import { useState, useMemo } from 'react';
import type { FC } from 'react';
import { useAppStore } from '../store';
import { generateFullCode, generateElementCode, generateHTMLStructure, generateCSS } from '../utils/codeGenerator';
import type { CanvasElement } from '../types';
import styles from './CodePanel.module.css';

export const CodePanel: FC = () => {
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
    <div className={styles.cpContainer}>
      <div className={styles.cpHeader}>
        <div className={styles.cpHeaderRow}>
          <div>
            <div className={styles.cpHeaderTitle}>代码生成</div>
            <div className={styles.cpHeaderSub}>GSAP ScrollTrigger</div>
          </div>
          <button onClick={handleExportHTML} className={styles.cpExportBtn}>
            📥 导出 HTML
          </button>
        </div>
      </div>

      <div className={styles.cpTabs}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`${styles.cpTabItem} ${activeTab === t.key ? styles.cpTabItemActive : styles.cpTabItemInactive}`}
          >
            <span className={styles.cpTabIcon}>{t.icon}</span>
            <span className={styles.cpTabLabel}>{t.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.cpCodeArea}>
        <div className={styles.cpCodeHeader}>
          <div className={styles.cpDots}>
            <div className={`${styles.cpDot} ${styles.cpDotRed}`} />
            <div className={`${styles.cpDot} ${styles.cpDotYellow}`} />
            <div className={`${styles.cpDot} ${styles.cpDotGreen}`} />
          </div>
          <button
            onClick={() => copyToClipboard(codeContent, activeTab)}
            className={styles.cpCopyBtn}
          >
            {copied === activeTab ? '✅ 已复制' : '📋 复制代码'}
          </button>
        </div>
        <pre className={styles.cpPreCode}>
          <code>{codeContent}</code>
        </pre>
      </div>

      {project.elements.length === 0 && (
        <div className={styles.cpHint}>
          <div className={styles.cpHintIcon}>💡</div>
          <div className={styles.cpHintText}>
            从左侧添加元素到画布
            <br />
            即可自动生成 GSAP 动画代码
          </div>
        </div>
      )}
    </div>
  );
};
