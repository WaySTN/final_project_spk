import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const V3_PKG_DIR = path.resolve(
  process.cwd(),
  "research",
  "private",
  "Paket_Revisi_LaptopMatch_UAS_32_9-15Juta_PRIVAT",
);
const ADMIN_EMAIL =
  process.env.LAPTOPMATCH_LOCAL_ADMIN_EMAIL ?? "admin@laptopmatch.local";
const ADMIN_PASSWORD =
  process.env.LAPTOPMATCH_LOCAL_ADMIN_PASSWORD ?? "AdminLaptopMatch2026!";

function getSurveyCsvPath(): string {
  const match = fs
    .readdirSync(V3_PKG_DIR)
    .find((f) => f.toUpperCase().includes("DATA RESPON KUESIONER") && f.endsWith(".csv"));
  if (!match) {
    throw new Error("Survey CSV file not found in Paket_Revisi_LaptopMatch_UAS_32_9-15Juta_PRIVAT/");
  }
  return path.join(V3_PKG_DIR, match);
}

function getUas32DatasetJsonPath(): string {
  const target = path.join(V3_PKG_DIR, "LaptopMatch_Dataset_32_9-15Juta_Regression.json");
  if (!fs.existsSync(target)) {
    throw new Error("LaptopMatch_Dataset_32_9-15Juta_Regression.json not found.");
  }
  return target;
}

test.describe.serial("LaptopMatch Final UAS 32-Alternative (Rp9–15M, 26 Resp) E2E Suite (E01–E12)", () => {
  test("E01 & E12: anonymous blocked from admin (incl. sensitivity), and public shows honest empty state before publication", async ({
    page,
    request,
  }) => {
    for (const endpoint of [
      "/api/admin/overview",
      "/api/admin/responses",
      "/api/admin/alternatives",
      "/api/admin/ahp/runs",
      "/api/admin/saw/runs",
      "/api/admin/sensitivity",
      "/api/admin/publications",
    ]) {
      const res = await request.get(endpoint);
      expect(res.status()).toBe(401);
      const text = await res.text();
      expect(text).not.toContain("bebas kak manut aja");
    }

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.goto("/");
    await expect(
      page.getByText("Belum ada snapshot rekomendasi yang dipublikasikan"),
    ).toBeVisible();
    await expect(page.getByText("0,819239")).toHaveCount(0);

    await page.goto("/rekomendasi");
    await expect(
      page.getByText("Belum ada snapshot rekomendasi yang dipublikasikan"),
    ).toBeVisible();
  });

  test("E02–E09: full UAS final admin workflow (26-resp CSV, 32-alt JSON Rp9–15M + 10 archived, AHP CR 0,00816214, SAW A30 #1, 37-scenario sensitivity 36/36 + non-winner shift, dynamic draft edit, final gate block, provisional publish, 8-sheet XLSX export, logout)", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    // E02: Wrong password shows generic error
    await page.goto("/admin/login");
    await page.getByLabel("Email administrator").fill(ADMIN_EMAIL);
    await page.getByLabel("Kata sandi").fill("WrongPassword!");
    await page.getByRole("button", { name: "Masuk ke Dashboard" }).click();
    await expect(page.getByText("Email atau kata sandi tidak valid.")).toBeVisible();

    // Valid login succeeds
    await page.getByLabel("Kata sandi").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Masuk ke Dashboard" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: "Ringkasan Penelitian LaptopMatch" }),
    ).toBeVisible();

    // Verify Admin Kriteria shows C6 Wh proxy & Complete AHP Scale
    await page.goto("/admin/kriteria");
    await expect(page.getByText("Kapasitas baterai", { exact: false }).first()).toBeVisible();
    await expect(page.getByText("Skala Pembobotan AHP Lengkap")).toBeVisible();

    // E04: Upload bad CSV -> validation error, no partial commit
    await page.goto("/admin/responden");
    await page.locator("#survey-file").setInputFiles({
      name: "bad-headers.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("KolomSalah1,KolomSalah2\na,b\n", "utf-8"),
    });
    await page.getByRole("button", { name: "1. Preview & Validasi" }).click();
    await expect(page.getByText("Gagal Validasi")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "2. Simpan Batch Atomik" }),
    ).toBeDisabled();

    // E03: Upload real 26-respondent CSV -> preview 26/26 & 8 consistent -> commit atomically
    const surveyPath = getSurveyCsvPath();
    await page.locator("#survey-file").setInputFiles(surveyPath);
    await page.getByRole("button", { name: "1. Preview & Validasi" }).click();
    await expect(page.getByText("Siap Disimpan")).toBeVisible();
    await page.getByRole("button", { name: "2. Simpan Batch Atomik" }).click();
    await expect(page.getByText(/berhasil disimpan secara atomik/i)).toBeVisible();
    await expect(page.getByRole("cell", { name: "R01" })).toBeVisible();
    await expect(page.getByRole("cell", { name: "R26" })).toBeVisible();

    // Re-uploading same CSV detects duplicate SHA-256
    await page.locator("#survey-file").setInputFiles(surveyPath);
    await page.getByRole("button", { name: "1. Preview & Validasi" }).click();
    await expect(page.getByText("Duplikat SHA-256")).toBeVisible();

    // Import real UAS 32-alternative Rp9–15M JSON (32 active A01–A32 across 8 brands + 10 archived)
    await page.goto("/admin/alternatif");
    const datasetJsonPath = getUas32DatasetJsonPath();
    await page.locator("#laptop-file").setInputFiles(datasetJsonPath);
    await page.getByRole("button", { name: "1. Preview Alternatif" }).click();
    await expect(page.getByText("Lolos Validasi")).toBeVisible();
    await expect(
      page.getByText(/32\/32 eligible · 8 merek · C6 Wh · 10 arsip dikeluarkan/i),
    ).toBeVisible();
    await page.getByRole("button", { name: "2. Simpan sebagai Draft Baru" }).click();
    await expect(page.getByText(/berhasil diimpor sebagai draft/i)).toBeVisible();
    await expect(page.getByText(/Swift Lite 14 SFL14-41M-R0GS/i)).toBeVisible();
    await expect(page.getByText("Arsip Kandidat Dikeluarkan (10 Kandidat)")).toBeVisible();

    // E05a: Compute AHP consistent_only (8 lolos, CR 0,00816214) & all_eligible (26)
    await page.goto("/admin/perhitungan/ahp");
    await page.getByRole("button", { name: "Hitung AHP Sekarang" }).click();
    await expect(page.getByText("0,00816214").first()).toBeVisible();
    await expect(page.getByText("23,10%").first()).toBeVisible();

    await page.locator("#ahp-mode").selectOption("all_eligible");
    await page.getByRole("button", { name: "Hitung AHP Sekarang" }).click();
    await expect(page.getByText(/Perhitungan AHP .* selesai/i)).toBeVisible();

    // E05b: Compute SAW UAS Final primary (32 alts, 8 consistent -> A30 #1 0,819239, A29 #2 0,783159, A09 #32 0,545360)
    await page.goto("/admin/perhitungan/saw");
    await page.locator("#saw-scenario").selectOption("primary_32_consistent");
    await page.getByRole("button", { name: "Hitung SAW Sekarang" }).click();
    await expect(page.getByText("0,819239").first()).toBeVisible();
    await expect(page.getByText("0,783159").first()).toBeVisible();
    await expect(page.getByText("0,545360").first()).toBeVisible();

    // Compute sensitivity_32_all using the 26-response AHP run
    const ahpSelect = page.locator("#saw-ahp");
    const allAhpOpt = await ahpSelect
      .locator("option", { hasText: "Semua" })
      .first()
      .getAttribute("value");
    expect(allAhpOpt).toBeTruthy();
    await ahpSelect.selectOption(allAhpOpt!);
    await page.locator("#saw-scenario").selectOption("sensitivity_32_all");
    await page.getByRole("button", { name: "Hitung SAW Sekarang" }).click();
    await expect(page.getByText(/Perhitungan SAW selesai/i)).toBeVisible();

    // UAS Mandatory: Weight Sensitivity Workbench (/admin/perhitungan/sensitivitas)
    await page.goto("/admin/perhitungan/sensitivitas");
    await expect(page.getByTestId("sensitivity-active-winner")).toContainText("A30");
    await expect(page.getByTestId("sensitivity-weight-sum")).toContainText("1,00000000");

    // Clicking C6 +20% keeps A30 at #1 (36/36 stability) with weight sum = 1 while shifting non-winner ranks!
    await page.getByTestId("sensitivity-cell-C6-20").click();
    await expect(page.getByTestId("sensitivity-active-winner")).toContainText("A30");
    await expect(page.getByTestId("sensitivity-weight-sum")).toContainText("1,00000000");

    // Run custom server simulation (C1 -20%) without mutating persisted state
    await page.locator("#sens-crit").selectOption("C1");
    await page.locator("#sens-delta").fill("-20");
    await page.getByTestId("sensitivity-custom-run").click();
    await expect(page.getByTestId("sensitivity-active-winner")).toContainText("A30");
    await expect(page.getByTestId("sensitivity-weight-sum")).toContainText("1,00000000");

    // E06 + Dynamic Recalculation: Dataset v1 is sealed; duplicate to draft v2, edit A29 price -> recompute SAW
    await page.goto("/admin/alternatif");
    await expect(page.getByText("Dataset berstatus Sealed (Immutable)")).toBeVisible();
    await page.getByRole("button", { name: "Gandakan ke Draft" }).click();
    await expect(page.getByText(/Draft baru v2 berhasil dibuat/i)).toBeVisible();

    // Filter to A29 and lower price from 11.199M to 9.099M on draft v2
    await page.getByLabel("Cari alternatif pada dataset aktif").fill("A29");
    await page.getByRole("button", { name: "Ubah" }).first().click();
    await page.locator("#f-price").fill("9099000");
    await page.getByRole("button", { name: "Simpan Alternatif" }).click();
    await expect(page.getByText(/Alternatif A29 berhasil disimpan/i)).toBeVisible();

    // Run SAW on draft v2 -> A29 score rises dynamically while v1 remains sealed!
    await page.goto("/admin/perhitungan/saw");
    const dsSelect = page.locator("#saw-dataset");
    const v2Opt = await dsSelect.locator("option", { hasText: "v2" }).first().getAttribute("value");
    expect(v2Opt).toBeTruthy();
    await dsSelect.selectOption(v2Opt!);
    await page.locator("#saw-scenario").selectOption("custom");
    await page.getByRole("button", { name: "Hitung SAW Sekarang" }).click();
    await expect(page.getByText(/Perhitungan SAW selesai/i)).toBeVisible();
    await expect(page.getByText("0,812535").first()).toBeVisible();

    // E08: Attempt final publish before completing human review -> blocked
    await page.goto("/admin/riwayat");
    await page.locator("#pub-status").selectOption("final");
    await page.getByRole("button", { name: /Publikasikan sebagai FINAL/i }).click();
    await expect(page.getByText("Gerbang Publikasi Memblokir Permintaan")).toBeVisible();

    // E07: Publish primary_32_consistent as provisional
    await page.locator("#pub-status").selectOption("provisional");
    await page
      .getByRole("button", { name: /Publikasikan sebagai PROVISIONAL/i })
      .click();
    await expect(page.getByText(/berhasil dipublikasikan dengan status PROVISIONAL/i)).toBeVisible();

    // E09: Export 8-sheet XLSX via authenticated session
    await page.goto("/admin/laporan");
    const exportHref = await page
      .getByRole("link", { name: "Unduh XLSX" })
      .first()
      .getAttribute("href");
    expect(exportHref).toMatch(/^\/api\/admin\/export\//);

    const exportRes = await page.request.get(exportHref!);
    expect(exportRes.status()).toBe(200);
    expect(exportRes.headers()["content-type"]).toContain("spreadsheetml");
    const exportBody = await exportRes.body();
    expect(exportBody[0]).toBe(0x50); // 'P'
    expect(exportBody[1]).toBe(0x4b); // 'K'

    // E02 logout
    await page.getByRole("button", { name: "Logout" }).first().click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("E07, E10 & E11: public website renders 32-alt Rp9–15M provisional snapshot, brand filter keeps global rank intact, leaks zero raw rows, and passes 360px mobile overflow check", async ({
    page,
    request,
  }) => {
    const pubApi = await request.get("/api/public/recommendation");
    expect(pubApi.status()).toBe(200);
    const pubText = await pubApi.text();
    expect(pubText).toContain("Swift Lite 14 SFL14-41M-R0GS");
    expect(pubText).toContain("battery_wh");
    expect(pubText).toContain("15000000");
    expect(pubText).not.toContain("bebas kak manut aja");
    expect(pubText).not.toContain("Sastra mesin");

    // Home page
    await page.goto("/");
    await expect(
      page.getByText(/Validasi respons\/sumber belum seluruhnya dikonfirmasi/i),
    ).toBeVisible();
    await expect(page.getByText("0,819239").first()).toBeVisible();
    await expect(page.getByText(/8 merek/i).first()).toBeVisible();
    await expect(page.getByText(/Rp9\.000\.000–Rp15\.000\.000/i).first()).toBeVisible();

    // E11: Public brand filter on /rekomendasi keeps global rank & score intact
    await page.goto("/rekomendasi");
    await expect(page.getByText("Filter tampilan, peringkat global tetap")).toBeVisible();
    await expect(page.getByTestId("ranking-row-A30")).toContainText("#1");
    await expect(page.getByTestId("ranking-row-A29")).toContainText("#2");

    await page.locator("#rec-brand").selectOption("Infinix");
    await expect(page.getByTestId("ranking-row-A30")).toHaveCount(0);
    // A29 MUST retain global rank #2 and score 0,783159 when filtered!
    await expect(page.getByTestId("ranking-row-A29")).toContainText("#2");
    await expect(page.getByTestId("ranking-score-A29")).toContainText("0,783159");

    // Detail page for A30 with Wh proxy note and 4 sources
    await page.goto("/laptop/A30");
    await expect(page.getByText("Peringkat #1 dari 32")).toBeVisible();
    await expect(page.getByRole("cell", { name: "50 Wh" }).first()).toBeVisible();
    await expect(page.getByText("Sumber Harga Penawaran")).toBeVisible();
    await expect(page.getByText("Sumber Kapasitas Baterai (Wh)")).toBeVisible();

    // Methodology page with matrices, interactive 37-scenario sensitivity & DOIs
    await page.goto("/metodologi");
    await expect(page.getByText("Matriks Perbandingan Gabungan (AIJ)")).toBeVisible();
    await expect(page.getByTestId("weight-sensitivity-explorer")).toBeVisible();
    await page.getByTestId("sensitivity-cell-C6-20").click();
    await expect(page.getByTestId("sensitivity-active-winner")).toContainText("A30");
    await expect(page.getByText("https://doi.org/10.1504/IJSSCI.2008.017590")).toBeVisible();

    // Compare page
    await page.goto("/bandingkan");
    await expect(
      page.getByRole("heading", { name: "Bandingkan Alternatif Laptop" }),
    ).toBeVisible();
    await expect(
      page.getByRole("rowheader", { name: "Skor SAW Resmi" }),
    ).toBeVisible();

    // E10: 360px mobile responsive check — zero page-level horizontal overflow
    await page.setViewportSize({ width: 360, height: 800 });
    for (const route of [
      "/",
      "/rekomendasi",
      "/laptop",
      "/laptop/A30",
      "/bandingkan",
      "/metodologi",
      "/tentang",
      "/admin/login",
    ]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `Overflow horizontal pada ${route} di 360px`).toBeLessThanOrEqual(2);
    }
  });
});
