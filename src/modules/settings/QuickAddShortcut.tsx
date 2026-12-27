import React, { useEffect, useRef, useState } from 'react';
import { Link2, Plus } from 'lucide-react';
import { useConfigStore } from '../../stores/configStore';
import type { Shortcut } from '../../types';

const quickInputClass =
  'h-10 w-full rounded-lg border border-white/10 bg-white/[0.06] px-3 text-sm text-white/85 outline-none transition-colors placeholder:text-white/30 hover:border-white/20 focus:border-[#6b9cff]/60 focus:bg-white/[0.09] focus:ring-2 focus:ring-[#6b9cff]/20';

interface Props {
  autoFocus?: boolean;
  onAdded?: (shortcut: Shortcut) => void;
}

export const QuickAddShortcut: React.FC<Props> = ({ autoFocus = false, onAdded }) => {
  const addShortcut = useConfigStore((s) => s.addShortcut);
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!autoFocus) return;
    const frame = window.requestAnimationFrame(() => urlInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [autoFocus]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = addShortcut({ url, name });
    if (!result.ok) {
      setMessage({ tone: 'error', text: result.error });
      urlInputRef.current?.focus();
      return;
    }

    setUrl('');
    setName('');
    setMessage({
      tone: 'success',
      text: `已添加「${result.shortcut.name}」并显示在首页，可继续粘贴下一条。`,
    });
    onAdded?.(result.shortcut);
    window.requestAnimationFrame(() => urlInputRef.current?.focus());
  };

  return (
    <section
      aria-labelledby="quick-add-shortcut-title"
      className="rounded-xl border border-[#7fa9ff]/20 bg-[linear-gradient(135deg,rgba(75,121,255,0.13),rgba(255,255,255,0.035))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-[#2f6fed]/20 text-[#b8d1ff]">
          <Link2 size={16} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h4 id="quick-add-shortcut-title" className="text-sm font-medium text-white/90">快速添加链接</h4>
          <p className="mt-1 text-xs leading-5 text-white/45">
            粘贴网址后按 Enter 即可保存到首页，无需滚动查找新链接。
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_160px_auto]">
        <input
          ref={urlInputRef}
          type="text"
          inputMode="url"
          autoComplete="url"
          aria-label="链接地址"
          aria-invalid={message?.tone === 'error'}
          value={url}
          onChange={(event) => {
            setUrl(event.target.value);
            if (message?.tone === 'error') setMessage(null);
          }}
          placeholder="粘贴网址，例如 github.com"
          className={quickInputClass}
        />
        <input
          type="text"
          autoComplete="off"
          aria-label="链接名称（可选）"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="名称（可选）"
          className={quickInputClass}
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#2f6fed] px-4 text-sm font-medium text-white shadow-[0_4px_14px_rgba(47,111,237,0.28)] transition-colors hover:bg-[#255fd4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8bb8ff] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          <Plus size={15} aria-hidden="true" />
          添加链接
        </button>
      </form>

      <p className="mt-2 text-[11px] text-white/35">
        默认自动获取网站图标、在新标签页打开，并直接放入首页桌面。名称留空时自动从网址生成。
      </p>

      {message && (
        <p
          role={message.tone === 'error' ? 'alert' : 'status'}
          className={`mt-3 rounded-lg px-3 py-2 text-xs leading-5 ${
            message.tone === 'error'
              ? 'bg-red-500/10 text-red-200'
              : 'bg-emerald-400/10 text-emerald-100'
          }`}
        >
          {message.text}
        </p>
      )}
    </section>
  );
};
