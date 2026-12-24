import { useEffect } from 'react';
import { X } from 'lucide-react';
import { type AvatarDham, type Lang } from '../data/templeData';

interface AvatarModalProps {
  avatar: AvatarDham | null;
  lang: Lang;
  onClose: () => void;
  onDonateForAvatar: (avatar: AvatarDham) => void;
}

export function AvatarModal({ avatar, lang, onClose, onDonateForAvatar }: AvatarModalProps) {
  useEffect(() => {
    if (!avatar) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [avatar, onClose]);

  if (!avatar) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-modal-title"
        className="bg-[#FBF9F5] border border-[#D6CEBE] rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="relative bg-[#F3EFE7] border-b border-[#E5DEC9] px-6 py-5 md:px-7 md:py-6 flex items-center gap-4 pr-14">
          <div className="w-[84px] h-[84px] rounded-full border-2 border-[#B45309]/40 bg-white overflow-hidden shrink-0 shadow-sm">
            <img
              src={avatar.image}
              alt={avatar.name}
              width={84}
              height={84}
              className="w-full h-full object-cover object-center scale-[1.06]"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-[#57534E]">
              <span className="font-mono-tabular text-[#9A3412] font-medium">
                {String(avatar.id).padStart(2, '0')}
              </span>
              <span className="mx-1.5 text-[#D6CEBE]">·</span>
              <span>{avatar.district}</span>
              <span className="mx-1.5 text-[#D6CEBE]">·</span>
              <span>{avatar.yuga}</span>
              <span className="mx-1.5 text-[#D6CEBE]">·</span>
              <span className="text-[#78350F] font-medium">{avatar.status}</span>
            </p>
            <h3 id="avatar-modal-title" className="text-2xl font-semibold text-[#1C1917] mt-1 leading-snug">
              {avatar.name} ({avatar.nameEn})
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#FBF9F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 md:p-7">
          <blockquote className="py-4 border-y border-[#E5DEC9] text-[15px] leading-relaxed text-[#78350F] italic">
            {avatar.shloka}
          </blockquote>

          <p className="mt-4 text-sm text-[#1C1917] leading-relaxed">{avatar.katha}</p>

          <div className="mt-5 bg-white border border-[#E5DEC9] rounded-md p-4">
            <div className="flex items-center justify-between text-xs text-[#57534E] mb-2">
              <span>{lang === 'hi' ? 'निर्माण एवं संकल्प प्रगति' : 'Construction & Sankalp Progress'}</span>
              <span className="font-mono-tabular font-semibold text-[#1C1917]">{avatar.progress}%</span>
            </div>
            <div className="h-2 bg-[#E5DEC9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#9A3412] transition-all duration-300"
                style={{ width: `${avatar.progress}%` }}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer"
            >
              {lang === 'hi' ? 'बंद करें' : 'Close'}
            </button>
            <button
              type="button"
              onClick={() => onDonateForAvatar(avatar)}
              className="px-5 py-2.5 text-sm font-medium rounded-md bg-[#9A3412] text-white hover:bg-[#7C2D12] cursor-pointer"
            >
              {lang === 'hi' ? 'इस धाम हेतु शिला सेवा अर्पित करें' : 'Offer Shila Seva'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
