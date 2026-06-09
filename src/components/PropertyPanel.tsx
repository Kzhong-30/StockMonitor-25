import type { FC } from 'react';
import { useAppStore } from '../store';
import styles from './PropertyPanel.module.css';
import {
  Section,
  NumberField,
  SliderField,
  TextField,
  TextAreaField,
  ColorField,
  SelectField,
  CheckboxField,
  EasingSelectField,
} from './FormFields';
import type {
  AnimationDirection,
  TriggerPoint,
  TextElement,
  ImageElement,
  CardElement,
} from '../types';

const DIRECTIONS: { value: AnimationDirection; label: string; icon: string }[] = [
  { value: 'none', label: '无', icon: '⭕' },
  { value: 'top', label: '从上方', icon: '⬆️' },
  { value: 'bottom', label: '从下方', icon: '⬇️' },
  { value: 'left', label: '从左侧', icon: '⬅️' },
  { value: 'right', label: '从右侧', icon: '➡️' },
];

const TRIGGER_POINTS: { value: TriggerPoint; label: string }[] = [
  { value: '20%', label: '20% (顶部进入)' },
  { value: '50%', label: '50% (中间进入)' },
  { value: '80%', label: '80% (底部进入)' },
];

export const PropertyPanel: FC = () => {
  const {
    project,
    selectedElementId,
    updateElement,
    updateElementAnimation,
  } = useAppStore();

  const element = project.elements.find((el) => el.id === selectedElementId);

  if (!element) {
    return (
      <div className={styles.ppContainer}>
        <div className={styles.ppEmpty}>
          <div className={styles.ppEmptyIcon}>🎯</div>
          <div className={styles.ppEmptyText}>
            选择画布中的元素
            <br />
            以编辑其属性
          </div>
        </div>
      </div>
    );
  }

  const anim = element.animation;

  return (
    <div className={styles.ppContainer}>
      <div className={styles.ppHeader}>
        <div className={styles.ppHeaderTitle}>属性面板</div>
        <div className={styles.ppHeaderSubtitle}>
          {element.type === 'text' && '📝 文本元素'}
          {element.type === 'image' && '🖼️ 图片元素'}
          {element.type === 'card' && '🎴 卡片元素'}
        </div>
      </div>

      <div className={styles.ppScrollArea}>
        <Section title="位置和尺寸">
          <div className={styles.ppTwoCol}>
            <NumberField
              label="X"
              value={element.x}
              onChange={(v) => updateElement(element.id, { x: v })}
            />
            <NumberField
              label="Y"
              value={element.y}
              onChange={(v) => updateElement(element.id, { y: v })}
            />
          </div>
          <div className={styles.ppTwoCol}>
            <NumberField
              label="宽度"
              value={element.width}
              onChange={(v) => updateElement(element.id, { width: v })}
            />
            <NumberField
              label="高度"
              value={element.height}
              onChange={(v) => updateElement(element.id, { height: v })}
            />
          </div>
        </Section>

        {element.type === 'text' && (
          <Section title="文本属性">
            <TextAreaField
              label="内容"
              value={(element as TextElement).content}
              onChange={(v) => updateElement(element.id, { content: v } as Partial<TextElement>)}
            />
            <div className={styles.ppTwoCol}>
              <NumberField
                label="字号"
                value={(element as TextElement).fontSize}
                onChange={(v) => updateElement(element.id, { fontSize: v } as Partial<TextElement>)}
                min={10}
                max={200}
              />
              <NumberField
                label="字重"
                value={(element as TextElement).fontWeight}
                onChange={(v) => updateElement(element.id, { fontWeight: v } as Partial<TextElement>)}
                min={100}
                max={900}
                step={100}
              />
            </div>
            <ColorField
              label="颜色"
              value={(element as TextElement).color}
              onChange={(v) => updateElement(element.id, { color: v } as Partial<TextElement>)}
            />
            <SelectField
              label="对齐"
              value={(element as TextElement).textAlign}
              options={[
                { value: 'left', label: '左对齐' },
                { value: 'center', label: '居中' },
                { value: 'right', label: '右对齐' },
              ]}
              onChange={(v) => updateElement(element.id, { textAlign: v as TextElement['textAlign'] } as Partial<TextElement>)}
            />
          </Section>
        )}

        {element.type === 'image' && (
          <Section title="图片属性">
            <TextField
              label="图片URL"
              value={(element as ImageElement).src}
              onChange={(v) => updateElement(element.id, { src: v } as Partial<ImageElement>)}
            />
            <TextField
              label="Alt文本"
              value={(element as ImageElement).alt}
              onChange={(v) => updateElement(element.id, { alt: v } as Partial<ImageElement>)}
            />
            <NumberField
              label="圆角"
              value={(element as ImageElement).borderRadius}
              onChange={(v) => updateElement(element.id, { borderRadius: v } as Partial<ImageElement>)}
              min={0}
              max={200}
            />
            <SelectField
              label="填充方式"
              value={(element as ImageElement).objectFit}
              options={[
                { value: 'cover', label: 'Cover (覆盖)' },
                { value: 'contain', label: 'Contain (包含)' },
                { value: 'fill', label: 'Fill (拉伸)' },
              ]}
              onChange={(v) => updateElement(element.id, { objectFit: v as ImageElement['objectFit'] } as Partial<ImageElement>)}
            />
          </Section>
        )}

        {element.type === 'card' && (
          <Section title="卡片属性">
            <TextField
              label="标题"
              value={(element as CardElement).title}
              onChange={(v) => updateElement(element.id, { title: v } as Partial<CardElement>)}
            />
            <TextAreaField
              label="内容"
              value={(element as CardElement).content}
              onChange={(v) => updateElement(element.id, { content: v } as Partial<CardElement>)}
            />
            <ColorField
              label="背景色"
              value={(element as CardElement).backgroundColor}
              onChange={(v) => updateElement(element.id, { backgroundColor: v } as Partial<CardElement>)}
            />
            <div className={styles.ppTwoCol}>
              <ColorField
                label="标题色"
                value={(element as CardElement).titleColor}
                onChange={(v) => updateElement(element.id, { titleColor: v } as Partial<CardElement>)}
              />
              <ColorField
                label="内容色"
                value={(element as CardElement).contentColor}
                onChange={(v) => updateElement(element.id, { contentColor: v } as Partial<CardElement>)}
              />
            </div>
            <div className={styles.ppTwoCol}>
              <NumberField
                label="圆角"
                value={(element as CardElement).borderRadius}
                onChange={(v) => updateElement(element.id, { borderRadius: v } as Partial<CardElement>)}
                min={0}
                max={200}
              />
              <NumberField
                label="内边距"
                value={(element as CardElement).padding}
                onChange={(v) => updateElement(element.id, { padding: v } as Partial<CardElement>)}
                min={0}
                max={100}
              />
            </div>
            <CheckboxField
              label="启用阴影"
              checked={(element as CardElement).shadow}
              onChange={(v) => updateElement(element.id, { shadow: v } as Partial<CardElement>)}
            />
          </Section>
        )}

        <Section title="🎬 入场动画">
          <div className={styles.ppAnimationSectionTitle}>入场方向</div>
          <div className={styles.ppDirectionGrid}>
            {DIRECTIONS.map((d) => (
              <button
                key={d.value}
                onClick={() => updateElementAnimation(element.id, { direction: d.value })}
                className={`${styles.ppDirectionBtn} ${anim.direction === d.value ? styles.ppDirectionBtnActive : styles.ppDirectionBtnInactive}`}
                title={d.label}
              >
                <div className={styles.ppDirectionBtnIcon}>{d.icon}</div>
                <div className={styles.ppDirectionBtnLabel}>{d.label}</div>
              </button>
            ))}
          </div>
        </Section>

        <Section title="🔍 缩放动画">
          <div className={styles.ppTwoCol}>
            <SliderField
              label="起始"
              value={anim.scaleFrom}
              onChange={(v) => updateElementAnimation(element.id, { scaleFrom: v })}
              min={0}
              max={2}
              step={0.1}
            />
            <SliderField
              label="结束"
              value={anim.scaleTo}
              onChange={(v) => updateElementAnimation(element.id, { scaleTo: v })}
              min={0}
              max={2}
              step={0.1}
            />
          </div>
        </Section>

        <Section title="🔄 旋转动画">
          <div className={styles.ppTwoCol}>
            <NumberField
              label="起始°"
              value={anim.rotationFrom}
              onChange={(v) => updateElementAnimation(element.id, { rotationFrom: v })}
              min={-720}
              max={720}
            />
            <NumberField
              label="结束°"
              value={anim.rotationTo}
              onChange={(v) => updateElementAnimation(element.id, { rotationTo: v })}
              min={-720}
              max={720}
            />
          </div>
        </Section>

        <Section title="👁️ 透明度">
          <div className={styles.ppTwoCol}>
            <SliderField
              label="起始"
              value={anim.opacityFrom}
              onChange={(v) => updateElementAnimation(element.id, { opacityFrom: v })}
              min={0}
              max={1}
              step={0.1}
            />
            <SliderField
              label="结束"
              value={anim.opacityTo}
              onChange={(v) => updateElementAnimation(element.id, { opacityTo: v })}
              min={0}
              max={1}
              step={0.1}
            />
          </div>
        </Section>

        {element.type === 'text' && (
          <Section title="🎨 颜色动画">
            <CheckboxField
              label="启用颜色变化"
              checked={anim.enableColorChange}
              onChange={(v) => updateElementAnimation(element.id, { enableColorChange: v })}
            />
            {anim.enableColorChange && (
              <div className={styles.ppTwoCol}>
                <ColorField
                  label="起始色"
                  value={anim.colorFrom}
                  onChange={(v) => updateElementAnimation(element.id, { colorFrom: v })}
                />
                <ColorField
                  label="结束色"
                  value={anim.colorTo}
                  onChange={(v) => updateElementAnimation(element.id, { colorTo: v })}
                />
              </div>
            )}
          </Section>
        )}

        <Section title="📍 触发配置">
          <SelectField
            label="触发开始点 (元素进入视口)"
            value={anim.triggerStart}
            options={TRIGGER_POINTS}
            onChange={(v) => updateElementAnimation(element.id, { triggerStart: v as TriggerPoint })}
          />
          <SelectField
            label="触发结束点"
            value={anim.triggerEnd}
            options={TRIGGER_POINTS}
            onChange={(v) => updateElementAnimation(element.id, { triggerEnd: v as TriggerPoint })}
          />
        </Section>

        <Section title="⏱️ 动画时间">
          <div className={styles.ppTwoCol}>
            <SliderField
              label="持续时间 (秒)"
              value={anim.duration}
              onChange={(v) => updateElementAnimation(element.id, { duration: v })}
              min={0.1}
              max={5}
              step={0.1}
            />
            <SliderField
              label="延迟 (秒)"
              value={anim.delay}
              onChange={(v) => updateElementAnimation(element.id, { delay: v })}
              min={0}
              max={3}
              step={0.1}
            />
          </div>
        </Section>

        <Section title="📈 缓动函数">
          <EasingSelectField
            value={anim.easing}
            onChange={(v) => updateElementAnimation(element.id, { easing: v })}
          />
        </Section>

        <Section title="⚙️ 高级选项">
          <CheckboxField
            label="只触发一次"
            checked={anim.once}
            onChange={(v) => updateElementAnimation(element.id, { once: v, scrub: v ? false : anim.scrub })}
          />
          <CheckboxField
            label="跟随滚动 (Scrub)"
            checked={anim.scrub}
            onChange={(v) => updateElementAnimation(element.id, { scrub: v, once: v ? false : anim.once })}
          />
          {anim.scrub && (
            <SliderField
              label="Scrub 强度"
              value={anim.scrubAmount}
              onChange={(v) => updateElementAnimation(element.id, { scrubAmount: v })}
              min={0.5}
              max={5}
              step={0.5}
            />
          )}
        </Section>
      </div>
    </div>
  );
};
