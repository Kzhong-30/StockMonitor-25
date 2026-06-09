import { useEffect, useRef } from 'react';
import type { FC, MouseEvent as ReactMouseEvent, CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { CanvasElement, TextElement, ImageElement, CardElement } from '../types';
import { useAppStore } from '../store';

gsap.registerPlugin(ScrollTrigger);

interface ElementRendererProps {
  element: CanvasElement;
  isPreview: boolean;
}

export const ElementRenderer: FC<ElementRendererProps> = ({ element, isPreview: isPreviewMode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { selectedElementId, setSelectedElementId } = useAppStore();
  const isSelected = selectedElementId === element.id;

  useEffect(() => {
    if (!ref.current) return;

    if (!isPreviewMode) {
      gsap.set(ref.current, { clearProps: 'all' });
      return;
    }

    const ctx = gsap.context(() => {
      const anim = element.animation;
      const fromVars: Record<string, unknown> = {};
      const toVars: Record<string, unknown> = {};

      switch (anim.direction) {
        case 'top': fromVars.y = -100; toVars.y = 0; break;
        case 'bottom': fromVars.y = 100; toVars.y = 0; break;
        case 'left': fromVars.x = -100; toVars.x = 0; break;
        case 'right': fromVars.x = 100; toVars.x = 0; break;
      }

      if (anim.scaleFrom !== 1 || anim.scaleTo !== 1) {
        fromVars.scale = anim.scaleFrom;
        toVars.scale = anim.scaleTo;
      }

      if (anim.rotationFrom !== 0 || anim.rotationTo !== 0) {
        fromVars.rotation = anim.rotationFrom;
        toVars.rotation = anim.rotationTo;
      }

      fromVars.opacity = anim.opacityFrom;
      toVars.opacity = anim.opacityTo;

      if (anim.enableColorChange && element.type === 'text') {
        fromVars.color = anim.colorFrom;
        toVars.color = anim.colorTo;
      }

      toVars.duration = anim.duration;
      if (anim.delay > 0) toVars.delay = anim.delay;
      if (anim.easing !== 'none') toVars.ease = anim.easing;

      const scrollTriggerConfig: ScrollTrigger.Vars = {
        trigger: ref.current,
        start: `top ${anim.triggerStart}`,
        end: `bottom ${anim.triggerEnd}`,
      };

      if (anim.once) scrollTriggerConfig.once = true;
      if (anim.scrub) {
        scrollTriggerConfig.scrub = anim.scrubAmount;
        delete toVars.duration;
      }
      if (!anim.once && !anim.scrub) {
        scrollTriggerConfig.toggleActions = 'play none none reverse';
      }

      gsap.fromTo(ref.current, fromVars, {
        ...toVars,
        scrollTrigger: scrollTriggerConfig,
      });

      ScrollTrigger.refresh();
    }, ref);

    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 0);

    return () => {
      clearTimeout(timer);
      ctx.revert();
      ScrollTrigger.getAll().forEach(st => {
        if (st.trigger === ref.current) st.kill();
      });
    };
  }, [element, element.animation, isPreviewMode]);

  useEffect(() => {
    if (isPreviewMode) {
      document.querySelector('.canvas-container')?.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [isPreviewMode]);

  const handleClick = (e: ReactMouseEvent) => {
    if (!isPreviewMode) {
      e.stopPropagation();
      setSelectedElementId(element.id);
    }
  };

  const baseStyle: CSSProperties = {
    position: 'absolute',
    left: element.x,
    top: element.y,
    width: element.width,
    height: element.height,
    cursor: isPreviewMode ? 'default' : 'move',
    outline: isSelected && !isPreviewMode ? '2px solid #3b82f6' : 'none',
    outlineOffset: '2px',
    borderRadius: element.type === 'image' ? (element as ImageElement).borderRadius : 0,
    boxSizing: 'border-box',
    transition: isPreviewMode ? 'none' : 'outline 0.1s',
    userSelect: isPreviewMode ? 'auto' : 'none',
  };

  const renderContent = () => {
    switch (element.type) {
      case 'text': {
        const textEl = element as TextElement;
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              fontSize: textEl.fontSize,
              fontWeight: textEl.fontWeight,
              color: textEl.color,
              textAlign: textEl.textAlign,
              display: 'flex',
              alignItems: 'center',
              lineHeight: 1.3,
            }}
          >
            {textEl.content}
          </div>
        );
      }
      case 'image': {
        const imgEl = element as ImageElement;
        return (
          <img
            src={imgEl.src}
            alt={imgEl.alt}
            style={{
              width: '100%',
              height: '100%',
              objectFit: imgEl.objectFit,
              borderRadius: imgEl.borderRadius,
              display: 'block',
            }}
            draggable={false}
          />
        );
      }
      case 'card': {
        const cardEl = element as CardElement;
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: cardEl.backgroundColor,
              borderRadius: cardEl.borderRadius,
              padding: cardEl.padding,
              boxSizing: 'border-box',
              boxShadow: cardEl.shadow ? '0 10px 40px rgba(0, 0, 0, 0.1)' : 'none',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <h3 style={{ margin: '0 0 12px 0', color: cardEl.titleColor, fontSize: 20 }}>
              {cardEl.title}
            </h3>
            <p style={{ margin: 0, color: cardEl.contentColor, fontSize: 14, lineHeight: 1.6 }}>
              {cardEl.content}
            </p>
          </div>
        );
      }
    }
  };

  return (
    <div
      ref={ref}
      style={baseStyle}
      onClick={handleClick}
      data-element-id={element.id}
    >
      {renderContent()}
    </div>
  );
};
