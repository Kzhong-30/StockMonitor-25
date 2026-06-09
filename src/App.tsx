import { TopBar } from './components/TopBar';
import { Toolbar } from './components/Toolbar';
import { Canvas } from './components/Canvas';
import { PropertyPanel } from './components/PropertyPanel';
import { CodePanel } from './components/CodePanel';
import { ProjectManager } from './components/ProjectManager';
import { useAppStore } from './store';
import styles from './App.module.css';

function App() {
  const { isPreviewMode } = useAppStore();

  return (
    <div className={styles.appRoot}>
      <TopBar />
      <div className={styles.appMain}>
        {!isPreviewMode && <Toolbar />}
        <div className={styles.appCanvasWrap}>
          <Canvas />
        </div>
        {!isPreviewMode && <PropertyPanel />}
        {!isPreviewMode && <CodePanel />}
      </div>
      <ProjectManager />
    </div>
  );
}

export default App;
