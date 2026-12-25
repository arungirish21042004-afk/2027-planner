import React from 'react';

interface SeasonalBannerProps {
  monthIndex: number; // 0-11
}

export const SeasonalBanner: React.FC<SeasonalBannerProps> = ({ monthIndex }) => {
  // Winter (Dec=11, Jan=0, Feb=1)
  if (monthIndex === 11 || monthIndex === 0 || monthIndex === 1) {
    const sky = monthIndex === 11 ? '#FAF1DA' : monthIndex === 0 ? '#EEF4F9' : '#F8EFE8';
    const sun = monthIndex === 11 ? '#E84A27' : monthIndex === 0 ? '#E85C3A' : '#E86B5A';
    return (
      <svg viewBox="0 0 960 220" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="960" height="220" fill={sky} />
        <circle className="anim-sun" cx="535" cy="96" r="56" fill={sun} />
        <g className="anim-birds" stroke="#2C3E50" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M415 58 Q422 50 429 58 Q436 50 443 58" />
          <path d="M450 44 Q455 38 460 44 Q465 38 470 44" />
          <path d="M398 76 Q403 71 408 76 Q413 71 418 76" />
        </g>
        <polygon points="365,195 452,82 528,195" fill="#FFFFFF" />
        <polygon points="452,82 425,195 365,195" fill="#DCE6EE" />
        <polygon points="452,82 468,128 446,136 456,112" fill="#A9C1D4" />
        <polygon points="475,205 630,36 785,205" fill="#FFFFFF" />
        <polygon points="630,36 588,205 475,205" fill="#D5E3EE" />
        <polygon points="630,36 655,108 625,124 646,154 612,175 630,205 588,205" fill="#9BB5C9" />
        <polygon points="730,205 845,62 965,205" fill="#FFFFFF" />
        <polygon points="845,62 815,205 730,205" fill="#D5E3EE" />
        <path d="M0,220 L0,175 Q140,155 280,148 Q350,142 420,175 Q520,210 680,185 Q820,160 960,175 L960,220 Z" fill="#4B728E" />
        <path d="M0,220 L0,192 Q180,175 360,190 Q540,205 720,188 Q850,178 960,190 L960,220 Z" fill="#183244" />
        <g fill="#162E3D">
          <polygon points="895,180 906,110 917,180" />
          <polygon points="912,182 925,92 938,182" />
          <polygon points="932,185 944,118 956,185" />
          <polygon points="865,185 874,135 883,185" />
        </g>
        <g fill="#1A3647">
          <polygon points="12,195 20,148 28,195" />
          <polygon points="26,195 36,136 46,195" />
          <polygon points="44,195 52,155 60,195" />
        </g>
        <line x1="485" y1="220" x2="960" y2="28" stroke="#1E2F3B" strokeWidth="2.2" />
        <line x1="498" y1="220" x2="960" y2="40" stroke="#1E2F3B" strokeWidth="1.2" opacity="0.6" />
        <g className="anim-cable">
          <line x1="762" y1="112" x2="762" y2="140" stroke="#1E2F3B" strokeWidth="3" />
          <rect x="752" y="106" width="20" height="8" rx="2" fill="#2A3B47" />
          <rect x="716" y="136" width="90" height="44" rx="10" fill="#D93D26" />
          <rect x="720" y="142" width="82" height="22" rx="4" fill="#CBE5EE" />
          <rect x="745" y="142" width="4" height="22" fill="#D93D26" />
          <rect x="774" y="142" width="4" height="22" fill="#D93D26" />
          <rect x="716" y="169" width="90" height="5" fill="#F29F3D" />
          <circle cx="732" cy="158" r="4" fill="#263B49" />
          <circle cx="760" cy="156" r="4.5" fill="#263B49" />
          <circle cx="788" cy="158" r="4" fill="#263B49" />
        </g>
        <g fill="#FFFFFF" opacity="0.85">
          <circle className="anim-snow" style={{ animationDelay: '0s' }} cx="220" cy="10" r="2.2" />
          <circle className="anim-snow" style={{ animationDelay: '1.8s' }} cx="380" cy="10" r="1.8" />
          <circle className="anim-snow" style={{ animationDelay: '3.2s' }} cx="560" cy="10" r="2.5" />
          <circle className="anim-snow" style={{ animationDelay: '0.9s' }} cx="710" cy="10" r="2" />
          <circle className="anim-snow" style={{ animationDelay: '4.1s' }} cx="860" cy="10" r="2.2" />
        </g>
      </svg>
    );
  }

  // Spring (Mar=2, Apr=3, May=4)
  if (monthIndex >= 2 && monthIndex <= 4) {
    return (
      <svg viewBox="0 0 960 220" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="960" height="220" fill="#FDF3E7" />
        <circle className="anim-sun" cx="610" cy="92" r="52" fill="#F5A65B" />
        <g className="anim-cloud" fill="#FFFFFF" opacity="0.85">
          <ellipse cx="470" cy="56" rx="46" ry="14" />
          <ellipse cx="500" cy="50" rx="28" ry="14" />
        </g>
        <path d="M0,220 L0,168 Q220,130 460,165 Q700,198 960,135 L960,220 Z" fill="#9DC6A6" />
        <path d="M0,220 L0,188 Q260,165 520,188 Q740,206 960,162 L960,220 Z" fill="#689E7A" />
        <path d="M790,220 Q795,150 765,115 Q745,92 715,88" stroke="#5A3E36" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M780,155 Q825,125 860,118" stroke="#5A3E36" strokeWidth="6" fill="none" strokeLinecap="round" />
        <g className="anim-float">
          <circle cx="715" cy="82" r="34" fill="#F7B2C4" />
          <circle cx="755" cy="68" r="30" fill="#F9C6D3" />
          <circle cx="788" cy="95" r="32" fill="#F7B2C4" />
          <circle cx="845" cy="108" r="28" fill="#F9C6D3" />
          <circle cx="685" cy="105" r="22" fill="#FDE0E6" />
        </g>
        <g fill="#F48FB1">
          <ellipse className="anim-leaf" style={{ animationDelay: '0s' }} cx="690" cy="40" rx="5" ry="3" />
          <ellipse className="anim-leaf" style={{ animationDelay: '2.2s' }} cx="610" cy="30" rx="4" ry="2.5" />
          <ellipse className="anim-leaf" style={{ animationDelay: '4.1s' }} cx="760" cy="35" rx="5" ry="3" />
        </g>
      </svg>
    );
  }

  // Summer (Jun=5, Jul=6, Aug=7)
  if (monthIndex >= 5 && monthIndex <= 7) {
    return (
      <svg viewBox="0 0 960 220" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="960" height="220" fill="#EBF6FA" />
        <circle className="anim-sun" cx="655" cy="86" r="48" fill="#F26A3D" />
        <g className="anim-cloud" fill="#FFFFFF" opacity="0.9">
          <ellipse cx="440" cy="52" rx="44" ry="13" />
          <ellipse cx="468" cy="45" rx="26" ry="13" />
          <ellipse cx="810" cy="60" rx="38" ry="11" />
        </g>
        <g className="anim-birds" stroke="#2D4A5E" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M520 64 Q526 57 532 64 Q538 57 544 64" />
          <path d="M555 50 Q560 44 565 50 Q570 44 575 50" />
        </g>
        <path d="M410,165 Q490,115 585,165 Z" fill="#89B4C4" />
        <path d="M740,165 Q825,118 910,165 Z" fill="#76A4B8" />
        <g className="anim-float">
          <path d="M625,152 L675,152 L666,164 L634,164 Z" fill="#D94A38" />
          <line x1="650" y1="152" x2="650" y2="108" stroke="#1E3240" strokeWidth="2.5" />
          <polygon points="650,110 650,146 676,146" fill="#FFFFFF" />
          <polygon points="647,118 647,146 628,146" fill="#FCE8D5" />
        </g>
        <path d="M0,162 Q120,150 240,162 T480,162 T720,162 T960,162 L960,220 L0,220 Z" fill="#3C8DAD" />
        <path d="M0,180 Q160,166 320,180 T640,180 T960,180 L960,220 L0,220 Z" fill="#1D5B79" />
        <path d="M0,198 Q140,188 280,198 T560,198 T840,198 T960,198 L960,220 L0,220 Z" fill="#133C55" />
      </svg>
    );
  }

  // Autumn (Sep=8, Oct=9, Nov=10)
  return (
    <svg viewBox="0 0 960 220" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="960" height="220" fill="#FCF0DC" />
      <circle className="anim-sun" cx="560" cy="96" r="54" fill="#E05A2B" />
      <g className="anim-birds" stroke="#4A2E20" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M440 60 Q446 53 452 60 Q458 53 464 60" />
        <path d="M475 46 Q480 40 485 46 Q490 40 495 46" />
      </g>
      <path d="M0,220 L0,165 Q180,120 390,165 Q610,205 960,115 L960,220 Z" fill="#D98A4E" />
      <path d="M0,220 L0,185 Q240,152 500,182 Q740,210 960,150 L960,220 Z" fill="#9E4B28" />
      <path d="M0,220 L0,198 Q280,180 560,198 Q780,212 960,186 L960,220 Z" fill="#4A2A1D" />
      <g fill="#E67E22">
        <ellipse className="anim-leaf" style={{ animationDelay: '0s' }} cx="720" cy="30" rx="6" ry="3" />
        <ellipse className="anim-leaf" style={{ animationDelay: '2.1s' }} cx="620" cy="20" rx="5" ry="2.8" fill="#C0392B" />
        <ellipse className="anim-leaf" style={{ animationDelay: '3.8s' }} cx="810" cy="25" rx="6" ry="3" fill="#D35400" />
      </g>
    </svg>
  );
};
