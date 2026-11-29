import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CRITERION_CODES,
  runAhpGroup,
  runSaw,
  runWeightSensitivitySuite,
} from "@/lib/decision";
import { parseLaptopFile, parseSurveyFile } from "@/lib/import";
import { LocalJsonRepository } from "@/lib/repositories/local-repository";

const PKG_DIR = path.resolve(
  process.cwd(),
  "research",
  "private",
  "Paket_Revisi_LaptopMatch_UAS_32_9-15Juta_PRIVAT",
);

const JSON_FILE = path.join(PKG_DIR, "LaptopMatch_Dataset_32_9-15Juta_Regression.json");
const XLSX_FILE = path.join(PKG_DIR, "SPK_Kelompok_13_AHP_SAW_9-15Juta_Rapi_32_Alternatif.xlsx");
const CSV_FILE = fs.existsSync(PKG_DIR)
  ? fs
      .readdirSync(PKG_DIR)
      .filter((f) => f.toLowerCase().endsWith(".csv"))
      .map((f) => path.join(PKG_DIR, f))[0] ?? null
  : null;

const HAS_PRIVATE_V3_PACKAGE =
  Boolean(CSV_FILE && fs.existsSync(CSV_FILE)) &&
  fs.existsSync(JSON_FILE) &&
  fs.existsSync(XLSX_FILE);

const TOL = 1e-7;

interface ExpectedV3RegressionJson {
  dataset_version: string;
  source_sha256: string;
  scope: {
    price_min: number;
    price_max: number;
    observed_price_min: number;
    observed_price_max: number;
    alternatives: number;
    candidate_count: number;
    brand_count: number;
    respondent_count: number;
    included_respondent_count: number;
    excluded_respondent_count: number;
  };
  alternatives: Array<{ code: string; legacy_research_code: string; brand: string; price_idr: number }>;
  excluded_candidates: Array<{ code: string; legacy_research_code: string }>;
  verification: {
    source_hashes: Record<string, string>;
  };
  expected_regression: {
    tolerance: number;
    individual_consistency: Array<{
      code: string;
      lambda_max: number;
      ci: number;
      cr: number;
      included: boolean;
    }>;
    included_respondent_codes: string[];
    group_matrix: number[][];
    lambda_max: number;
    ci: number;
    group_cr: number;
    weights: number[];
    normalization_reference: number[];
    ranking: Array<{
      code: string;
      rank: number;
      score: number;
      normalized: number[];
      contributions: number[];
    }>;
    sensitivity: Array<{
      label: string;
      criterion: string | null;
      relative_delta: number;
      weights: number[];
      weight_sum: number;
      winner_code: string;
      max_score: number;
      results: Array<{
        code: string;
        score: number;
        rank: number;
        rank_change: number;
      }>;
    }>;
  };
}

function sha256File(filePath: string): string {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

describe.skipIf(!HAS_PRIVATE_V3_PACKAGE)(
  "UAS Final 32-Alternative (Rp9–15M) & 26-Respondent Full Regression Suite",
  () => {
    it("verifies SHA-256 hashes of all source artifacts against JSON verification.source_hashes", () => {
      const fixture = JSON.parse(
        fs.readFileSync(JSON_FILE, "utf-8"),
      ) as ExpectedV3RegressionJson;

      expect(sha256File(XLSX_FILE)).toBe(fixture.source_sha256);
      for (const [filename, expectedHash] of Object.entries(
        fixture.verification.source_hashes,
      )) {
        const full = path.join(PKG_DIR, filename);
        expect(fs.existsSync(full), `Missing file ${filename}`).toBe(true);
        expect(sha256File(full)).toBe(expectedHash);
      }
    });

    it("parses both 32-alternative JSON and 16-sheet XLSX identically (A01–A32, 8 brands, 10 excluded, Rp9–15M)", async () => {
      const jsonPreview = await parseLaptopFile(
        path.basename(JSON_FILE),
        fs.readFileSync(JSON_FILE),
        "2026-11-28",
      );
      const xlsxPreview = await parseLaptopFile(
        path.basename(XLSX_FILE),
        fs.readFileSync(XLSX_FILE),
        "2026-11-28",
      );

      expect(jsonPreview.ok).toBe(true);
      expect(xlsxPreview.ok).toBe(true);
      expect(jsonPreview.datasetKey).toBe("spk13-2026-11-28-9-15jt-32");
      expect(jsonPreview.priceMinIdr).toBe(9_000_000);
      expect(jsonPreview.priceMaxIdr).toBe(15_000_000);
      expect(jsonPreview.c6Metric).toBe("battery_wh");
      expect(jsonPreview.c6Unit).toBe("Wh");
      expect(jsonPreview.rows).toHaveLength(32);
      expect(xlsxPreview.rows).toHaveLength(32);
      expect(jsonPreview.summary.brandCount).toBe(8);
      expect(xlsxPreview.summary.brandCount).toBe(8);
      expect(jsonPreview.excludedCandidates).toHaveLength(10);
      expect(xlsxPreview.excludedCandidates).toHaveLength(10);
      expect(jsonPreview.candidateCount).toBe(42);
      expect(xlsxPreview.candidateCount).toBe(42);

      // Verify sequential A01..A32 codes & legacy_research_code mapping parity
      expect(jsonPreview.rows.map((r) => r.code)).toEqual(
        xlsxPreview.rows.map((r) => r.code),
      );
      expect(jsonPreview.rows[0]!.code).toBe("A01");
      expect(jsonPreview.rows[29]!.code).toBe("A30");
      expect(jsonPreview.rows[29]!.legacyResearchCode).toBe("A47");
      expect(jsonPreview.rows[8]!.code).toBe("A09");
      expect(jsonPreview.rows[8]!.legacyResearchCode).toBe("A14");
      expect(jsonPreview.rows[31]!.code).toBe("A32");

      // Exact numeric & source count parity across all 32 alternatives (128 source URLs)
      let totalSources = 0;
      for (let i = 0; i < 32; i++) {
        const jr = jsonPreview.rows[i]!;
        const xr = xlsxPreview.rows[i]!;
        expect(jr.brand).toBe(xr.brand);
        expect(jr.priceIdr).toBe(xr.priceIdr);
        expect(jr.cpuMark).toBe(xr.cpuMark);
        expect(jr.ramGb).toBe(xr.ramGb);
        expect(jr.ssdGb).toBe(xr.ssdGb);
        expect(jr.weightKg).toBeCloseTo(xr.weightKg, 6);
        expect(jr.batteryWh).toBeCloseTo(xr.batteryWh!, 6);
        expect(jr.batteryHours).toBeNull();
        expect(jr.legacyResearchCode).toBe(xr.legacyResearchCode);
        expect(jr.sources).toHaveLength(4);
        totalSources += jr.sources.length;
      }
      expect(totalSources).toBe(128);
    });

    it("matches all 26 individual CRs, AHP group matrix/weights, 32 SAW scores/R/wR, and all 37×32 sensitivity scenarios within 1e-7", async () => {
      const fixture = JSON.parse(
        fs.readFileSync(JSON_FILE, "utf-8"),
      ) as ExpectedV3RegressionJson;
      const exp = fixture.expected_regression;

      // 1. Parse raw 26-row CSV
      const survey = await parseSurveyFile(
        path.basename(CSV_FILE!),
        fs.readFileSync(CSV_FILE!),
      );
      expect(survey.ok).toBe(true);
      expect(survey.rows).toHaveLength(26);
      expect(survey.summary.eligibleRows).toBe(26);
      expect(survey.summary.consistentPreviewCount).toBe(8);
      expect(survey.summary.inconsistentPreviewCount).toBe(18);
      // Every respondent has 15 parsed pairwise values (390 total)
      expect(
        survey.rows.reduce((sum, r) => sum + r.numericValues.length, 0),
      ).toBe(390);
      // Timestamps parsed cleanly from DD/MM/YYYY HH:mm:ss
      expect(survey.rows.every((r) => r.submittedAt !== null)).toBe(true);

      // 2. Dynamic AHP computation from CSV
      const ahp = runAhpGroup(
        survey.rows.map((r) => ({
          id: r.code,
          code: r.code,
          eligible: r.eligible,
          values: r.numericValues,
        })),
        "consistent_only",
      );

      expect(ahp.includedIds).toEqual(exp.included_respondent_codes);
      expect(ahp.includedIds).toEqual([
        "R04",
        "R06",
        "R09",
        "R11",
        "R13",
        "R15",
        "R16",
        "R25",
      ]);
      expect(ahp.excludedIds).toHaveLength(18);
      expect(ahp.passesCr).toBe(true);
      expect(Math.abs(ahp.lambdaMax - exp.lambda_max)).toBeLessThan(TOL);
      expect(Math.abs(ahp.ci - exp.ci)).toBeLessThan(TOL);
      expect(Math.abs(ahp.cr - exp.group_cr)).toBeLessThan(TOL);

      // All 26 individual CRs & inclusion decisions
      expect(ahp.individualResults).toHaveLength(26);
      for (let i = 0; i < 26; i++) {
        const actualInd = ahp.individualResults[i]!;
        const expInd = exp.individual_consistency[i]!;
        expect(actualInd.code).toBe(expInd.code);
        expect(actualInd.passesCr).toBe(expInd.included);
        expect(Math.abs((actualInd.lambdaMax ?? 0) - expInd.lambda_max)).toBeLessThan(TOL);
        expect(Math.abs((actualInd.ci ?? 0) - expInd.ci)).toBeLessThan(TOL);
        expect(Math.abs((actualInd.cr ?? 0) - expInd.cr)).toBeLessThan(TOL);
      }

      // All 6 weights & 36 group matrix cells
      const weightSum = ahp.weights.reduce((acc, w) => acc + w, 0);
      expect(Math.abs(weightSum - 1)).toBeLessThan(TOL);
      for (let i = 0; i < 6; i++) {
        expect(Math.abs(ahp.weights[i]! - exp.weights[i]!)).toBeLessThan(TOL);
        for (let j = 0; j < 6; j++) {
          expect(
            Math.abs(ahp.aggregateMatrix[i]![j]! - exp.group_matrix[i]![j]!),
          ).toBeLessThan(TOL);
        }
      }

      // 3. Dynamic SAW computation from parsed JSON alternatives (ignoring expected_regression!)
      const laptops = await parseLaptopFile(
        path.basename(JSON_FILE),
        fs.readFileSync(JSON_FILE),
        "2026-11-28",
      );
      expect(laptops.ok).toBe(true);

      const saw = runSaw({
        weights: ahp.weights,
        alternatives: laptops.rows.map((r) => ({
          id: r.code,
          code: r.code,
          model: r.model,
          sku: r.sku,
          criteria: {
            C1: r.priceIdr,
            C2: r.cpuMark,
            C3: r.ramGb,
            C4: r.ssdGb,
            C5: r.weightKg,
            C6: r.batteryWh!,
          },
        })),
        scenario: "primary_32_consistent",
        c6Metric: "battery_wh",
        ahpMode: "consistent_only",
        priceMinIdr: 9_000_000,
        priceMaxIdr: 15_000_000,
      });

      // Normalization references C1..C6: 9.099.000, 28.070, 16, 1.000, 0,99, 75
      CRITERION_CODES.forEach((code, idx) => {
        expect(
          Math.abs(saw.extrema[code].value - exp.normalization_reference[idx]!),
        ).toBeLessThan(TOL);
      });

      // All 32 scores, 192 normalized R, 192 contributions wR, and 32 ranks
      expect(saw.results).toHaveLength(32);
      expect(saw.results[0]!.code).toBe("A30");
      expect(saw.results[1]!.code).toBe("A29");
      expect(saw.results[2]!.code).toBe("A19");
      expect(saw.results[3]!.code).toBe("A20");
      expect(saw.results[4]!.code).toBe("A18");
      expect(saw.results[5]!.code).toBe("A22");
      expect(saw.results[31]!.code).toBe("A09");

      for (const expRow of exp.ranking) {
        const actual = saw.results.find((r) => r.code === expRow.code);
        expect(actual, `Missing SAW result for ${expRow.code}`).toBeDefined();
        expect(actual!.rank).toBe(expRow.rank);
        expect(Math.abs(actual!.score - expRow.score)).toBeLessThan(TOL);
        CRITERION_CODES.forEach((code, idx) => {
          expect(
            Math.abs(actual!.normalizedValues[code] - expRow.normalized[idx]!),
          ).toBeLessThan(TOL);
          expect(
            Math.abs(actual!.weightedValues[code] - expRow.contributions[idx]!),
          ).toBeLessThan(TOL);
        });
      }

      // 4. Full 37-scenario × 32-alternative (1,184 scores + 1,184 ranks + 222 weights)
      const wsSuite = runWeightSensitivitySuite({
        baseWeights: ahp.weights,
        baselineItems: saw.results.map((r) => ({
          code: r.code,
          model: r.model,
          normalizedValues: r.normalizedValues,
          weightedValues: r.weightedValues,
          criteriaValues: r.criteriaValues,
          score: r.score,
          rank: r.rank,
        })),
      });

      expect(wsSuite.totalScenarios).toBe(37);
      expect(wsSuite.perturbedScenarioCount).toBe(36);
      expect(wsSuite.baselineWinnerCode).toBe("A30");
      expect(wsSuite.baselineWinnerWinsCount).toBe(36);
      expect(wsSuite.baselineWinnerStabilityPct).toBeCloseTo(100, 6);
      expect(wsSuite.winnerChangeScenarios).toHaveLength(0);

      let checkedScores = 0;
      for (const expSc of exp.sensitivity) {
        const actualSc = wsSuite.scenarios.find((s) => s.label === expSc.label);
        expect(actualSc, `Missing scenario ${expSc.label}`).toBeDefined();
        expect(actualSc!.winnerCode).toBe(expSc.winner_code);
        expect(Math.abs(actualSc!.weightSum - 1)).toBeLessThan(TOL);
        expect(Math.abs(actualSc!.maxScore - expSc.max_score)).toBeLessThan(TOL);

        for (let i = 0; i < 6; i++) {
          expect(
            Math.abs(actualSc!.weights[i]! - expSc.weights[i]!),
          ).toBeLessThan(TOL);
        }
        for (const expRes of expSc.results) {
          const actRes = actualSc!.results.find((r) => r.code === expRes.code)!;
          expect(actRes.rank).toBe(expRes.rank);
          expect(actRes.rankDelta).toBe(expRes.rank_change);
          expect(Math.abs(actRes.score - expRes.score)).toBeLessThan(TOL);
          checkedScores += 1;
        }
      }
      expect(checkedScores).toBe(37 * 32);
    });

    it("dynamically recalculates SAW on draft edit and keeps sealed historical versions isolated", async () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "laptopmatch-v3-"));
      const storePath = path.join(tmpDir, "store.json");
      const repo = new LocalJsonRepository(storePath);

      try {
        const survey = await parseSurveyFile(
          path.basename(CSV_FILE!),
          fs.readFileSync(CSV_FILE!),
        );
        const batch = await repo.createResponseBatch({
          filename: survey.filename,
          sheetName: survey.sheetName,
          sha256: survey.sha256,
          importedBy: "test-admin",
          rows: survey.rows,
        });

        // Duplicate CSV import must be rejected (idempotency guard)
        await expect(
          repo.createResponseBatch({
            filename: survey.filename,
            sheetName: survey.sheetName,
            sha256: survey.sha256,
            importedBy: "test-admin",
            rows: survey.rows,
          }),
        ).rejects.toThrow(/SHA-256/i);

        const laptops = await parseLaptopFile(
          path.basename(JSON_FILE),
          fs.readFileSync(JSON_FILE),
          "2026-11-28",
        );

        const ds1 = await repo.createAlternativeDataset({
          datasetKey: laptops.datasetKey,
          label: "Dataset Final 32 Alt (Sealed Baseline)",
          sourceFilename: laptops.filename,
          sourceHash: laptops.sha256,
          observedAt: laptops.observedAt,
          priceMinIdr: laptops.priceMinIdr,
          priceMaxIdr: laptops.priceMaxIdr,
          c6Metric: laptops.c6Metric,
          c6Unit: laptops.c6Unit,
          c6Definition: laptops.c6Definition,
          candidateCount: laptops.candidateCount,
          excludedCandidates: laptops.excludedCandidates,
          createdBy: "test-admin",
          alternatives: laptops.rows.map((r) => ({ ...r })),
        });

        await repo.sealDataset(ds1.id);

        // Duplicate to draft v2 and reduce A29 price from 11,199,000 -> 9,099,000
        const draft = await repo.duplicateDatasetToDraft(ds1.id, "test-admin");
        const draftDetail = (await repo.getAlternativeDataset(draft.id))!;
        const a29 = draftDetail.alternatives.find((a) => a.code === "A29")!;
        expect(a29.priceIdr).toBe(11_199_000);

        await repo.upsertDraftAlternative({
          ...a29,
          priceIdr: 9_099_000,
          sources: a29.sources.map((s) => ({
            sourceType: s.sourceType,
            url: s.url,
            observedAt: s.observedAt,
            evidenceLevel: s.evidenceLevel,
            notes: s.notes,
          })),
        });

        // Verify sealed ds1 untouched
        const sealedAfter = (await repo.getAlternativeDataset(ds1.id))!;
        expect(
          sealedAfter.alternatives.find((a) => a.code === "A29")!.priceIdr,
        ).toBe(11_199_000);

        // Dynamic SAW recalculation on modified draft matches independent formula
        const batchDetail = (await repo.getResponseBatch(batch.id))!;
        const ahp = runAhpGroup(
          batchDetail.responses.map((r) => ({
            id: r.id,
            code: r.code,
            eligible: r.validationStatus === "eligible",
            values: r.parsedAnswers.map((a) => a.numericValue),
          })),
          "consistent_only",
        );

        const modifiedDetail = (await repo.getAlternativeDataset(draft.id))!;
        const sawModified = runSaw({
          weights: ahp.weights,
          alternatives: modifiedDetail.alternatives.map((a) => ({
            id: a.id,
            code: a.code,
            model: a.model,
            criteria: {
              C1: a.priceIdr,
              C2: a.cpuMark,
              C3: a.ramGb,
              C4: a.ssdGb,
              C5: a.weightKg,
              C6: a.batteryWh!,
            },
          })),
          scenario: "primary_32_consistent",
          c6Metric: "battery_wh",
          priceMinIdr: 9_000_000,
          priceMaxIdr: 15_000_000,
        });

        // Independent manual score for A29 at Rp9.099.000 (C1 norm becomes 1.0 instead of 9099000/11199000)
        const a29Mod = sawModified.results.find((r) => r.code === "A29")!;
        const expectedDeltaC1 =
          ahp.weights[0]! * (1 - 9_099_000 / 11_199_000);
        const baselineA29Score = 0.783159053259;
        expect(
          Math.abs(a29Mod.score - (baselineA29Score + expectedDeltaC1)),
        ).toBeLessThan(1e-6);
        expect(a29Mod.normalizedValues.C1).toBeCloseTo(1, 10);
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });
  },
);
