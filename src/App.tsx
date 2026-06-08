import React from 'react';
import { TopBar } from './components/TopBar';
import { Toolbar } from './components/Toolbar';
import { Canvas } from './components/Canvas';
import { PropertyPanel } from './components/PropertyPanel';
import { CodePanel } from './components/CodePanel';
import { ProjectManager } from './components/ProjectManager';
import { useAppStore } from './store';

function App() {
  const { isPreviewMode } = useAppStore();

  return (
    <div style={appStyle}>
      <TopBar />
      <div style={mainStyle}>
        {!isPreviewMode && <Toolbar />}
        <div style={canvasWrapperStyle}>
          <Canvas />
        </div>
        {!isPreviewMode && <PropertyPanel />}
        {!isPreviewMode && <CodePanel />}
      </div>
      <ProjectManager />
    </div>
  );
}

const appStyle: React.CSSProperties = {
  width: '100vw',
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  background: '#f1f5f9',
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
};

const mainStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  overflow: 'hidden',
};

const canvasWrapperStyle: React.CSSProperties = {
  flex: 1,
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
};

export default App;
