import { create } from 'zustand';
import type {
  CanvasElement,
  AnimationConfig,
  Project,
  TemplateType,
} from '../types';
import {
  createDefaultTextElement,
  createDefaultImageElement,
  createDefaultCardElement,
  defaultAnimation,
} from '../types';
import { validateProject, validateProjectList } from '../utils/validators';

const generateId = () => Math.random().toString(36).substring(2, 11);

const STORAGE_KEY = 'scroll-trigger-projects';
const CURRENT_PROJECT_KEY = 'scroll-trigger-current';
const MAX_HISTORY = 50;

interface SelectedSnapshot {
  elementId: string | null;
}

interface AppState {
  project: Project;
  selectedElementId: string | null;
  isPreviewMode: boolean;
  savedProjects: Project[];
  showProjectManager: boolean;

  past: Project[];
  future: Project[];
  selectedHistory: SelectedSnapshot[];
  futureSelectedHistory: SelectedSnapshot[];
  canUndo: boolean;
  canRedo: boolean;

  setProject: (project: Project) => void;
  setSelectedElementId: (id: string | null) => void;
  setIsPreviewMode: (value: boolean) => void;

  addElement: (type: 'text' | 'image' | 'card') => void;
  updateElement: (id: string, updates: Partial<CanvasElement>) => void;
  updateElementAnimation: (id: string, updates: Partial<AnimationConfig>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;

  updateCanvasHeight: (height: number) => void;
  updateProjectName: (name: string) => void;

  saveProject: () => void;
  loadProject: (id: string) => void;
  deleteProject: (id: string) => void;
  newProject: () => void;
  setShowProjectManager: (value: boolean) => void;
  applyTemplate: (template: TemplateType) => void;
  exportToHTML: () => string;

  undo: () => void;
  redo: () => void;
  _pushHistory: (current: Project, selectedElementId: string | null) => {
    past: Project[];
    future: Project[];
    selectedHistory: SelectedSnapshot[];
    futureSelectedHistory: SelectedSnapshot[];
    canUndo: boolean;
    canRedo: boolean;
  };
}

const createNewProject = (): Project => ({
  id: generateId(),
  name: '未命名项目',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  canvasHeight: 3000,
  elements: [],
});

const loadSavedProjects = (): Project[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? validateProjectList(JSON.parse(data)) : [];
  } catch {
    return validateProjectList([]);
  }
};

const loadCurrentProject = (): Project => {
  let data: string | null = null;
  try {
    data = localStorage.getItem(CURRENT_PROJECT_KEY);
  } catch {
    /* ignore read error */
  }
  if (!data) {
    return createNewProject();
  }
  try {
    const parsed = JSON.parse(data);
    return validateProject(parsed);
  } catch {
    return createNewProject();
  }
};

const deepCloneProject = (project: Project): Project =>
  JSON.parse(JSON.stringify(project));

export const useAppStore = create<AppState>((set, get) => ({
  project: loadCurrentProject(),
  selectedElementId: null,
  isPreviewMode: false,
  savedProjects: loadSavedProjects(),
  showProjectManager: false,

  past: [],
  future: [],
  selectedHistory: [],
  futureSelectedHistory: [],
  canUndo: false,
  canRedo: false,

  _pushHistory: (current: Project, selectedElementId: string | null) => {
    const state = get();
    const newPast = [...state.past, deepCloneProject(current)];
    const newSelectedHistory = [...state.selectedHistory, { elementId: selectedElementId }];
    if (newPast.length > MAX_HISTORY) {
      newPast.splice(0, newPast.length - MAX_HISTORY);
      newSelectedHistory.splice(0, newSelectedHistory.length - MAX_HISTORY);
    }
    return {
      past: newPast,
      future: [],
      selectedHistory: newSelectedHistory,
      futureSelectedHistory: [],
      canUndo: newPast.length > 0,
      canRedo: false,
    };
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0) return;

    const newPast = [...state.past];
    const previous = newPast.pop()!;
    const newSelectedHistory = [...state.selectedHistory];
    const previousSelected = newSelectedHistory.pop()!;

    const newFuture = [deepCloneProject(state.project), ...state.future];
    const newFutureSelectedHistory = [{ elementId: state.selectedElementId }, ...state.futureSelectedHistory];

    const newState = {
      past: newPast,
      future: newFuture,
      selectedHistory: newSelectedHistory,
      futureSelectedHistory: newFutureSelectedHistory,
      project: previous,
      selectedElementId: previousSelected.elementId,
      canUndo: newPast.length > 0,
      canRedo: newFuture.length > 0,
    };
    set(newState);
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(previous));
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return;

    const newFuture = [...state.future];
    const next = newFuture.shift()!;
    const newFutureSelectedHistory = [...state.futureSelectedHistory];
    const nextSelected = newFutureSelectedHistory.shift()!;

    const newPast = [...state.past, deepCloneProject(state.project)];
    const newSelectedHistory = [...state.selectedHistory, { elementId: state.selectedElementId }];

    const newState = {
      past: newPast,
      future: newFuture,
      selectedHistory: newSelectedHistory,
      futureSelectedHistory: newFutureSelectedHistory,
      project: next,
      selectedElementId: nextSelected.elementId,
      canUndo: newPast.length > 0,
      canRedo: newFuture.length > 0,
    };
    set(newState);
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(next));
  },

  setProject: (project) => {
    set({ project });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(project));
  },

  setSelectedElementId: (id) => set({ selectedElementId: id }),
  setIsPreviewMode: (value) => set({ isPreviewMode: value }),
  setShowProjectManager: (value) => set({ showProjectManager: value }),

  addElement: (type) => {
    const { project, selectedElementId: prevSelected } = get();
    const history = get()._pushHistory(project, prevSelected);

    let newElement: CanvasElement;
    const id = generateId();
    const yOffset = project.elements.length * 80;

    switch (type) {
      case 'text':
        newElement = createDefaultTextElement(id);
        break;
      case 'image':
        newElement = createDefaultImageElement(id);
        break;
      case 'card':
        newElement = createDefaultCardElement(id);
        break;
    }
    newElement.y = 100 + yOffset;

    const updatedProject = {
      ...project,
      elements: [...project.elements, newElement],
      updatedAt: Date.now(),
    };
    set({
      ...history,
      project: updatedProject,
      selectedElementId: id,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(updatedProject));
  },

  updateElement: (id, updates) => {
    const { project, selectedElementId: prevSelected } = get();
    const history = get()._pushHistory(project, prevSelected);

    const updatedProject: Project = {
      ...project,
      elements: project.elements.map((el) =>
        el.id === id ? ({ ...el, ...updates } as CanvasElement) : el
      ),
      updatedAt: Date.now(),
    };
    set({
      ...history,
      project: updatedProject,
      selectedElementId: prevSelected,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(updatedProject));
  },

  updateElementAnimation: (id, updates) => {
    const { project, selectedElementId: prevSelected } = get();
    const history = get()._pushHistory(project, prevSelected);

    const updatedProject: Project = {
      ...project,
      elements: project.elements.map((el) =>
        el.id === id
          ? { ...el, animation: { ...el.animation, ...updates } }
          : el
      ),
      updatedAt: Date.now(),
    };
    set({
      ...history,
      project: updatedProject,
      selectedElementId: prevSelected,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(updatedProject));
  },

  deleteElement: (id) => {
    const { project, selectedElementId: prevSelected } = get();
    const history = get()._pushHistory(project, prevSelected);

    const updatedProject = {
      ...project,
      elements: project.elements.filter((el) => el.id !== id),
      updatedAt: Date.now(),
    };
    const newSelectedId = prevSelected === id ? null : prevSelected;
    set({
      ...history,
      project: updatedProject,
      selectedElementId: newSelectedId,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(updatedProject));
  },

  duplicateElement: (id) => {
    const { project, selectedElementId: prevSelected } = get();
    const element = project.elements.find((el) => el.id === id);
    if (!element) return;
    const history = get()._pushHistory(project, prevSelected);

    const newId = generateId();
    const newElement = {
      ...JSON.parse(JSON.stringify(element)),
      id: newId,
      x: element.x + 30,
      y: element.y + 30,
    };

    const updatedProject = {
      ...project,
      elements: [...project.elements, newElement],
      updatedAt: Date.now(),
    };
    set({
      ...history,
      project: updatedProject,
      selectedElementId: newId,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(updatedProject));
  },

  updateCanvasHeight: (height) => {
    const { project, selectedElementId: prevSelected } = get();
    const history = get()._pushHistory(project, prevSelected);

    const updatedProject = { ...project, canvasHeight: height, updatedAt: Date.now() };
    set({
      ...history,
      project: updatedProject,
      selectedElementId: prevSelected,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(updatedProject));
  },

  updateProjectName: (name) => {
    const { project, selectedElementId: prevSelected } = get();
    const history = get()._pushHistory(project, prevSelected);

    const updatedProject = { ...project, name, updatedAt: Date.now() };
    set({
      ...history,
      project: updatedProject,
      selectedElementId: prevSelected,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(updatedProject));
  },

  saveProject: () => {
    const { project, savedProjects } = get();
    const projectToSave = { ...project, updatedAt: Date.now() };
    const existingIndex = savedProjects.findIndex((p) => p.id === project.id);
    let newSavedProjects: Project[];
    if (existingIndex >= 0) {
      newSavedProjects = [...savedProjects];
      newSavedProjects[existingIndex] = projectToSave;
    } else {
      newSavedProjects = [...savedProjects, projectToSave];
    }
    set({ project: projectToSave, savedProjects: newSavedProjects });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedProjects));
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(projectToSave));
  },

  loadProject: (id) => {
    const { savedProjects } = get();
    const project = savedProjects.find((p) => p.id === id);
    if (project) {
      set({ project, selectedElementId: null, showProjectManager: false });
      localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(project));
    }
  },

  deleteProject: (id) => {
    const { savedProjects } = get();
    const newSavedProjects = savedProjects.filter((p) => p.id !== id);
    set({ savedProjects: newSavedProjects });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedProjects));
  },

  newProject: () => {
    const { project, selectedElementId: prevSelected } = get();
    const history = get()._pushHistory(project, prevSelected);

    const newProj = createNewProject();
    set({
      ...history,
      project: newProj,
      selectedElementId: null,
      showProjectManager: false,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(newProj));
  },

  applyTemplate: (template) => {
    const { project, selectedElementId: prevSelected } = get();
    const history = get()._pushHistory(project, prevSelected);

    const newElements: CanvasElement[] = [];

    switch (template) {
      case 'parallax': {
        const bg1 = createDefaultImageElement(generateId());
        bg1.x = 0; bg1.y = 0; bg1.width = 1200; bg1.height = 800;
        bg1.src = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80';
        bg1.animation = { ...defaultAnimation, direction: 'none', scaleFrom: 1, scaleTo: 1, opacityFrom: 1, opacityTo: 1, scrub: true, scrubAmount: 2, triggerStart: '20%', triggerEnd: '80%', duration: 0, once: false };

        const title1 = createDefaultTextElement(generateId());
        title1.x = 100; title1.y = 300; title1.content = '视差滚动效果'; title1.width = 600; title1.height = 100;
        title1.fontSize = 64; title1.color = '#ffffff';
        title1.animation = { ...defaultAnimation, direction: 'bottom', scaleFrom: 1, once: true, duration: 1.2, easing: 'power3.out' };

        const bg2 = createDefaultImageElement(generateId());
        bg2.x = 0; bg2.y = 900; bg2.width = 1200; bg2.height = 700;
        bg2.src = 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=80';
        bg2.animation = { ...defaultAnimation, direction: 'none', scaleFrom: 1, scaleTo: 1, opacityFrom: 1, opacityTo: 1, scrub: true, scrubAmount: 1.5, triggerStart: '20%', triggerEnd: '80%', duration: 0, once: false };

        const title2 = createDefaultTextElement(generateId());
        title2.x = 100; title2.y = 1150; title2.content = '沉浸式体验'; title2.width = 600; title2.height = 80;
        title2.fontSize = 56; title2.color = '#ffffff';
        title2.animation = { ...defaultAnimation, direction: 'left', scaleFrom: 1, once: true, duration: 1, easing: 'power3.out' };

        newElements.push(bg1, title1, bg2, title2);
        break;
      }
      case 'stickyHeader': {
        const header = createDefaultTextElement(generateId());
        header.x = 0; header.y = 0; header.width = 1200; header.height = 120;
        header.content = '固定标题 - 滚动时保持在顶部';
        header.fontSize = 36; header.color = '#1a1a1a'; header.textAlign = 'center';
        header.animation = { ...defaultAnimation, direction: 'none', scaleFrom: 1, opacityFrom: 1, opacityTo: 1, triggerStart: 'top top', triggerEnd: '2000px top', scrub: true, scrubAmount: 1, duration: 0, once: false };

        const content1 = createDefaultCardElement(generateId());
        content1.x = 100; content1.y = 300; content1.width = 500; content1.height = 300;
        content1.animation = { ...defaultAnimation, direction: 'left', duration: 0.8 };

        const content2 = createDefaultCardElement(generateId());
        content2.x = 650; content2.y = 400; content2.width = 500; content2.height = 300;
        content2.animation = { ...defaultAnimation, direction: 'right', duration: 0.8, delay: 0.2 };

        const content3 = createDefaultCardElement(generateId());
        content3.x = 100; content3.y = 800; content3.width = 500; content3.height = 300;
        content3.animation = { ...defaultAnimation, direction: 'left', duration: 0.8 };

        const content4 = createDefaultCardElement(generateId());
        content4.x = 650; content4.y = 900; content4.width = 500; content4.height = 300;
        content4.animation = { ...defaultAnimation, direction: 'right', duration: 0.8, delay: 0.2 };

        newElements.push(header, content1, content2, content3, content4);
        break;
      }
      case 'progress': {
        const title = createDefaultTextElement(generateId());
        title.x = 100; title.y = 100; title.width = 800; title.height = 80;
        title.content = '进度指示器示例'; title.fontSize = 48;
        title.animation = { ...defaultAnimation, direction: 'bottom', duration: 1 };

        const sections = ['准备阶段', '设计阶段', '开发阶段', '测试阶段', '上线阶段'];
        sections.forEach((section, i) => {
          const card = createDefaultCardElement(generateId());
          card.x = 100; card.y = 300 + i * 400; card.width = 600; card.height = 200;
          card.title = `步骤 ${i + 1}`; card.content = section;
          card.animation = { ...defaultAnimation, direction: 'bottom', duration: 0.8, delay: i * 0.1 };
          newElements.push(card);
        });
        break;
      }
      case 'splitScreen': {
        const leftTitle = createDefaultTextElement(generateId());
        leftTitle.x = 50; leftTitle.y = 200; leftTitle.width = 500; leftTitle.height = 80;
        leftTitle.content = '左侧内容'; leftTitle.fontSize = 42;
        leftTitle.animation = { ...defaultAnimation, direction: 'left', duration: 1 };

        const rightImage = createDefaultImageElement(generateId());
        rightImage.x = 650; rightImage.y = 150; rightImage.width = 500; rightImage.height = 400;
        rightImage.animation = { ...defaultAnimation, direction: 'right', duration: 1 };

        const leftImage = createDefaultImageElement(generateId());
        leftImage.x = 50; leftImage.y = 700; leftImage.width = 500; leftImage.height = 400;
        leftImage.src = 'https://images.unsplash.com/photo-1518709268805-4e9040af47ee?w=800&q=80';
        leftImage.animation = { ...defaultAnimation, direction: 'left', duration: 1 };

        const rightTitle = createDefaultTextElement(generateId());
        rightTitle.x = 650; rightTitle.y = 800; rightTitle.width = 500; rightTitle.height = 80;
        rightTitle.content = '交错滚动效果'; rightTitle.fontSize = 42; rightTitle.textAlign = 'right';
        rightTitle.animation = { ...defaultAnimation, direction: 'right', duration: 1 };

        newElements.push(leftTitle, rightImage, leftImage, rightTitle);
        break;
      }
    }

    const newProj: Project = {
      id: generateId(),
      name: `${template} 模板`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      canvasHeight: 3000,
      elements: newElements,
    };
    set({
      ...history,
      project: newProj,
      selectedElementId: null,
    });
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(newProj));
  },

  exportToHTML: () => {
    const { project } = get();
    return generateHTML(project);
  },
}));

const generateHTML = (project: Project): string => {
  let elementsHTML = '';
  let elementsJS = '';
  let elementsCSS = '';

  project.elements.forEach((el) => {
    const anim = el.animation;
    const inlineStyles: string[] = [];
    const cssStyles: string[] = [];

    inlineStyles.push('position: absolute');
    inlineStyles.push(`left: ${el.x}px`);
    inlineStyles.push(`top: ${el.y}px`);
    inlineStyles.push(`width: ${el.width}px`);
    inlineStyles.push(`height: ${el.height}px`);

    const transformParts: string[] = [];
    if (anim.direction === 'top') transformParts.push('translateY(-100px)');
    else if (anim.direction === 'bottom') transformParts.push('translateY(100px)');
    else if (anim.direction === 'left') transformParts.push('translateX(-100px)');
    else if (anim.direction === 'right') transformParts.push('translateX(100px)');
    if (anim.scaleFrom !== 1) transformParts.push(`scale(${anim.scaleFrom})`);
    if (anim.rotationFrom !== 0) transformParts.push(`rotate(${anim.rotationFrom}deg)`);

    if (transformParts.length > 0) {
      cssStyles.push(`transform: ${transformParts.join(' ')}`);
    }

    cssStyles.push(`opacity: ${anim.opacityFrom}`);

    if (el.type === 'text') {
      cssStyles.push(`font-size: ${el.fontSize}px`);
      cssStyles.push(`font-weight: ${el.fontWeight}`);
      cssStyles.push(`color: ${anim.enableColorChange ? anim.colorFrom : el.color}`);
      cssStyles.push(`text-align: ${el.textAlign}`);
      cssStyles.push(`display: flex`);
      cssStyles.push(`align-items: center`);
    } else if (el.type === 'image') {
      cssStyles.push(`border-radius: ${el.borderRadius}px`);
      cssStyles.push(`overflow: hidden`);
    } else if (el.type === 'card') {
      cssStyles.push(`background: ${el.backgroundColor}`);
      cssStyles.push(`border-radius: ${el.borderRadius}px`);
      cssStyles.push(`padding: ${el.padding}px`);
      cssStyles.push(`box-sizing: border-box`);
      if (el.shadow) cssStyles.push(`box-shadow: 0 10px 40px rgba(0,0,0,0.1)`);
    }

    let innerHTML = '';
    if (el.type === 'text') {
      innerHTML = el.content;
    } else if (el.type === 'image') {
      innerHTML = `<img src="${el.src}" alt="${el.alt}" style="width:100%;height:100%;object-fit:${el.objectFit}" />`;
    } else if (el.type === 'card') {
      innerHTML = `<h3 style="margin:0 0 12px 0;color:${el.titleColor};font-size:20px">${el.title}</h3><p style="margin:0;color:${el.contentColor};font-size:14px;line-height:1.6">${el.content}</p>`;
    }

    elementsHTML += `    <div id="el-${el.id}" style="${inlineStyles.join('; ')}">${innerHTML}</div>\n`;

    elementsCSS += `    #el-${el.id} {\n      ${cssStyles.join(';\n      ')};\n    }\n`;

    const toProps: string[] = [];
    if (anim.direction !== 'none') toProps.push(`x: 0, y: 0`);
    if (anim.scaleFrom !== anim.scaleTo) toProps.push(`scale: ${anim.scaleTo}`);
    if (anim.rotationFrom !== anim.rotationTo) toProps.push(`rotation: ${anim.rotationTo}`);
    if (anim.opacityFrom !== anim.opacityTo) toProps.push(`opacity: ${anim.opacityTo}`);
    if (anim.enableColorChange) toProps.push(`color: '${anim.colorTo}'`);
    toProps.push(`duration: ${anim.duration}`);
    if (anim.delay > 0) toProps.push(`delay: ${anim.delay}`);
    toProps.push(`ease: '${anim.easing}'`);

    const scrollTriggerProps: string[] = [];
    scrollTriggerProps.push(`trigger: '#el-${el.id}'`);
    scrollTriggerProps.push(`start: 'top ${anim.triggerStart}'`);
    scrollTriggerProps.push(`end: 'bottom ${anim.triggerEnd}'`);
    if (anim.once) scrollTriggerProps.push(`once: true`);
    if (anim.scrub) scrollTriggerProps.push(`scrub: ${anim.scrubAmount}`);
    scrollTriggerProps.push(`toggleActions: 'play none none reverse'`);

    elementsJS += `
  gsap.to('#el-${el.id}', {
    ${toProps.join(',\n    ')},
    scrollTrigger: {
      ${scrollTriggerProps.join(',\n      ')}
    }
  });
`;
  });

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.name}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%);
      overflow-x: hidden;
    }
    #canvas {
      position: relative;
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      height: ${project.canvasHeight}px;
    }
${elementsCSS}  </style>
</head>
<body>
  <div id="canvas">
${elementsHTML}  </div>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script>
    gsap.registerPlugin(ScrollTrigger);
${elementsJS}
    ScrollTrigger.refresh();
  </script>
</body>
</html>`;
};
