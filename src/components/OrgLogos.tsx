import React from 'react';

/**
 * Emblem ringkas untuk Top Bar SIAGA IPNU-IPPNU
 */
export function SiagaBrandEmblem({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="32" cy="32" r="30" fill="#0B6B3A" />
      <circle cx="32" cy="32" r="26.5" stroke="#EAB308" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="32" cy="32" r="22" stroke="#FFFFFF" strokeWidth="1.4" />
      {/* 9 Bintang Nahdliyin */}
      <circle cx="32" cy="14" r="1.7" fill="#FFFFFF" />
      <circle cx="22.5" cy="17.5" r="1.4" fill="#FFFFFF" />
      <circle cx="41.5" cy="17.5" r="1.4" fill="#FFFFFF" />
      <circle cx="16.5" cy="24.5" r="1.4" fill="#FFFFFF" />
      <circle cx="47.5" cy="24.5" r="1.4" fill="#FFFFFF" />
      <circle cx="19" cy="43.5" r="1.4" fill="#FFFFFF" />
      <circle cx="45" cy="43.5" r="1.4" fill="#FFFFFF" />
      <circle cx="26" cy="48.5" r="1.4" fill="#FFFFFF" />
      <circle cx="38" cy="48.5" r="1.4" fill="#FFFFFF" />
      {/* Bola Dunia & Pena Pelajar */}
      <circle cx="32" cy="32" r="10.5" stroke="#FFFFFF" strokeWidth="1.5" />
      <ellipse cx="32" cy="32" rx="5" ry="10.5" stroke="#FFFFFF" strokeWidth="1.1" />
      <line x1="21.5" y1="32" x2="42.5" y2="32" stroke="#FFFFFF" strokeWidth="1.1" />
      <path d="M27 36.5L32 24.5L37 36.5" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Logo Resmi Nahdlatul Ulama (NU) - Bola Dunia, Tali Tambang Bersimpul, dan 9 Bintang
 */
export function LogoNU({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Logo Nahdlatul Ulama"
      fill="none"
    >
      <circle cx="60" cy="60" r="57" fill="#0B6B3A" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="60" cy="60" r="53" stroke="#EAB308" strokeWidth="1.5" />
      {/* Tali tambang melingkar longgar & bersimpul */}
      <circle
        cx="60"
        cy="60"
        r="43"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeDasharray="6 3"
      />
      <circle cx="60" cy="103" r="4.5" fill="#0B6B3A" stroke="#FFFFFF" strokeWidth="2.4" />
      {/* 4 Bintang Atas (1 besar di puncak) */}
      <polygon points="60,12 62,17 67,17 63,20 64.5,25 60,22 55.5,25 57,20 53,17 58,17" fill="#FFFFFF" />
      <circle cx="38" cy="24" r="3" fill="#FFFFFF" />
      <circle cx="82" cy="24" r="3" fill="#FFFFFF" />
      <circle cx="25" cy="40" r="2.8" fill="#FFFFFF" />
      <circle cx="95" cy="40" r="2.8" fill="#FFFFFF" />
      {/* 4 Bintang Bawah */}
      <circle cx="27" cy="78" r="2.8" fill="#FFFFFF" />
      <circle cx="93" cy="78" r="2.8" fill="#FFFFFF" />
      <circle cx="42" cy="92" r="2.8" fill="#FFFFFF" />
      <circle cx="78" cy="92" r="2.8" fill="#FFFFFF" />
      {/* Bola Dunia */}
      <circle cx="60" cy="60" r="22" fill="#08522C" stroke="#FFFFFF" strokeWidth="2.5" />
      <ellipse cx="60" cy="60" rx="10" ry="22" stroke="#FFFFFF" strokeWidth="1.5" />
      <line x1="38" y1="60" x2="82" y2="60" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M42 50C49 52 71 52 78 50" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d="M42 70C49 68 71 68 78 70" stroke="#FFFFFF" strokeWidth="1.2" />
      {/* Peta Nusantara */}
      <path
        d="M50 57C53 55 57 56 60 58C63 59 67 57 71 59C70 62 66 64 62 63C58 62 53 63 50 60Z"
        fill="#FFFFFF"
        opacity="0.9"
      />
      {/* Huruf NU */}
      <text
        x="60"
        y="78"
        textAnchor="middle"
        fill="#FDE047"
        fontSize="11"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        NU
      </text>
    </svg>
  );
}

/**
 * Logo Resmi IPNU (Ikatan Pelajar Nahdlatul Ulama)
 */
export function LogoIPNU({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Logo IPNU"
      fill="none"
    >
      <circle cx="60" cy="60" r="57" fill="#0B6B3A" stroke="#FACC15" strokeWidth="3" />
      <circle cx="60" cy="60" r="51" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="60" cy="60" r="45" fill="#08522C" stroke="#FACC15" strokeWidth="1.2" />
      {/* 9 Bintang IPNU */}
      <circle cx="60" cy="22" r="3" fill="#FACC15" />
      <circle cx="44" cy="26" r="2.3" fill="#FFFFFF" />
      <circle cx="76" cy="26" r="2.3" fill="#FFFFFF" />
      <circle cx="32" cy="36" r="2.3" fill="#FFFFFF" />
      <circle cx="88" cy="36" r="2.3" fill="#FFFFFF" />
      <circle cx="28" cy="52" r="2.3" fill="#FFFFFF" />
      <circle cx="92" cy="52" r="2.3" fill="#FFFFFF" />
      <circle cx="35" cy="70" r="2.3" fill="#FFFFFF" />
      <circle cx="85" cy="70" r="2.3" fill="#FFFFFF" />
      {/* Dua Bulu Angsa / Pena */}
      <path d="M48 64L60 36L56 64Z" fill="#FFFFFF" />
      <path d="M72 64L60 36L64 64Z" fill="#E5E7EB" />
      {/* Kitab Terbuka */}
      <path
        d="M38 66C45 63 54 64 60 68C66 64 75 63 82 66V79C75 76 66 77 60 81C54 77 45 76 38 79V66Z"
        fill="#FFFFFF"
        stroke="#0B6B3A"
        strokeWidth="1.5"
      />
      <line x1="60" y1="68" x2="60" y2="81" stroke="#0B6B3A" strokeWidth="1.5" />
      {/* Tulisan IPNU */}
      <text
        x="60"
        y="97"
        textAnchor="middle"
        fill="#FACC15"
        fontSize="14"
        fontWeight="800"
        letterSpacing="1.5"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        IPNU
      </text>
    </svg>
  );
}

/**
 * Logo Resmi IPPNU (Ikatan Pelajar Putri Nahdlatul Ulama)
 */
export function LogoIPPNU({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Logo IPPNU"
      fill="none"
    >
      {/* Perisai / Segitiga sama sisi bersudut tumpul khas IPPNU */}
      <path
        d="M60 8C65 8 106 82 108 88C110 94 105 104 97 104H23C15 104 10 94 12 88C14 82 55 8 60 8Z"
        fill="#0B6B3A"
        stroke="#FACC15"
        strokeWidth="3.5"
      />
      <path
        d="M60 15C64 15 100 81 102 86C103.5 90.5 100 98 94 98H26C20 98 16.5 90.5 18 86C20 81 56 15 60 15Z"
        fill="#08522C"
        stroke="#FFFFFF"
        strokeWidth="1.8"
      />
      {/* 9 Bintang */}
      <circle cx="60" cy="27" r="2.8" fill="#FACC15" />
      <circle cx="49" cy="38" r="2.1" fill="#FFFFFF" />
      <circle cx="71" cy="38" r="2.1" fill="#FFFFFF" />
      <circle cx="40" cy="50" r="2.1" fill="#FFFFFF" />
      <circle cx="80" cy="50" r="2.1" fill="#FFFFFF" />
      <circle cx="32" cy="63" r="2.1" fill="#FFFFFF" />
      <circle cx="88" cy="63" r="2.1" fill="#FFFFFF" />
      <circle cx="28" cy="76" r="2.1" fill="#FFFFFF" />
      <circle cx="92" cy="76" r="2.1" fill="#FFFFFF" />
      {/* Bunga Melati & Pena */}
      <circle cx="46" cy="60" r="4" fill="#FFFFFF" />
      <circle cx="74" cy="60" r="4" fill="#FFFFFF" />
      <path d="M58 63L60 39L62 63Z" fill="#FACC15" />
      {/* Kitab Terbuka */}
      <path
        d="M40 65C46 62.5 54 63.5 60 67C66 63.5 74 62.5 80 65V77C74 74.5 66 75.5 60 79C54 75.5 46 74.5 40 77V65Z"
        fill="#FFFFFF"
      />
      <line x1="60" y1="67" x2="60" y2="79" stroke="#08522C" strokeWidth="1.4" />
      {/* Tulisan IPPNU */}
      <text
        x="60"
        y="93"
        textAnchor="middle"
        fill="#FACC15"
        fontSize="13"
        fontWeight="800"
        letterSpacing="1.2"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        IPPNU
      </text>
    </svg>
  );
}
