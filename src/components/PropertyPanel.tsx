import React from 'react';
import { useAppStore } from '../store';
import type {
  AnimationDirection,
  TriggerPoint,
  EasingFunction,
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

const EASING_OPTIONS: { value: EasingFunction; label: string }[] = [
  { value: 'power1.out', label: 'Power1 Out (平滑)' },
  { value: 'power1.in', label: 'Power1 In' },
  { value: 'power1.inOut', label: 'Power1 InOut' },
  { value: 'power2.out', label: 'Power2 Out (推荐)' },
  { value: 'power2.in', label: 'Power2 In' },
  { value: 'power2.inOut', label: 'Power2 InOut' },
  { value: 'power3.out', label: 'Power3 Out' },
  { value: 'power3.in', label: 'Power3 In' },
  { value: 'power3.inOut', label: 'Power3 InOut' },
  { value: 'power4.out', label: 'Power4 Out (强)' },
  { value: 'power4.in', label: 'Power4 In' },
  { value: 'power4.inOut', label: 'Power4 InOut' },
  { value: 'back.out', label: 'Back Out (带回弹)' },
  { value: 'back.in', label: 'Back In' },
  { value: 'back.inOut', label: 'Back InOut' },
  { value: 'elastic.out', label: 'Elastic Out (弹性)' },
  { value: 'elastic.in', label: 'Elastic In' },
  { value: 'elastic.inOut', label: 'Elastic InOut' },
  { value: 'bounce.out', label: 'Bounce Out (弹跳)' },
  { value: 'bounce.in', label: 'Bounce In' },
  { value: 'bounce.inOut', label: 'Bounce InOut' },
  { value: 'expo.out', label: 'Expo Out (极快)' },
  { value: 'expo.in', label: 'Expo In' },
  { value: 'expo.inOut', label: 'Expo InOut' },
  { value: 'none', label: '线性 Linear' },
];

export const PropertyPanel: React.FC = () => {
  const {
    project,
    selectedElementId,
    updateElement,
    updateElementAnimation,
  } = useAppStore();

  const element = project.elements.find((el) => el.id === selectedElementId);

  if (!element) {
    return (
      <div style={containerStyle}>
        <div style={emptyStyle}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎯</div>
          <div style={{ fontSize: 14, color: '#64748b', textAlign: 'center' }}>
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
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>属性面板</div>
        <div style={{ fontSize: 11, color: '#94a3b8' }}>
          {element.type === 'text' && '📝 文本元素'}
          {element.type === 'image' && '🖼️ 图片元素'}
          {element.type === 'card' && '🎴 卡片元素'}
        </div>
      </div>

      <div style={scrollAreaStyle}>
        <Section title="位置和尺寸">
          <div style={twoColStyle}>
            <NumInput
              label="X"
              value={element.x}
              onChange={(v) => updateElement(element.id, { x: v })}
            />
            <NumInput
              label="Y"
              value={element.y}
              onChange={(v) => updateElement(element.id, { y: v })}
            />
          </div>
          <div style={twoColStyle}>
            <NumInput
              label="宽度"
              value={element.width}
              onChange={(v) => updateElement(element.id, { width: v })}
            />
            <NumInput
              label="高度"
              value={element.height}
              onChange={(v) => updateElement(element.id, { height: v })}
            />
          </div>
        </Section>

        {element.type === 'text' && (
          <Section title="文本属性">
            <TextAreaInput
              label="内容"
              value={(element as TextElement).content}
              onChange={(v) => updateElement(element.id, { content: v } as Partial<TextElement>)}
            />
            <div style={twoColStyle}>
              <NumInput
                label="字号"
                value={(element as TextElement).fontSize}
                onChange={(v) => updateElement(element.id, { fontSize: v } as Partial<TextElement>)}
                min={10}
                max={200}
              />
              <NumInput
                label="字重"
                value={(element as TextElement).fontWeight}
                onChange={(v) => updateElement(element.id, { fontWeight: v } as Partial<TextElement>)}
                min={100}
                max={900}
                step={100}
              />
            </div>
            <ColorInput
              label="颜色"
              value={(element as TextElement).color}
              onChange={(v) => updateElement(element.id, { color: v } as Partial<TextElement>)}
            />
            <SelectInput
              label="对齐"
              value={(element as TextElement).textAlign}
              options={[
                { value: 'left', label: '左对齐' },
                { value: 'center', label: '居中' },
                { value: 'right', label: '右对齐' },
              ]}
              onChange={(v) => updateElement(element.id, { textAlign: v as any } as Partial<TextElement>)}
            />
          </Section>
        )}

        {element.type === 'image' && (
          <Section title="图片属性">
            <TextInput
              label="图片URL"
              value={(element as ImageElement).src}
              onChange={(v) => updateElement(element.id, { src: v } as Partial<ImageElement>)}
            />
            <TextInput
              label="Alt文本"
              value={(element as ImageElement).alt}
              onChange={(v) => updateElement(element.id, { alt: v } as Partial<ImageElement>)}
            />
            <NumInput
              label="圆角"
              value={(element as ImageElement).borderRadius}
              onChange={(v) => updateElement(element.id, { borderRadius: v } as Partial<ImageElement>)}
              min={0}
              max={200}
            />
            <SelectInput
              label="填充方式"
              value={(element as ImageElement).objectFit}
              options={[
                { value: 'cover', label: 'Cover (覆盖)' },
                { value: 'contain', label: 'Contain (包含)' },
                { value: 'fill', label: 'Fill (拉伸)' },
              ]}
              onChange={(v) => updateElement(element.id, { objectFit: v as any } as Partial<ImageElement>)}
            />
          </Section>
        )}

        {element.type === 'card' && (
          <Section title="卡片属性">
            <TextInput
              label="标题"
              value={(element as CardElement).title}
              onChange={(v) => updateElement(element.id, { title: v } as Partial<CardElement>)}
            />
            <TextAreaInput
              label="内容"
              value={(element as CardElement).content}
              onChange={(v) => updateElement(element.id, { content: v } as Partial<CardElement>)}
            />
            <ColorInput
              label="背景色"
              value={(element as CardElement).backgroundColor}
              onChange={(v) => updateElement(element.id, { backgroundColor: v } as Partial<CardElement>)}
            />
            <div style={twoColStyle}>
              <ColorInput
                label="标题色"
                value={(element as CardElement).titleColor}
                onChange={(v) => updateElement(element.id, { titleColor: v } as Partial<CardElement>)}
              />
              <ColorInput
                label="内容色"
                value={(element as CardElement).contentColor}
                onChange={(v) => updateElement(element.id, { contentColor: v } as Partial<CardElement>)}
              />
            </div>
            <div style={twoColStyle}>
              <NumInput
                label="圆角"
                value={(element as CardElement).borderRadius}
                onChange={(v) => updateElement(element.id, { borderRadius: v } as Partial<CardElement>)}
                min={0}
                max={200}
              />
              <NumInput
                label="内边距"
                value={(element as CardElement).padding}
                onChange={(v) => updateElement(element.id, { padding: v } as Partial<CardElement>)}
                min={0}
                max={100}
              />
            </div>
            <CheckBoxInput
              label="启用阴影"
              checked={(element as CardElement).shadow}
              onChange={(v) => updateElement(element.id, { shadow: v } as Partial<CardElement>)}
            />
          </Section>
        )}

        <Section title="🎬 入场动画">
          <div style={labelStyle}>入场方向</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
            {DIRECTIONS.map((d) => (
              <button
                key={d.value}
                onClick={() => updateElementAnimation(element.id, { direction: d.value })}
                style={{
                  ...directionBtnStyle,
                  background: anim.direction === d.value ? '#3b82f6' : 'white',
                  color: anim.direction === d.value ? 'white' : '#475569',
                  borderColor: anim.direction === d.value ? '#3b82f6' : '#cbd5e1',
                }}
                title={d.label}
              >
                <div style={{ fontSize: 16 }}>{d.icon}</div>
                <div style={{ fontSize: 9, marginTop: 2 }}>{d.label}</div>
              </button>
            ))}
          </div>
        </Section>

        <Section title="🔍 缩放动画">
          <div style={twoColStyle}>
            <SliderInput
              label="起始"
              value={anim.scaleFrom}
              onChange={(v) => updateElementAnimation(element.id, { scaleFrom: v })}
              min={0}
              max={2}
              step={0.1}
            />
            <SliderInput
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
          <div style={twoColStyle}>
            <NumInput
              label="起始°"
              value={anim.rotationFrom}
              onChange={(v) => updateElementAnimation(element.id, { rotationFrom: v })}
              min={-720}
              max={720}
            />
            <NumInput
              label="结束°"
              value={anim.rotationTo}
              onChange={(v) => updateElementAnimation(element.id, { rotationTo: v })}
              min={-720}
              max={720}
            />
          </div>
        </Section>

        <Section title="👁️ 透明度">
          <div style={twoColStyle}>
            <SliderInput
              label="起始"
              value={anim.opacityFrom}
              onChange={(v) => updateElementAnimation(element.id, { opacityFrom: v })}
              min={0}
              max={1}
              step={0.1}
            />
            <SliderInput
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
            <CheckBoxInput
              label="启用颜色变化"
              checked={anim.enableColorChange}
              onChange={(v) => updateElementAnimation(element.id, { enableColorChange: v })}
            />
            {anim.enableColorChange && (
              <div style={twoColStyle}>
                <ColorInput
                  label="起始色"
                  value={anim.colorFrom}
                  onChange={(v) => updateElementAnimation(element.id, { colorFrom: v })}
                />
                <ColorInput
                  label="结束色"
                  value={anim.colorTo}
                  onChange={(v) => updateElementAnimation(element.id, { colorTo: v })}
                />
              </div>
            )}
          </Section>
        )}

        <Section title="📍 触发配置">
          <SelectInput
            label="触发开始点 (元素进入视口)"
            value={anim.triggerStart}
            options={TRIGGER_POINTS}
            onChange={(v) => updateElementAnimation(element.id, { triggerStart: v as TriggerPoint })}
          />
          <SelectInput
            label="触发结束点"
            value={anim.triggerEnd}
            options={TRIGGER_POINTS}
            onChange={(v) => updateElementAnimation(element.id, { triggerEnd: v as TriggerPoint })}
          />
        </Section>

        <Section title="⏱️ 动画时间">
          <div style={twoColStyle}>
            <SliderInput
              label="持续时间 (秒)"
              value={anim.duration}
              onChange={(v) => updateElementAnimation(element.id, { duration: v })}
              min={0.1}
              max={5}
              step={0.1}
            />
            <SliderInput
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
          <SelectInput
            label="Easing"
            value={anim.easing}
            options={EASING_OPTIONS}
            onChange={(v) => updateElementAnimation(element.id, { easing: v as EasingFunction })}
          />
        </Section>

        <Section title="⚙️ 高级选项">
          <CheckBoxInput
            label="只触发一次"
            checked={anim.once}
            onChange={(v) => updateElementAnimation(element.id, { once: v, scrub: v ? false : anim.scrub })}
          />
          <CheckBoxInput
            label="跟随滚动 (Scrub)"
            checked={anim.scrub}
            onChange={(v) => updateElementAnimation(element.id, { scrub: v, once: v ? false : anim.once })}
          />
          {anim.scrub && (
            <SliderInput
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

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={sectionStyle}>
    <div style={sectionTitleStyle}>{title}</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</div>
  </div>
);

interface InputProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

const NumInput: React.FC<InputProps> = ({ label, value, onChange, min, max, step = 1 }) => (
  <label style={labelStyle}>
    {label}
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      min={min}
      max={max}
      step={step}
      style={inputStyle}
    />
  </label>
);

const SliderInput: React.FC<InputProps> = ({ label, value, onChange, min = 0, max = 100, step = 1 }) => (
  <label style={labelStyle}>
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span>{label}</span>
      <span style={{ color: '#3b82f6', fontWeight: 600 }}>{value}</span>
    </div>
    <input
      type="range"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      min={min}
      max={max}
      step={step}
      style={{ width: '100%', cursor: 'pointer' }}
    />
  </label>
);

interface TextInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

const TextInput: React.FC<TextInputProps> = ({ label, value, onChange }) => (
  <label style={labelStyle}>
    {label}
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={inputStyle}
    />
  </label>
);

const TextAreaInput: React.FC<TextInputProps> = ({ label, value, onChange }) => (
  <label style={labelStyle}>
    {label}
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={3}
      style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
    />
  </label>
);

interface ColorInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

const ColorInput: React.FC<ColorInputProps> = ({ label, value, onChange }) => (
  <label style={labelStyle}>
    {label}
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: 36, height: 32, border: '1px solid #cbd5e1', borderRadius: 6, cursor: 'pointer', padding: 2 }}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...inputStyle, flex: 1 }}
      />
    </div>
  </label>
);

interface SelectInputProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}

const SelectInput: React.FC<SelectInputProps> = ({ label, value, options, onChange }) => (
  <label style={labelStyle}>
    {label}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ ...inputStyle, cursor: 'pointer', background: 'white' }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  </label>
);

interface CheckBoxInputProps {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

const CheckBoxInput: React.FC<CheckBoxInputProps> = ({ label, checked, onChange }) => (
  <label
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 13,
      color: '#334155',
      cursor: 'pointer',
      padding: '8px 10px',
      background: '#f8fafc',
      borderRadius: 6,
    }}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      style={{ width: 16, height: 16, cursor: 'pointer' }}
    />
    {label}
  </label>
);

const containerStyle: React.CSSProperties = {
  width: 340,
  height: '100%',
  background: 'white',
  borderRight: '1px solid #e2e8f0',
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
};

const headerStyle: React.CSSProperties = {
  padding: '16px 20px',
  borderBottom: '1px solid #e2e8f0',
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
};

const scrollAreaStyle: React.CSSProperties = {
  flex: 1,
  overflowY: 'auto',
  padding: 16,
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
};

const emptyStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 40,
};

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  padding: 14,
  background: '#fafbfc',
  borderRadius: 10,
  border: '1px solid #f1f5f9',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: '#475569',
  textTransform: 'uppercase',
  letterSpacing: 0.3,
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#475569',
  fontWeight: 500,
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
};

const inputStyle: React.CSSProperties = {
  padding: '8px 10px',
  border: '1px solid #cbd5e1',
  borderRadius: 6,
  fontSize: 13,
  outline: 'none',
  transition: 'border-color 0.15s',
};

const twoColStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 10,
};

const directionBtnStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '8px 4px',
  border: '1px solid',
  borderRadius: 8,
  cursor: 'pointer',
  transition: 'all 0.15s',
  fontSize: 12,
  fontWeight: 500,
};
