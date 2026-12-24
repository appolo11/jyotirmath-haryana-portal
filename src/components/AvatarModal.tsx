import type { AvatarDham } from '../data/templeData';

interface AvatarModalProps {
  avatar: AvatarDham | null;
  onClose: () => void;
  onSelectForSeva: (avatar: AvatarDham) => void;
}

export function AvatarModal({ avatar, onClose, onSelectForSeva }: AvatarModalProps) {
  if (!avatar) return null;

  return (
    <div
      className="jsh-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="jsh-modal-box p-[26px]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-[34px] h-[34px] rounded-full border-0 bg-[var(--sand)] text-[var(--maroon)] font-extrabold cursor-pointer"
        >
          ✕
        </button>
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[var(--saffron)] text-white font-extrabold flex items-center justify-center text-[18px]">
            {avatar.id}
          </div>
          <div>
            <h3 className="text-[22px] text-[var(--maroon)] font-bold">
              {avatar.name} अवतार धाम
            </h3>
            <div className="text-[12.5px] font-bold text-[var(--saffron)]">
              📍 {avatar.district} • {avatar.yuga}
            </div>
          </div>
        </div>

        <div className="mt-4 p-3.5 bg-[var(--sand)] rounded-[14px] border border-[rgba(200,138,46,0.35)]">
          <div className="text-[11px] font-extrabold text-[var(--saffron)]">
            पावन संस्कृत श्लोक
          </div>
          <p className="mt-1 italic text-[var(--maroon)] font-semibold">{avatar.shloka}</p>
        </div>

        <p className="mt-3.5 text-[13.5px] text-[var(--ink-muted)]">{avatar.katha}</p>

        <div className="mt-4">
          <div className="flex justify-between text-[12px] font-bold">
            <span>धाम निर्माण प्रगति</span>
            <span className="text-[var(--saffron)]">{avatar.progress}% पूर्ण</span>
          </div>
          <div className="jsh-progress-track">
            <div className="jsh-progress-fill" style={{ width: `${avatar.progress}%` }} />
          </div>
        </div>

        <div className="mt-[22px] flex gap-2.5">
          <button
            type="button"
            className="jsh-btn jsh-btn-primary flex-1"
            onClick={() => onSelectForSeva(avatar)}
          >
            🪷 इस धाम हेतु शिला सेवादान करें
          </button>
          <button type="button" className="jsh-btn jsh-btn-outline" onClick={onClose}>
            बंद करें
          </button>
        </div>
      </div>
    </div>
  );
}
