import { useState } from 'react';
import { GURU_LIST, MAP_NODES } from '../data/templeData';

export function CorridorAndGuruSection() {
  const [mapTooltip, setMapTooltip] = useState(
    'किसी भी जिले के बिंदु पर क्लिक करें — हिसार (सरसाना): प्रथम चरण 51 एकड़ पंचदेव श्रीराम मंदिर'
  );

  return (
    <section id="corridor" className="jsh-section">
      <div className="jsh-container">
        <div className="jsh-grid-2 items-center">
          <div className="jsh-card text-center">
            <span className="jsh-pill-badge mb-3">🗺️ 1,450 KM PILGRIMAGE CIRCUIT</span>
            <svg viewBox="0 0 340 350" className="w-full max-w-[330px] mx-auto block">
              <path
                d="M175 22 L228 65 L248 128 L272 188 L244 252 L262 302 L188 320 L135 284 L74 256 L48 192 L88 134 L132 76 Z"
                fill="#E69955"
                stroke="#B84718"
                strokeWidth="3"
              />
              <path
                d="M175 45 C220 90, 236 142, 224 208 C206 270, 134 274, 96 218 C72 174, 114 108, 175 45 Z"
                fill="none"
                stroke="#FBF7F0"
                strokeWidth="3"
                strokeDasharray="6 5"
              />
              {MAP_NODES.map((n) => (
                <g
                  key={n.title}
                  className="cursor-pointer"
                  onClick={() => setMapTooltip(`📍 ${n.title}: ${n.desc}`)}
                >
                  <circle cx={n.cx} cy={n.cy} r={n.r} fill={n.fill} stroke="#FFFFFF" strokeWidth={n.strokeW} />
                  <text
                    x={n.tx}
                    y={n.ty}
                    fontSize={n.fontSize}
                    fontWeight={n.fontWeight}
                    fill="#3B140C"
                  >
                    {n.label}
                  </text>
                </g>
              ))}
            </svg>
            <div className="mt-3 px-3.5 py-2.5 bg-[var(--sand)] rounded-xl text-[12.5px] font-bold text-[var(--maroon)]">
              {mapTooltip}
            </div>
          </div>

          <div>
            <span className="jsh-pill-badge">SACRED PILGRIMAGE CORRIDOR</span>
            <h2 className="jsh-section-title text-left">
              हरियाणा परिक्रमा <span>परिपथ एवं प्रमुख तथ्य</span>
            </h2>
            <div className="grid gap-3.5 mt-5">
              <div className="jsh-card px-5 py-4">
                <strong className="text-[var(--maroon)]">🏛️ 24 दिव्य अवतार धाम</strong>
                <p className="text-[13px] text-[var(--ink-muted)] mt-1">
                  भगवान विष्णु के 24 अवतारों को समर्पित, हरियाणा के 22 जिलों एवं राजधानी चंडीगढ़ में स्थित पावन तीर्थ।
                </p>
              </div>
              <div className="jsh-card px-5 py-4">
                <strong className="text-[var(--maroon)]">🛣️ 1,450 कि.मी. सुनियोजित परिपथ</strong>
                <p className="text-[13px] text-[var(--ink-muted)] mt-1">
                  हरियाणा के समस्त जिलों को आध्यात्मिक सूत्र में पिरोने वाला सुगम व राजमार्ग-संबद्ध परिक्रमा मार्ग।
                </p>
              </div>
              <div className="jsh-card px-5 py-4">
                <strong className="text-[var(--maroon)]">📜 जगद्गुरु शंकराचार्य जी की प्रेरणा</strong>
                <p className="text-[13px] text-[var(--ink-muted)] mt-1">
                  उत्तर आम्नाय ज्योतिर्मठ के पावन आशीर्वाद व बाबा जगदीशानन्द जी के संयोजकत्व में संचालित पावन प्रकल्प।
                </p>
              </div>
              <div className="jsh-card px-5 py-4">
                <strong className="text-[var(--maroon)]">✅ 100% 80G आयकर छूट प्रमाणित ट्रस्ट</strong>
                <p className="text-[13px] text-[var(--ink-muted)] mt-1">
                  आयकर अधिनियम की धारा 80G एवं 12A के अंतर्गत पंजीकृत ट्रस्ट — प्रत्येक सेवादान पर तत्काल कर छूट रसीद।
                </p>
              </div>
            </div>
            <a href="#seva-checkout" className="jsh-btn jsh-btn-primary mt-5 w-full">
              🪷 अभी सेवादान दें — 80G कर छूट रसीद प्राप्त करें
            </a>
          </div>
        </div>

        {/* Guru Parampara */}
        <div id="guru-parampara" className="mt-[68px]">
          <div className="jsh-section-header mb-6">
            <span className="jsh-pill-badge">🙏 GURU PARAMPARA</span>
            <h2 className="jsh-section-title">
              पावन <span>संत परंपरा एवं सान्निध्य</span>
            </h2>
          </div>
          <div className="jsh-guru-grid">
            {GURU_LIST.map((g) => (
              <div key={g.name} className="jsh-guru-card">
                <div className="text-[32px]">{g.emoji}</div>
                <h4 className="mt-2.5 text-[var(--maroon)] font-bold">{g.name}</h4>
                <p className="text-[12px] text-[var(--saffron)] font-bold">{g.role}</p>
                <p className="text-[11.5px] text-[var(--ink-muted)] mt-1">{g.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
