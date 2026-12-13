import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { normalizeWhatsAppNumber } from '../lib/format';
import type { PengaturanSitus } from '../types';

interface KontakPageProps {
  pengaturan: PengaturanSitus | null;
}

export function KontakPage({ pengaturan }: KontakPageProps) {
  const [nama, setNama] = useState('');
  const [organisasi, setOrganisasi] = useState('');
  const [nomorWa, setNomorWa] = useState('');
  const [subjek, setSubjek] = useState('');
  const [isi, setIsi] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const waAdmin = normalizeWhatsAppNumber(pengaturan?.whatsapp_admin || '6281234567890');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!nama.trim() || !nomorWa.trim() || !subjek.trim() || !isi.trim()) {
      setError('Mohon lengkapi nama, nomor WhatsApp, subjek, dan isi pesan Anda.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/pesan', {
        method: 'POST',
        body: JSON.stringify({
          nama_pengirim: nama.trim(),
          asal_organisasi: organisasi.trim(),
          nomor_wa: nomorWa.trim(),
          subjek: subjek.trim(),
          isi: isi.trim(),
        }),
      });
      setSent(true);
      setNama('');
      setOrganisasi('');
      setNomorWa('');
      setSubjek('');
      setIsi('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <div className="mb-8">
        <p className="text-xs sm:text-sm font-semibold text-[#0B6B3A]">
          Hubungi Pengurus · PR IPNU-IPPNU Desa Pagerwesi
        </p>
        <h1 className="mt-1 font-display font-extrabold text-3xl sm:text-4xl text-[#111827]">
          Kontak & Pengiriman Pesan
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#4B5563] max-w-2xl">
          Sampaikan pertanyaan, informasi kegiatan, usulan kerja sama, atau aspirasi pelajar langsung kepada pengurus IPNU-IPPNU Desa Pagerwesi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Info Kontak */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E5E8DF] p-6 space-y-5">
            <h2 className="font-display font-bold text-lg text-[#111827]">
              Informasi Sekretariat
            </h2>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#0B6B3A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#6B7280]">Alamat Sekretariat</p>
                <p className="text-sm text-[#111827] mt-0.5">
                  {pengaturan?.alamat_sekretariat ||
                    'Gedung Ranting NU Desa Pagerwesi'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#0B6B3A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#6B7280]">Email Resmi</p>
                <p className="text-sm text-[#111827] mt-0.5">
                  {pengaturan?.email_kontak || 'ipnuippnu.pagerwesi@gmail.com'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-[#0B6B3A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#6B7280]">WhatsApp Pengurus</p>
                <p className="text-sm text-[#111827] mt-0.5 tabular-nums">+{waAdmin}</p>
                <a
                  href={`https://wa.me/${waAdmin}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 px-3.5 py-2 rounded-lg bg-[#ECF5EF] hover:bg-[#0B6B3A] text-[#0B6B3A] hover:text-white text-xs font-semibold transition-colors"
                >
                  Chat WhatsApp Pengurus
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Formulir Kirim Pesan */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-[#E5E8DF] p-6 sm:p-8">
            <h2 className="font-display font-bold text-xl text-[#111827] mb-1">
              Kirim Pesan ke Pengurus
            </h2>
            <p className="text-sm text-[#6B7280] mb-6">
              Pesan Anda akan langsung masuk ke dashboard pengurus IPNU-IPPNU Desa Pagerwesi.
            </p>

            {sent && (
              <div className="mb-6 p-4 rounded-xl bg-[#ECF5EF] border border-[#0B6B3A]/20 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0B6B3A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#0B6B3A]">
                    Pesan berhasil dikirim!
                  </p>
                  <p className="text-xs text-[#374151] mt-0.5">
                    Terima kasih. Pengurus akan meninjau dan membalas pesan Anda melalui nomor WhatsApp yang tercantum.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Nama Pengirim *
                  </label>
                  <input
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Ahmad Maulana"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Asal Organisasi / Instansi
                  </label>
                  <input
                    type="text"
                    value={organisasi}
                    onChange={(e) => setOrganisasi(e.target.value)}
                    placeholder="Opsional (misal: Karang Taruna / PAC)"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Nomor WhatsApp / Kontak *
                  </label>
                  <input
                    type="tel"
                    required
                    value={nomorWa}
                    onChange={(e) => setNomorWa(e.target.value)}
                    placeholder="081234567890"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Subjek Pesan *
                  </label>
                  <input
                    type="text"
                    required
                    value={subjek}
                    onChange={(e) => setSubjek(e.target.value)}
                    placeholder="Contoh: Konfirmasi Kehadiran / Kerja Sama"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1.5">
                  Isi Pesan *
                </label>
                <textarea
                  required
                  rows={4}
                  value={isi}
                  onChange={(e) => setIsi(e.target.value)}
                  placeholder="Tuliskan pesan Anda secara jelas..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDD0] bg-[#FAFBF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B6B3A]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0B6B3A] hover:bg-[#08522C] disabled:opacity-60 text-white text-sm font-semibold min-h-[44px] transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {submitting ? 'Mengirim Pesan...' : 'Kirim Pesan'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}