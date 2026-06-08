import type { CanvasElement, Project, AnimationDirection } from '../types';

const getDirectionOffset = (direction: AnimationDirection): string => {
  switch (direction) {
    case 'top': return 'y: -100';
    case 'bottom': return 'y: 100';
    case 'left': return 'x: -100';
    case 'right': return 'x: 100';
    default: return '';
  }
};

export const generateElementCode = (element: CanvasElement): string => {
  const anim = element.animation;
  const fromProps: string[] = [];
  const toProps: string[] = [];

  const dirOffset = getDirectionOffset(anim.direction);
  if (dirOffset) {
    fromProps.push(dirOffset);
    toProps.push('x: 0, y: 0');
  }

  if (anim.scaleFrom !== 1 || anim.scaleTo !== 1) {
    fromProps.push(`scale: ${anim.scaleFrom}`);
    toProps.push(`scale: ${anim.scaleTo}`);
  }

  if (anim.rotationFrom !== 0 || anim.rotationTo !== 0) {
    fromProps.push(`rotation: ${anim.rotationFrom}`);
    toProps.push(`rotation: ${anim.rotationTo}`);
  }

  if (anim.opacityFrom !== 1 || anim.opacityTo !== 1) {
    fromProps.push(`opacity: ${anim.opacityFrom}`);
    toProps.push(`opacity: ${anim.opacityTo}`);
  }

  if (anim.enableColorChange) {
    fromProps.push(`color: '${anim.colorFrom}'`);
    toProps.push(`color: '${anim.colorTo}'`);
  }

  toProps.push(`duration: ${anim.duration}`);
  if (anim.delay > 0) toProps.push(`delay: ${anim.delay}`);
  if (anim.easing !== 'none') toProps.push(`ease: '${anim.easing}'`);

  const scrollTriggerProps: string[] = [];
  scrollTriggerProps.push(`trigger: '#el-${element.id}'`);
  scrollTriggerProps.push(`start: 'top ${anim.triggerStart}'`);
  scrollTriggerProps.push(`end: 'bottom ${anim.triggerEnd}'`);
  if (anim.once) scrollTriggerProps.push(`once: true`);
  if (anim.scrub) scrollTriggerProps.push(`scrub: ${anim.scrubAmount}`);
  if (!anim.once) scrollTriggerProps.push(`toggleActions: 'play none none reverse'`);

  const fromStr = fromProps.length > 0 ? `\n    from: { ${fromProps.join(', ')} },` : '';

  return `// 元素 #el-${element.id} (${element.type})
gsap.fromTo('#el-${element.id}', {${fromStr}
    to: { ${toProps.join(', ')} },
    scrollTrigger: {
      ${scrollTriggerProps.join(',\n      ')}
    }
  });`;
};

export const generateFullCode = (project: Project): string => {
  const imports = `import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);`;

  const elementCodes = project.elements
    .map((el) => generateElementCode(el))
    .join('\n\n');

  const init = `\n// 初始化
ScrollTrigger.refresh();`;

  return `${imports}\n\n${elementCodes}${init}`;
};

export const generateCSS = (element: CanvasElement): string => {
  const styles: string[] = [];
  styles.push(`#el-${element.id} {`);
  styles.push(`  position: absolute;`);
  styles.push(`  left: ${element.x}px;`);
  styles.push(`  top: ${element.y}px;`);
  styles.push(`  width: ${element.width}px;`);
  styles.push(`  height: ${element.height}px;`);

  if (element.type === 'text') {
    styles.push(`  font-size: ${element.fontSize}px;`);
    styles.push(`  font-weight: ${element.fontWeight};`);
    styles.push(`  color: ${element.color};`);
    styles.push(`  text-align: ${element.textAlign};`);
    styles.push(`  display: flex;`);
    styles.push(`  align-items: center;`);
  } else if (element.type === 'image') {
    styles.push(`  border-radius: ${element.borderRadius}px;`);
    styles.push(`  overflow: hidden;`);
  } else if (element.type === 'card') {
    styles.push(`  background: ${element.backgroundColor};`);
    styles.push(`  border-radius: ${element.borderRadius}px;`);
    styles.push(`  padding: ${element.padding}px;`);
    styles.push(`  box-sizing: border-box;`);
    if (element.shadow) styles.push(`  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);`);
  }

  styles.push(`}`);
  return styles.join('\n');
};

export const generateHTMLStructure = (project: Project): string => {
  let html = `<div id="canvas" style="position: relative; width: 100%; max-width: 1200px; margin: 0 auto; height: ${project.canvasHeight}px;">\n`;

  project.elements.forEach((el) => {
    const extraStyles: string[] = [];

    if (el.type === 'text') {
      extraStyles.push(`font-size: ${el.fontSize}px`);
      extraStyles.push(`font-weight: ${el.fontWeight}`);
      extraStyles.push(`color: ${el.color}`);
      extraStyles.push(`text-align: ${el.textAlign}`);
      extraStyles.push(`display: flex`);
      extraStyles.push(`align-items: center`);
    } else if (el.type === 'image') {
      extraStyles.push(`border-radius: ${el.borderRadius}px`);
      extraStyles.push(`overflow: hidden`);
    } else if (el.type === 'card') {
      extraStyles.push(`background: ${el.backgroundColor}`);
      extraStyles.push(`border-radius: ${el.borderRadius}px`);
      extraStyles.push(`padding: ${el.padding}px`);
      extraStyles.push(`box-sizing: border-box`);
      if (el.shadow) extraStyles.push(`box-shadow: 0 10px 40px rgba(0,0,0,0.1)`);
    }

    const styleStr = `position: absolute; left: ${el.x}px; top: ${el.y}px; width: ${el.width}px; height: ${el.height}px; ${extraStyles.join('; ')}`;

    let innerHTML = '';
    if (el.type === 'text') {
      innerHTML = el.content;
    } else if (el.type === 'image') {
      innerHTML = `<img src="${el.src}" alt="${el.alt}" style="width:100%;height:100%;object-fit:${el.objectFit}" />`;
    } else if (el.type === 'card') {
      innerHTML = `<h3 style="margin:0 0 12px 0;color:${el.titleColor};font-size:20px">${el.title}</h3><p style="margin:0;color:${el.contentColor};font-size:14px;line-height:1.6">${el.content}</p>`;
    }

    html += `  <div id="el-${el.id}" style="${styleStr}">${innerHTML}</div>\n`;
  });

  html += `</div>`;
  return html;
};
