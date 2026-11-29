"use client";

import { useState } from "react";
import { CheckCircle2, Globe, ShieldCheck } from "lucide-react";
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Label,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { formatDateTimeJakarta } from "@/lib/formatting";
import {
  buildDefaultPublicationCaveats,
  getScenarioLabel,
} from "@/lib/publication/sanitize";
import type {
  PublicationRecord,
  QualityReviewChecklist,
  SawRunRecord,
} from "@/lib/repositories/types";

const CHECKLIST_ITEMS = [
  [
    "primaryRuleVerified",
    "Aturan konsistensi AHP individu (CR ≤ 0,10) dan CR gabungan telah diverifikasi.",
  ],
  [
    "sourcesAndSkuReviewed",
    "Keempat tautan sumber, tingkat SKU, dan protokol baterai C6 (Wh / jam) telah diperiksa manual.",
  ],
  [
    "responseIndependenceConfirmed",
    "Independensi & keaslian respons kuesioner telah dikonfirmasi peneliti.",
  ],
  [
    "stockOrArchivalScopeRecorded",
    "Hasil konfirmasi stok penjual (atau pembatasan eksplisit ke arsip penawaran bertanggal) telah dicatat.",
  ],
  [
    "caveatsAcknowledged",
    "Keterbatasan ruang lingkup merek/kandidat, proksi baterai Wh, hasil analisis sensitivitas, dan snapshot tanggal telah diakui.",
  ],
] as const;

function defaultCaveatsForRun(run: SawRunRecord | undefined): string {
  if (!run) {
    return "Snapshot penelitian sementara (provisional) berdasarkan preferensi panel mahasiswa (AHP) dan data penawaran bersumber (SAW). Harga dan ketersediaan stok dapat berubah sewaktu-waktu.";
  }
  return buildDefaultPublicationCaveats({
    alternativeCount: run.inputSnapshot.alternativeCodes.length,
    brandCount: run.c6Metric === "battery_wh" ? 8 : 1,
    observedAt: run.inputSnapshot.observedAt,
    c6Metric: run.c6Metric ?? "battery_wh",
    priceMinIdr: run.inputSnapshot.priceMinIdr,
    priceMaxIdr: run.inputSnapshot.priceMaxIdr,
  });
}

export function RiwayatWorkbench({
  initialSawRuns,
  initialPublications,
}: {
  initialSawRuns: SawRunRecord[];
  initialPublications: PublicationRecord[];
}) {
  const defaultRun =
    initialSawRuns.find((r) => r.scenario === "primary_32_consistent") ??
    initialSawRuns.find((r) => r.scenario === "primary_33_consistent") ??
    initialSawRuns.find((r) => r.scenario === "primary_7_consistent") ??
    initialSawRuns[0];

  const [publications, setPublications] =
    useState<PublicationRecord[]>(initialPublications);
  const [selectedSawRunId, setSelectedSawRunId] = useState<string>(defaultRun?.id ?? "");
  const [intendedStatus, setIntendedStatus] = useState<"provisional" | "final">(
    "provisional",
  );
  const [caveats, setCaveats] = useState(() => defaultCaveatsForRun(defaultRun));
  const [checklist, setChecklist] = useState<QualityReviewChecklist>({
    primaryRuleVerified: true,
    sourcesAndSkuReviewed: false,
    responseIndependenceConfirmed: false,
    stockOrArchivalScopeRecorded: false,
    caveatsAcknowledged: true,
    methodologyExceptionNote: "",
  });

  const [publishing, setPublishing] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
    unmet?: string[];
  } | null>(null);

  const checkedCount = CHECKLIST_ITEMS.filter(([key]) => Boolean(checklist[key])).length;

  async function handlePublish() {
    if (!selectedSawRunId) return;
    setPublishing(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/publications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sawRunId: selectedSawRunId,
          intendedStatus,
          caveats,
          qualityReview: checklist,
        }),
      });
      const json = (await res.json()) as {
        data?: { publication: PublicationRecord };
        error?: { message?: string; details?: { unmetRequirements?: string[] } };
      };

      if (!res.ok || !json.data) {
        setFeedback({
          tone: "error",
          message: json.error?.message ?? "Publikasi ditolak oleh server.",
          unmet: json.error?.details?.unmetRequirements,
        });
        return;
      }

      const pub = json.data.publication;
      setPublications((prev) => [
        pub,
        ...prev.map((p) =>
          p.isCurrent ? { ...p, isCurrent: false, status: "archived" as const } : p,
        ),
      ]);
      setFeedback({
        tone: "success",
        message: `Snapshot berhasil dipublikasikan dengan status ${pub.status.toUpperCase()} dan langsung aktif pada website publik.`,
      });
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <AlertBanner
          tone={feedback.tone}
          title={
            feedback.tone === "error"
              ? "Gerbang Publikasi Memblokir Permintaan"
              : "Snapshot Dipublikasikan"
          }
        >
          <p>{feedback.message}</p>
          {feedback.unmet && feedback.unmet.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              {feedback.unmet.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
        </AlertBanner>
      )}

      {/* Publication Panel */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Publikasikan Snapshot ke Website Publik</CardTitle>
              <CardDescription>
                Hanya satu publikasi yang aktif pada satu waktu. Publikasi{" "}
                <strong>provisional</strong> menayangkan hasil dengan peringatan bersyarat;
                status <strong>final</strong> hanya dibuka setelah seluruh checklist verifikasi
                manusia dikonfirmasi.
              </CardDescription>
            </div>
            <Badge tone={intendedStatus === "final" ? "dark" : "warning"}>
              Mode: {intendedStatus.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {initialSawRuns.length === 0 ? (
            <EmptyState
              title="Belum ada run SAW yang dapat dipublikasikan"
              description="Jalankan perhitungan AHP dan SAW terlebih dahulu sebelum mempublikasikan snapshot ke halaman publik."
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="pub-saw-run">Pilih Run SAW Utama</Label>
                  <Select
                    id="pub-saw-run"
                    value={selectedSawRunId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedSawRunId(nextId);
                      const matched = initialSawRuns.find((r) => r.id === nextId);
                      if (matched) setCaveats(defaultCaveatsForRun(matched));
                    }}
                  >
                    {initialSawRuns.map((r) => (
                      <option key={r.id} value={r.id}>
                        {formatDateTimeJakarta(r.createdAt)} · {r.scenario} (v
                        {r.inputSnapshot.datasetVersion} ·{" "}
                        {r.inputSnapshot.alternativeCodes.length} alt · C6 {r.c6Unit})
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label htmlFor="pub-status">Status Publikasi Tujuan</Label>
                  <Select
                    id="pub-status"
                    value={intendedStatus}
                    onChange={(e) =>
                      setIntendedStatus(e.target.value as "provisional" | "final")
                    }
                  >
                    <option value="provisional">
                      Provisional — Snapshot Penelitian Bersyarat (Direkomendasikan untuk baseline)
                    </option>
                    <option value="final">
                      Final — Memerlukan Seluruh Konfirmasi Verifikasi Manusia
                    </option>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="pub-caveats">Catatan Batasan Publik (Caveats)</Label>
                <Textarea
                  id="pub-caveats"
                  rows={3}
                  value={caveats}
                  onChange={(e) => setCaveats(e.target.value)}
                />
              </div>

              <div
                className={`space-y-3 rounded-lg border p-4 transition-colors ${
                  intendedStatus === "final"
                    ? "border-[#1e3a5f]/30 bg-white"
                    : "border-[#e2e8f0] bg-[#f8fafc]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1e293b]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Checklist Verifikasi Kualitas (Wajib Penuh untuk Status Final)
                  </p>
                  <Badge
                    tone={checkedCount === CHECKLIST_ITEMS.length ? "success" : "neutral"}
                  >
                    {checkedCount} / {CHECKLIST_ITEMS.length} terkonfirmasi
                  </Badge>
                </div>

                <div className="space-y-2.5">
                  {CHECKLIST_ITEMS.map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#1e293b]"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checklist[key])}
                        onChange={(e) =>
                          setChecklist({ ...checklist, [key]: e.target.checked })
                        }
                        className="mt-0.5 h-4 w-4 rounded border-[#cbd5e1] accent-[#1e3a5f]"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={handlePublish} disabled={publishing}>
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  {publishing
                    ? "Memvalidasi & Mempublikasikan..."
                    : `Publikasikan sebagai ${intendedStatus.toUpperCase()}`}
                </Button>
                <span className="text-xs text-[#64748b]">
                  Payload publik disanitasi di server: tidak memuat data mentah responden.
                </span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Publication History */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Publikasi Snapshot</CardTitle>
          <CardDescription>
            Publikasi lama diarsipkan secara otomatis saat snapshot baru diaktifkan.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {publications.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-[#64748b]">
              Belum ada snapshot yang dipublikasikan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-left font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#64748b]">
                    <th className="px-4 py-2.5">Waktu Publikasi</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Skenario</th>
                    <th className="px-4 py-2.5">Peringkat #1</th>
                    <th className="px-4 py-2.5">Status Aktif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]/80">
                  {publications.map((pub) => {
                    const top = pub.publicPayload.saw.items[0];
                    return (
                      <tr key={pub.id} className="hover:bg-[#f8fafc]/60">
                        <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-[#475569]">
                          {formatDateTimeJakarta(pub.publishedAt)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={
                              pub.status === "final"
                                ? "success"
                                : pub.status === "provisional"
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {pub.status.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#475569]">
                          {getScenarioLabel(pub.publicPayload.scenario)}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-[#1e293b]">
                          {top ? `${top.code} — ${top.model}` : "—"}
                        </td>
                        <td className="px-4 py-3">
                          {pub.isCurrent ? (
                            <Badge tone="dark">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Aktif di Publik
                            </Badge>
                          ) : (
                            <span className="text-xs text-[#94a3b8]">Diarsipkan</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Immutable SAW Run History */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Perhitungan SAW (Immutable)</CardTitle>
          <CardDescription>
            Setiap perubahan dataset atau skenario menghasilkan versi perhitungan baru tanpa
            menimpa histori lama.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {initialSawRuns.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-[#64748b]">
              Belum ada histori perhitungan SAW.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-left font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#64748b]">
                    <th className="px-4 py-2.5">Waktu</th>
                    <th className="px-4 py-2.5">Skenario</th>
                    <th className="px-4 py-2.5">Mode AHP</th>
                    <th className="px-4 py-2.5">Dataset</th>
                    <th className="px-4 py-2.5">Alternatif</th>
                    <th className="px-4 py-2.5">Algoritma</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]/80 text-xs">
                  {initialSawRuns.map((run) => (
                    <tr key={run.id} className="hover:bg-[#f8fafc]/60">
                      <td className="px-4 py-3 font-mono whitespace-nowrap text-[#475569]">
                        {formatDateTimeJakarta(run.createdAt)}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#1e293b]">
                        {run.scenario}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#475569]">
                        {run.inputSnapshot.ahpMode}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#475569]">
                        v{run.inputSnapshot.datasetVersion} ({run.inputSnapshot.observedAt})
                      </td>
                      <td
                        className="px-4 py-3 font-mono text-[#1e293b]"
                        title={run.inputSnapshot.alternativeCodes.join(", ")}
                      >
                        {run.inputSnapshot.alternativeCodes.length > 10
                          ? `${run.inputSnapshot.alternativeCodes.length} kandidat (${run.inputSnapshot.alternativeCodes.slice(0, 3).join(", ")} … ${run.inputSnapshot.alternativeCodes[run.inputSnapshot.alternativeCodes.length - 1]})`
                          : run.inputSnapshot.alternativeCodes.join(", ")}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#64748b]">
                        {run.algorithmVersion}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
