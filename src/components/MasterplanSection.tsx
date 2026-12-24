import { useState } from 'react';
import { ZONES, type MasterplanZone } from '../data/templeData';

interface MasterplanSectionProps {
  onSponsorZone: (zone: MasterplanZone) => void;
}

export function MasterplanSection({ onSponsorZone }: MasterplanSectionProps) {
  const [activeZoneId, setActiveZoneId] = useState<number>(1);
  const activeZone = ZONES.find((z) => z.id === activeZoneId) ?? ZONES[0];

  return (
    <section id="masterplan" className="jsh-section">
      <div className="jsh-container">
        <div className="jsh-section-header">
          <span className="jsh-pill-badge">📐 PHASE 1 • 51 ACRES HISAR CAMPUS</span>
          <h2 className="jsh-section-title">
            प्रथम चरण: <span>पंचदेव श्रीराम मंदिर परिसर, हिसार</span>
          </h2>
          <p className="jsh-section-sub">
            बालसमंद–चौधरीवास रोड, सरसाना (हिसार) में 51 एकड़ का उत्तर भारतीय नागर वास्तुशैली संकुल। किसी भी क्षेत्र या पिन पर क्लिक कर विवरण एवं प्रायोजन देखें।
          </p>
        </div>

        <div className="jsh-pill-group justify-center mb-6">
          {ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              className={`jsh-filter-pill ${z.id === activeZoneId ? 'active' : ''}`}
              onClick={() => setActiveZoneId(z.id)}
            >
              {z.id}. {z.title}
            </button>
          ))}
        </div>

        <div className="jsh-masterplan-grid">
          <div className="jsh-card p-[18px]">
            <div className="flex justify-between items-center mb-2.5 text-[12px] font-bold text-[var(--saffron)]">
              <span>इंटरैक्टिव मास्टरप्लान (7 मुख्य क्षेत्र)</span>
              <span className="bg-[var(--sand)] text-[var(--maroon)] px-2.5 py-1 rounded-full">
                51 एकड़ • सरसाना, हिसार
              </span>
            </div>
            <svg
              viewBox="0 0 640 400"
              className="w-full h-auto rounded-2xl bg-[#F4EFE4] border border-[rgba(200,138,46,0.4)]"
            >
              <rect
                x="20"
                y="20"
                width="600"
                height="360"
                rx="16"
                fill="#E6EFE0"
                stroke="#C88A2E"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <path
                d="M585 200 H110 M315 44 V356"
                stroke="#E8D8BE"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <text x="320" y="14" textAnchor="middle" fontSize="11" fontWeight="800" fill="#3B140C">
                NORTH (उत्तर)
              </text>
              <text x="320" y="395" textAnchor="middle" fontSize="11" fontWeight="800" fill="#3B140C">
                SOUTH (दक्षिण)
              </text>
              <text
                x="630"
                y="204"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#3B140C"
                transform="rotate(90 630 204)"
              >
                EAST (पूर्व)
              </text>
              <text
                x="12"
                y="204"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#3B140C"
                transform="rotate(-90 12 204)"
              >
                WEST (पश्चिम)
              </text>

              {/* Architectural Footprint Blocks */}
              <rect x="105" y="135" width="145" height="130" rx="12" fill="#FDE8CE" stroke="#B84718" strokeWidth="2.5" />
              <text x="177" y="252" textAnchor="middle" fontSize="10" fontWeight="800" fill="#92350E">
                मुख्य मंदिर (12,650 SQFT)
              </text>

              <circle cx="350" cy="200" r="44" fill="#D5EEF5" stroke="#2D7D9A" strokeWidth="2.5" />
              <circle cx="350" cy="200" r="24" fill="#A9DCEB" />
              <text x="350" y="260" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1F5F76">
                अमृत कुण्ड
              </text>

              <rect x="520" y="160" width="68" height="80" rx="8" fill="#F4D7B0" stroke="#B84718" strokeWidth="2" />
              <text x="554" y="256" textAnchor="middle" fontSize="10" fontWeight="800" fill="#92350E">
                तोरण द्वार
              </text>

              <rect x="370" y="50" width="125" height="60" rx="8" fill="#FCE2C2" stroke="#C88A2E" strokeWidth="2" />
              <text x="432" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill="#3B140C">
                अग्निहोत्र यज्ञशाला
              </text>

              <rect x="115" y="50" width="145" height="60" rx="8" fill="#EFE4D4" stroke="#8C6239" strokeWidth="2" />
              <text x="187" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill="#3B140C">
                सत्संग प्रवचन भवन
              </text>

              <rect x="115" y="294" width="150" height="58" rx="8" fill="#EFE4D4" stroke="#8C6239" strokeWidth="2" />
              <text x="190" y="366" textAnchor="middle" fontSize="10" fontWeight="800" fill="#3B140C">
                वैदिक गुरुकुलम्
              </text>

              <rect x="360" y="294" width="155" height="58" rx="8" fill="#E8F0D8" stroke="#4D7C0F" strokeWidth="2" />
              <text x="437" y="366" textAnchor="middle" fontSize="10" fontWeight="800" fill="#3F6212">
                गौशाला एवं अन्नक्षेत्र
              </text>

              <g>
                {ZONES.map((z) => {
                  const isActive = z.id === activeZoneId;
                  return (
                    <g
                      key={z.id}
                      onClick={() => setActiveZoneId(z.id)}
                      className="cursor-pointer"
                    >
                      {isActive && (
                        <circle
                          cx={z.x}
                          cy={z.y}
                          r="18"
                          fill="#B84718"
                          opacity="0.28"
                          className="jsh-pin-pulse"
                        />
                      )}
                      <circle
                        cx={z.x}
                        cy={z.y}
                        r={isActive ? 12 : 9}
                        fill={isActive ? '#B84718' : '#FFFFFF'}
                        stroke="#B84718"
                        strokeWidth="2.5"
                      />
                      <text
                        x={z.x}
                        y={z.y + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill={isActive ? '#FFFFFF' : '#B84718'}
                      >
                        {z.id}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          <div className="jsh-card">
            <div className="flex justify-between items-center gap-2.5">
              <span className="jsh-pill-badge">{activeZone.badge}</span>
              <strong className="text-[var(--maroon)] text-[15px]">{activeZone.area}</strong>
            </div>
            <h3 className="text-[1.5rem] text-[var(--maroon)] mt-3.5 font-bold">
              {activeZone.title}
            </h3>
            <p className="text-[12px] font-extrabold text-[var(--gold)] tracking-[0.06em] mt-1">
              {activeZone.sub}
            </p>
            <p className="mt-3.5 text-[var(--ink-muted)] text-[14px]">{activeZone.desc}</p>
            <ul className="mt-4 list-none p-0 flex flex-col gap-2 text-[13.5px]">
              {activeZone.highlights.map((h) => (
                <li key={h}>✦ {h}</li>
              ))}
            </ul>
            <div className="mt-[22px] pt-4 border-t border-[rgba(200,138,46,0.25)]">
              <button
                type="button"
                className="jsh-btn jsh-btn-primary w-full"
                onClick={() => onSponsorZone(activeZone)}
              >
                🏛️ इस सुविधा का प्रायोजन करें (Sponsor)
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
