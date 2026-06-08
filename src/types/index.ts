export type ElementType = 'text' | 'image' | 'card';

export type AnimationDirection = 'none' | 'top' | 'bottom' | 'left' | 'right';

export type TriggerPoint = '20%' | '50%' | '80%';

export type EasingFunction =
  | 'power1.out'
  | 'power1.in'
  | 'power1.inOut'
  | 'power2.out'
  | 'power2.in'
  | 'power2.inOut'
  | 'power3.out'
  | 'power3.in'
  | 'power3.inOut'
  | 'power4.out'
  | 'power4.in'
  | 'power4.inOut'
  | 'back.out'
  | 'back.in'
  | 'back.inOut'
  | 'elastic.out'
  | 'elastic.in'
  | 'elastic.inOut'
  | 'bounce.out'
  | 'bounce.in'
  | 'bounce.inOut'
  | 'expo.out'
  | 'expo.in'
  | 'expo.inOut'
  | 'none';

export interface AnimationConfig {
  direction: AnimationDirection;
  scaleFrom: number;
  scaleTo: number;
  rotationFrom: number;
  rotationTo: number;
  opacityFrom: number;
  opacityTo: number;
  colorFrom: string;
  colorTo: string;
  enableColorChange: boolean;
  triggerStart: TriggerPoint;
  triggerEnd: TriggerPoint;
  duration: number;
  delay: number;
  easing: EasingFunction;
  once: boolean;
  scrub: boolean;
  scrubAmount: number;
}

export interface BaseElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  animation: AnimationConfig;
}

export interface TextElement extends BaseElement {
  type: 'text';
  content: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  textAlign: 'left' | 'center' | 'right';
}

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  alt: string;
  borderRadius: number;
  objectFit: 'cover' | 'contain' | 'fill';
}

export interface CardElement extends BaseElement {
  type: 'card';
  title: string;
  content: string;
  backgroundColor: string;
  borderRadius: number;
  padding: number;
  shadow: boolean;
  titleColor: string;
  contentColor: string;
}

export type CanvasElement = TextElement | ImageElement | CardElement;

export type TemplateType = 'parallax' | 'stickyHeader' | 'progress' | 'splitScreen';

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  canvasHeight: number;
  elements: CanvasElement[];
}

export const defaultAnimation: AnimationConfig = {
  direction: 'bottom',
  scaleFrom: 0,
  scaleTo: 1,
  rotationFrom: 0,
  rotationTo: 0,
  opacityFrom: 0,
  opacityTo: 1,
  colorFrom: '#000000',
  colorTo: '#000000',
  enableColorChange: false,
  triggerStart: '20%',
  triggerEnd: '80%',
  duration: 1,
  delay: 0,
  easing: 'power2.out',
  once: true,
  scrub: false,
  scrubAmount: 1,
};

export const createDefaultTextElement = (id: string): TextElement => ({
  id,
  type: 'text',
  x: 100,
  y: 100,
  width: 400,
  height: 60,
  content: '双击编辑文本',
  fontSize: 32,
  fontWeight: 600,
  color: '#1a1a1a',
  textAlign: 'left',
  animation: { ...defaultAnimation },
});

export const createDefaultImageElement = (id: string): ImageElement => ({
  id,
  type: 'image',
  x: 100,
  y: 200,
  width: 400,
  height: 300,
  src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  alt: '示例图片',
  borderRadius: 8,
  objectFit: 'cover',
  animation: { ...defaultAnimation },
});

export const createDefaultCardElement = (id: string): CardElement => ({
  id,
  type: 'card',
  x: 100,
  y: 200,
  width: 350,
  height: 250,
  title: '卡片标题',
  content: '这是一段卡片描述文字，用于展示卡片组件的内容。',
  backgroundColor: '#ffffff',
  borderRadius: 12,
  padding: 24,
  shadow: true,
  titleColor: '#1a1a1a',
  contentColor: '#666666',
  animation: { ...defaultAnimation },
});
