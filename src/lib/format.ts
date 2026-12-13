import type { KegiatanItem } from '../types';

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatTanggalID(dateStr: string | null | undefined): string {
  if (!dateStr) return '-';
  const clean = dateStr.slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || month < 1 || month > 12 || !day) return dateStr;
  return `${day} ${BULAN_ID[month - 1]} ${year}`;
}

export function formatDateTimeID(isoStr: string | null | undefined): string {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return `${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}, ${String(
    d.getHours()
  ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} WIB`;
}

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function buildWhatsAppShareUrl(kegiatan: KegiatanItem): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const detailPath =
    kegiatan.status === 'selesai'
      ? `/riwayat/${kegiatan.id}`
      : `/kegiatan/${kegiatan.id}`;
  const link = `${origin}${detailPath}`;

  const sumberLabel =
    kegiatan.sumber_kegiatan === 'luar_organisasi'
      ? 'Informasi Kegiatan Cabang / Luar'
      : 'Agenda PR IPNU-IPPNU Desa Pagerwesi';

  const shortDesc =
    kegiatan.deskripsi.length > 160
      ? `${kegiatan.deskripsi.slice(0, 157)}...`
      : kegiatan.deskripsi;

  const message = [
    `*${sumberLabel}*`,
    `*${kegiatan.judul}*`,
    '',
    `Tanggal: ${formatTanggalID(kegiatan.tanggal_pelaksanaan)}`,
    `Waktu: ${kegiatan.waktu_pelaksanaan}`,
    `Lokasi: ${kegiatan.lokasi}`,
    `Penyelenggara: ${kegiatan.penyelenggara}`,
    '',
    shortDesc,
    '',
    `Info selengkapnya: ${link}`,
  ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppReplyUrl(
  nomorWa: string,
  namaPengirim: string,
  subjek: string
): string | null {
  const normalized = normalizeWhatsAppNumber(nomorWa);
  if (!normalized || normalized.length < 9) return null;
  const text = `Assalamualaikum Wr. Wb. Halo ${namaPengirim}, menanggapi pesan Anda di SIAGA IPNU-IPPNU Desa Pagerwesi terkait "${subjek}":\n\n`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): void {
  const escapeCell = (val: string | number | null | undefined): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  // UTF-8 BOM so Indonesian characters open cleanly in Microsoft Excel
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
