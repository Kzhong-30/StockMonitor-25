import type {
  Project,
  CanvasElement,
  TextElement,
  ImageElement,
  CardElement,
  AnimationConfig,
  AnimationDirection,
  TriggerPoint,
  EasingFunction,
} from '../types';
import {
  defaultAnimation,
  createDefaultTextElement,
  createDefaultImageElement,
  createDefaultCardElement,
} from '../types';

const VALID_TYPES = ['text', 'image', 'card'] as const;
const DIRECTION_VALUES: AnimationDirection[] = ['none', 'top', 'bottom', 'left', 'right'];
const TRIGGER_VALUES: TriggerPoint[] = ['20%', '50%', '80%'];
const TEXT_ALIGN_VALUES: TextElement['textAlign'][] = ['left', 'center', 'right'];
const OBJECT_FIT_VALUES: ImageElement['objectFit'][] = ['cover', 'contain', 'fill'];

const EASING_VALUES: EasingFunction[] = [
  'power1.out',
  'power1.in',
  'power1.inOut',
  'power2.out',
  'power2.in',
  'power2.inOut',
  'power3.out',
  'power3.in',
  'power3.inOut',
  'power4.out',
  'power4.in',
  'power4.inOut',
  'back.out',
  'back.in',
  'back.inOut',
  'elastic.out',
  'elastic.in',
  'elastic.inOut',
  'bounce.out',
  'bounce.in',
  'bounce.inOut',
  'expo.out',
  'expo.in',
  'expo.inOut',
  'none',
];

const generateId = () => Math.random().toString(36).substring(2, 11);

const createNewProject = (): Project => ({
  id: generateId(),
  name: '未命名项目',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  canvasHeight: 3000,
  elements: [],
});

const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const isValidType = (type: unknown): type is 'text' | 'image' | 'card' => {
  return VALID_TYPES.includes(type as (typeof VALID_TYPES)[number]);
};

const isValidDirection = (v: unknown): v is AnimationDirection => {
  return DIRECTION_VALUES.includes(v as AnimationDirection);
};

const isValidTrigger = (v: unknown): v is TriggerPoint => {
  return TRIGGER_VALUES.includes(v as TriggerPoint);
};

const isValidEasing = (v: unknown): v is EasingFunction => {
  return EASING_VALUES.includes(v as EasingFunction);
};

const isValidTextAlign = (v: unknown): v is TextElement['textAlign'] => {
  return TEXT_ALIGN_VALUES.includes(v as TextElement['textAlign']);
};

const isValidObjectFit = (v: unknown): v is ImageElement['objectFit'] => {
  return OBJECT_FIT_VALUES.includes(v as ImageElement['objectFit']);
};

const inRange = (v: number, min: number, max: number): boolean => {
  return v >= min && v <= max;
};

export const validateAnimation = (
  anim: unknown,
  fallback: Partial<AnimationConfig> = {}
): AnimationConfig => {
  const source = isObject(anim) ? anim : {};
  const result: AnimationConfig = { ...defaultAnimation, ...fallback };

  if (isValidDirection(source.direction)) {
    result.direction = source.direction;
  }

  const numberFields: (keyof AnimationConfig)[] = [
    'scaleFrom',
    'scaleTo',
    'rotationFrom',
    'rotationTo',
    'opacityFrom',
    'opacityTo',
    'duration',
    'delay',
    'scrubAmount',
  ];
  numberFields.forEach((key) => {
    const val = source[key];
    if (typeof val === 'number' && !isNaN(val)) {
      (result as Record<string, unknown>)[key] = val;
    }
  });

  const stringFields: (keyof AnimationConfig)[] = ['colorFrom', 'colorTo'];
  stringFields.forEach((key) => {
    const val = source[key];
    if (typeof val === 'string') {
      (result as Record<string, unknown>)[key] = val;
    }
  });

  if (typeof source.enableColorChange === 'boolean') {
    result.enableColorChange = source.enableColorChange;
  }

  if (isValidTrigger(source.triggerStart)) {
    result.triggerStart = source.triggerStart;
  }
  if (isValidTrigger(source.triggerEnd)) {
    result.triggerEnd = source.triggerEnd;
  }

  if (isValidEasing(source.easing)) {
    result.easing = source.easing;
  }

  if (typeof source.once === 'boolean') {
    result.once = source.once;
  }
  if (typeof source.scrub === 'boolean') {
    result.scrub = source.scrub;
  }

  return result;
};

export const validateTextElement = (
  base: { id: string; x: number; y: number; width: number; height: number },
  raw: unknown
): TextElement => {
  const defaults = createDefaultTextElement(base.id);
  const source = isObject(raw) ? raw : {};

  const result: TextElement = {
    ...defaults,
    ...base,
    type: 'text',
  };

  if (typeof source.content === 'string') {
    result.content = source.content;
  }

  if (
    typeof source.fontSize === 'number' &&
    !isNaN(source.fontSize) &&
    inRange(source.fontSize, 8, 500)
  ) {
    result.fontSize = source.fontSize;
  }

  if (
    typeof source.fontWeight === 'number' &&
    !isNaN(source.fontWeight) &&
    inRange(source.fontWeight, 100, 900)
  ) {
    result.fontWeight = source.fontWeight;
  }

  if (typeof source.color === 'string') {
    result.color = source.color;
  }

  if (isValidTextAlign(source.textAlign)) {
    result.textAlign = source.textAlign;
  }

  result.animation = validateAnimation(
    source.animation,
    defaults.animation
  );

  return result;
};

export const validateImageElement = (
  base: { id: string; x: number; y: number; width: number; height: number },
  raw: unknown
): ImageElement => {
  const defaults = createDefaultImageElement(base.id);
  const source = isObject(raw) ? raw : {};

  const result: ImageElement = {
    ...defaults,
    ...base,
    type: 'image',
  };

  if (typeof source.src === 'string') {
    result.src = source.src;
  }
  if (typeof source.alt === 'string') {
    result.alt = source.alt;
  }

  if (
    typeof source.borderRadius === 'number' &&
    !isNaN(source.borderRadius) &&
    source.borderRadius >= 0
  ) {
    result.borderRadius = source.borderRadius;
  }

  if (isValidObjectFit(source.objectFit)) {
    result.objectFit = source.objectFit;
  }

  result.animation = validateAnimation(
    source.animation,
    defaults.animation
  );

  return result;
};

export const validateCardElement = (
  base: { id: string; x: number; y: number; width: number; height: number },
  raw: unknown
): CardElement => {
  const defaults = createDefaultCardElement(base.id);
  const source = isObject(raw) ? raw : {};

  const result: CardElement = {
    ...defaults,
    ...base,
    type: 'card',
  };

  const stringFields: (keyof CardElement)[] = [
    'title',
    'content',
    'backgroundColor',
    'titleColor',
    'contentColor',
  ];
  stringFields.forEach((key) => {
    const val = source[key];
    if (typeof val === 'string') {
      (result as Record<string, unknown>)[key] = val;
    }
  });

  if (
    typeof source.borderRadius === 'number' &&
    !isNaN(source.borderRadius) &&
    source.borderRadius >= 0
  ) {
    result.borderRadius = source.borderRadius;
  }

  if (
    typeof source.padding === 'number' &&
    !isNaN(source.padding) &&
    source.padding >= 0
  ) {
    result.padding = source.padding;
  }

  if (typeof source.shadow === 'boolean') {
    result.shadow = source.shadow;
  }

  result.animation = validateAnimation(
    source.animation,
    defaults.animation
  );

  return result;
};

export const validateCanvasElement = (raw: unknown): CanvasElement | null => {
  if (!isObject(raw)) return null;

  const requiredBaseFields = ['id', 'type', 'x', 'y', 'width', 'height'];
  if (!requiredBaseFields.every((f) => f in raw)) return null;

  if (!isValidType(raw.type)) return null;

  if (
    typeof raw.id !== 'string' ||
    typeof raw.x !== 'number' ||
    isNaN(raw.x) ||
    typeof raw.y !== 'number' ||
    isNaN(raw.y) ||
    typeof raw.width !== 'number' ||
    isNaN(raw.width) ||
    typeof raw.height !== 'number' ||
    isNaN(raw.height)
  ) {
    return null;
  }

  const base = {
    id: raw.id,
    x: raw.x,
    y: raw.y,
    width: raw.width,
    height: raw.height,
  };

  switch (raw.type) {
    case 'text':
      return validateTextElement(base, raw);
    case 'image':
      return validateImageElement(base, raw);
    case 'card':
      return validateCardElement(base, raw);
  }
};

export const validateProject = (data: unknown): Project => {
  if (!isObject(data)) return createNewProject();

  const requiredFields = [
    'id',
    'name',
    'createdAt',
    'updatedAt',
    'canvasHeight',
    'elements',
  ];

  if (!requiredFields.every((f) => f in data)) return createNewProject();

  if (
    typeof data.id !== 'string' ||
    typeof data.name !== 'string' ||
    typeof data.createdAt !== 'number' ||
    isNaN(data.createdAt) ||
    typeof data.updatedAt !== 'number' ||
    isNaN(data.updatedAt) ||
    typeof data.canvasHeight !== 'number' ||
    isNaN(data.canvasHeight)
  ) {
    return createNewProject();
  }

  if (!Array.isArray(data.elements)) return createNewProject();

  const validatedElements: CanvasElement[] = [];
  for (const el of data.elements) {
    const validated = validateCanvasElement(el);
    if (validated !== null) {
      validatedElements.push(validated);
    }
  }

  return {
    id: data.id,
    name: data.name,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    canvasHeight: data.canvasHeight,
    elements: validatedElements,
  };
};

export const validateProjectList = (data: unknown): Project[] => {
  if (!Array.isArray(data)) return [];
  return data.map((item) => validateProject(item));
};
