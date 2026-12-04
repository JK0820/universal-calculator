import { useCallback, useEffect, useMemo, useState } from 'react';
import { registerAllCalculators } from './features';
import { getCalculator, listCalculators } from './core/registry';
import { CATEGORIES, type CalculationResult, type CategoryId } from './core/types';
import { FieldRenderer } from './components/FieldRenderer';
import { ResultRenderer } from './components/ResultRenderer';

registerAllCalculators();

type MobileTab = 'home' | 'category' | 'calculate' | 'result';

const CALC_ICONS: Record<string, string> = {
  mortgage: '🏠', loan: '💳', pension: '🌴', tax: '🧮', 'social-insurance': '🛡️',
  compound: '📈', fire: '🔥', inflation: '📉', roi: '💰',
  'deposit-interest': '🏦', 'credit-installment': '💸', vat: '🧾',
  bmi: '💪', 'body-fat': '🏃', tdee: '🍽️',
  'ideal-weight': '⚖️', 'due-date': '🤰', menstrual: '🌸',
  'calorie-burn': '🔥', 'sleep-cycle': '😴', 'water-intake': '💧', 'blood-pressure': '❤️',
  quadratic: '∑', geometry: '📏', trigonometry: '📡', ellipse: '⚪', sequence: '🔢',
  physics: '⚙️', statistics: '📊', permutation: '🎲', 'gcd-lcm': '🔗',
  'triangle-solver': '△', sector: '🥧',
  'exchange-rate': '💱', 'rmb-uppercase': '¥', kinship: '👨‍👩‍👧',
  'age-calculator': '🎂', 'fuel-consumption': '⛽', discount: '🏷️',
  'date-calculator': '📅', 'unit-converter': '📐', 'base-converter': '🔢', percent: '%',
};

const CATEGORY_ICONS: Record<string, string> = {
  finance: '💰', math: '📐', daily: '🧧', health: '💚', utility: '🧰',
};

const CATEGORY_SHORT: Record<CategoryId, string> = {
  finance: '金融', math: '学科', daily: '日常', health: '健康', utility: '工具',
};

const FAVORITES = ['mortgage', 'tax', 'discount', 'tdee', 'deposit-interest', 'kinship', 'age-calculator', 'unit-converter'];

function friendlyMessage(message: string): string {
  if (message.includes('Expected number')) return '请输入有效数字';
  if (message.includes('Expected string')) return '请输入有效内容';
  if (message.includes('less than or equal')) return '数值超出允许范围';
  if (message.includes('greater than or equal')) return '数值低于允许范围';
  if (message.includes('Invalid enum')) return '请选择有效选项';
  return message;
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return '夜深了';
  if (hour < 11) return '早上好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  return '晚上好';
}

export default function App() {
  const calculators = useMemo(() => listCalculators(), []);
  const [selectedId, setSelectedId] = useState(calculators[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState('');
  const [mobileTab, setMobileTab] = useState<MobileTab>('home');
  const [categoryTab, setCategoryTab] = useState<CategoryId>('finance');

  const calculator = getCalculator(selectedId) ?? calculators[0];

  const compute = useCallback((id: string, input: Record<string, unknown>, switchTab = false) => {
    const target = getCalculator(id);
    if (!target) return;
    const parsed = target.schema.safeParse(input);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const key = String(issue.path[0] ?? '');
      const fields = typeof target.fields === 'function' ? target.fields(input) : target.fields;
      const label = fields.find((field) => field.key === key)?.label ?? key;
      setError(`${label}：${friendlyMessage(issue.message)}`);
      setResult(null);
      if (switchTab) setMobileTab('calculate');
      return;
    }
    try {
      setResult(target.calculate(parsed.data));
      setError('');
      if (switchTab) setMobileTab('result');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '计算失败，请检查输入');
      setResult(null);
      if (switchTab) setMobileTab('calculate');
    }
  }, []);

  useEffect(() => {
    if (!calculator) return;
    const defaults = { ...calculator.defaults };
    setValues(defaults);
    compute(calculator.id, defaults);
  }, [calculator, compute]);

  const grouped = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return CATEGORIES.map((category) => {
      const categoryMatched = Boolean(keyword)
        && (category.name.toLowerCase().includes(keyword)
          || category.description.toLowerCase().includes(keyword));
      return {
        ...category,
        items: calculators.filter((item) =>
          item.category === category.id
          && (!keyword
            || categoryMatched
            || item.name.toLowerCase().includes(keyword)
            || item.description.toLowerCase().includes(keyword))),
      };
    }).filter((category) => category.items.length > 0)
      .filter((category) => Boolean(keyword) || category.id === categoryTab);
  }, [calculators, search, categoryTab]);

  const openCategory = (id: CategoryId) => {
    setCategoryTab(id);
    setSearch('');
    setMobileTab('category');
  };

  if (!calculator) {
    return <div className="p-8 text-slate-600">暂无可用计算器</div>;
  }

  const fields = typeof calculator.fields === 'function'
    ? calculator.fields(values)
    : calculator.fields;

  const handleFieldChange = (key: string, value: string | number) => {
    setValues((previous) => ({ ...previous, [key]: value }));
  };

  const selectCalculator = (id: string) => {
    setSelectedId(id);
    setMobileTab('calculate');
  };

  const runCalculation = () => compute(calculator.id, values, true);

  /** 输入数值时实时代入公式显示 */
  const livePreview = useMemo(() => {
    if (!calculator) return null;
    const parsed = calculator.schema.safeParse(values);
    if (!parsed.success) return null;
    try {
      const preview = calculator.calculate(parsed.data);
      return { formula: preview.formula, substituted: preview.substituted };
    } catch {
      return null;
    }
  }, [calculator, values]);

  const resetValues = () => {
    const defaults = { ...calculator.defaults };
    setValues(defaults);
    compute(calculator.id, defaults, true);
  };

  const iconFor = (id: string) => CALC_ICONS[id] ?? '🧮';

  const searchInput = (
    <div className="glass flex items-center gap-2 px-4 py-3">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-[#7d8f8b]">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        className="min-w-0 flex-1 bg-transparent text-sm text-[#23413c] outline-none placeholder:text-[#93a5a0]"
        placeholder="搜索计算器，如「房贷」「个税」"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {search ? (
        <button type="button" onClick={() => setSearch('')} className="text-sm text-[#93a5a0]" aria-label="清空搜索">✕</button>
      ) : null}
    </div>
  );

  const renderNav = (onSelect: (id: string) => void) => (
    <nav className="space-y-4">
      {grouped.map((category) => (
        <div key={category.id}>
          <div className="mb-2 flex items-center gap-2 px-1 text-sm font-medium text-[#1d3a35]">
            <span>{CATEGORY_ICONS[category.id] ?? '📦'}</span>
            <span>{category.name}</span>
            <span className="small">{category.items.length}</span>
          </div>
          <div className="space-y-2">
            {category.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`glass glass-hover flex w-full items-center gap-3 px-3.5 py-3 text-left ${
                  item.id === calculator.id ? '!bg-[rgba(79,179,164,0.14)]' : ''
                }`}
              >
                <span className="text-xl">{iconFor(item.id)}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-medium ${item.id === calculator.id ? 'text-[#3e9e90]' : 'text-[#1d3a35]'}`}>{item.name}</span>
                  <span className="small block truncate">{item.description}</span>
                </span>
                <span className="text-[#4fb3a4]">›</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      {grouped.length === 0 ? (
        <div className="glass p-8 text-center text-sm text-[#7d8f8b]">没有匹配的计算器，换个关键词试试</div>
      ) : null}
    </nav>
  );

  const homePage = (
    <div className="space-y-1">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-full gradient-brand" />
          <div>
            <div className="h1">{greeting()}，算点什么？</div>
            <div className="muted">万用计算器 · {calculators.length} 项工具</div>
          </div>
        </div>
        <span className="glass px-3 py-1.5 text-xs text-[#3e9e90]">开源 · MIT</span>
      </div>

      {searchInput}

      <div className="section-title">常用工具<span className="more" onClick={() => openCategory(categoryTab)}>全部 ›</span></div>
      <div className="grid grid-cols-2 gap-3">
        {FAVORITES.map((id) => {
          const item = calculators.find((c) => c.id === id);
          if (!item) return null;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectCalculator(id)}
              className="glass glass-hover p-4 text-left"
            >
              <div className="mb-2 text-2xl">{iconFor(id)}</div>
              <div className="text-sm font-medium text-[#1d3a35]">{item.name}</div>
              <div className="small mt-0.5 truncate">{item.description}</div>
            </button>
          );
        })}
      </div>

      <div className="section-title">按类目浏览</div>
      <div className="space-y-3">
        {CATEGORIES.map((category) => {
          const items = calculators.filter((c) => c.category === category.id);
          if (!items.length) return null;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => openCategory(category.id)}
              className="glass glass-hover flex w-full items-center gap-3 px-4 py-3.5 text-left"
            >
              <span className="text-2xl">{CATEGORY_ICONS[category.id] ?? '📦'}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-[#1d3a35]">{category.name}</span>
                <span className="small block truncate">{category.description}</span>
              </span>
              <span className="text-xs text-[#4fb3a4]">{items.length} 项 ›</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const categoryPage = (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => openCategory(category.id)}
            className={`glass whitespace-nowrap px-3.5 py-2 text-xs ${
              category.id === categoryTab && !search
                ? '!bg-[rgba(79,179,164,0.16)] font-medium text-[#3e9e90]'
                : 'text-[#5b6f6a]'
            }`}
          >
            {CATEGORY_ICONS[category.id]} {category.name}
          </button>
        ))}
      </div>
      <div>
        <div className="h2">{CATEGORIES.find((c) => c.id === categoryTab)?.name}</div>
        <div className="muted">
          {CATEGORIES.find((c) => c.id === categoryTab)?.description} · {calculators.filter((c) => c.category === categoryTab).length} 项
        </div>
      </div>
      {searchInput}
      {renderNav(selectCalculator)}
    </div>
  );

  const titleCard = (
    <div className="glass p-5">
      <div className="flex items-center gap-3">
        <span className="text-3xl">{iconFor(calculator.id)}</span>
        <div>
          <h2 className="text-lg font-medium text-[#1d3a35]">{calculator.name}</h2>
          <p className="small mt-0.5">{calculator.description}</p>
        </div>
      </div>
    </div>
  );

  const formCard = (
    <section className="glass self-start p-5">
      <div className="space-y-4">
        {fields.map((field) => (
          <FieldRenderer
            key={field.key}
            field={field}
            value={values[field.key]}
            onChange={handleFieldChange}
          />
        ))}
      </div>
      {livePreview?.formula ? (
        <div className="mt-4 rounded-2xl border border-[#4fb3a4]/25 bg-white/55 p-4">
          <div className="text-xs text-[#7d8f8b]">📐 计算公式</div>
          <div className="mt-1 font-mono text-sm leading-relaxed text-[#1d3a35]">{livePreview.formula}</div>
          {livePreview.substituted ? (
            <>
              <div className="mt-3 text-xs text-[#7d8f8b]">🔢 代入数值（随输入实时更新）</div>
              <div className="mt-1 rounded-xl bg-[#4fb3a4]/8 px-3 py-2 font-mono text-sm leading-relaxed text-[#23413c]">
                {livePreview.substituted}
              </div>
            </>
          ) : null}
        </div>
      ) : null}
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          className="btn-solid flex-1"
          onClick={runCalculation}
        >
          开始计算
        </button>
        <button
          type="button"
          className="btn-outline px-5"
          onClick={resetValues}
        >
          重置
        </button>
      </div>
      {error ? (
        <p className="mt-3 rounded-xl border border-red-100 bg-red-50/80 px-3 py-2 text-xs text-red-700">{error}</p>
      ) : null}
    </section>
  );

  const resultSection = (
    <section className="min-w-0">
      {result ? <ResultRenderer result={result} /> : (
        <div className="glass p-10 text-center text-sm text-[#7d8f8b]">
          填写参数后点击「开始计算」
        </div>
      )}
    </section>
  );

  const calculatePage = (
    <div className="space-y-4">
      <button type="button" onClick={() => setMobileTab('home')} className="text-sm text-[#3e9e90]">‹ 返回首页</button>
      {titleCard}
      {formCard}
      <button
        type="button"
        onClick={() => setMobileTab('result')}
        className="glass w-full px-4 py-3 text-sm text-[#3e9e90]"
      >
        查看计算结果 →
      </button>
    </div>
  );

  const resultPage = (
    <div className="space-y-4">
      <button type="button" onClick={() => setMobileTab('calculate')} className="text-sm text-[#3e9e90]">‹ 返回修改参数</button>
      {resultSection}
    </div>
  );

  const bottomNav = (
    <nav className="glass-strong fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-white/80 py-2 lg:hidden">
      <button
        type="button"
        onClick={() => setMobileTab('home')}
        className={`flex flex-col items-center gap-1 text-[11px] ${
          mobileTab === 'home' ? 'text-[#3e9e90]' : 'text-[#9aa5b1]'
        }`}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5M5 9.5V21h14V9.5" />
        </svg>
        首页
      </button>
      {CATEGORIES.map((category) => {
        const active = mobileTab === 'category' && categoryTab === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => openCategory(category.id)}
            className={`flex flex-col items-center gap-1 text-[11px] ${active ? 'text-[#3e9e90]' : 'text-[#9aa5b1]'}`}
          >
            <span className="text-lg leading-none">{CATEGORY_ICONS[category.id] ?? '📦'}</span>
            {CATEGORY_SHORT[category.id]}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen">
      <header className="hidden border-b border-white/70 bg-white/50 backdrop-blur-xl lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full gradient-brand" />
            <div>
              <h1 className="text-xl font-medium text-[#1d3a35]">万用计算器</h1>
              <p className="mt-0.5 text-xs text-[#7d8f8b]">房贷、贷款、退休金、函数与账本，一站搞定</p>
            </div>
          </div>
          <span className="glass px-3 py-1 text-xs text-[#3e9e90]">开源项目 · MIT</span>
        </div>
      </header>

      <div className="hidden mx-auto max-w-7xl gap-5 px-4 py-6 lg:grid lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="glass p-4">
            {searchInput}
            {renderNav(selectCalculator)}
          </div>
        </aside>
        <main className="min-w-0 space-y-5">
          {titleCard}
          <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
            {formCard}
            {resultSection}
          </div>
        </main>
      </div>

      <div className="px-4 py-5 pb-28 lg:hidden">
        {mobileTab === 'home' ? homePage : null}
        {mobileTab === 'category' ? categoryPage : null}
        {mobileTab === 'calculate' ? calculatePage : null}
        {mobileTab === 'result' ? resultPage : null}
      </div>

      {bottomNav}
    </div>
  );
}
