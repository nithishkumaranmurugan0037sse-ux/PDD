# GeneRisk Synthetic Sample Datasets (`sample_data/`)

All files in this folder are **100% synthetic test fixtures** formatted to work seamlessly with GeneRisk's VCF parser (`VCFParser` + `geneticsEngine.js`) and Family History schema.

---

## 1. Sample VCF Datasets (`sample_data/vcf/` — 25 Files)

Upload any of these files on the **Upload VCF** page (`/upload-vcf`):

| # | File | Assembly | Clinical / Technical Demo Scenario |
| :--- | :--- | :--- | :--- |
| 01 | `sample_01_healthy_baseline_grch38.vcf` | **GRCh38** | All 12 curated loci homozygous reference (`0/0`) — average population risk |
| 02 | `sample_02_cardiometabolic_elevated_grch38.vcf` | **GRCh38** | Elevated polygenic risk alleles for **T2D** & **CAD** |
| 03 | `sample_03_brca1_pathogenic_carrier_grch38.vcf` | **GRCh38** | Heterozygous (`0/1`) carrier of *BRCA1* `VCV000017658` (**HBOC** alert) |
| 04 | `sample_04_fh_lynch_carrier_grch38.vcf` | **GRCh38** | Carriers of *LDLR* (`VCV000003714`) & *MLH1* (`VCV000089452`) |
| 05 | `sample_05_grch37_hg19_demo.vcf` | **GRCh37** | Multi-assembly GRCh37 (`hg19`) baseline + polygenic variants |
| 06 | `sample_06_t2d_homozygous_high_risk_grch38.vcf` | **GRCh38** | Homozygous `1/1` across all 4 Type 2 Diabetes GWAS loci |
| 07 | `sample_07_cad_high_risk_grch38.vcf` | **GRCh38** | Homozygous `1/1` across `9p21.3`, *LPA*, and *APOE* CAD loci |
| 08 | `sample_08_brca2_pathogenic_carrier_grch38.vcf` | **GRCh38** | Carrier (`0/1`) of *BRCA2* `VCV000055407` frameshift deletion (`CT -> C`) |
| 09 | `sample_09_apob_fh_carrier_grch38.vcf` | **GRCh38** | Carrier (`0/1`) of *APOB* `VCV000030584` (Familial Hypercholesterolemia) |
| 10 | `sample_10_double_brca_carrier_grch38.vcf` | **GRCh38** | Dual *BRCA1* + *BRCA2* pathogenic carrier profile |
| 11 | `sample_11_lynch_only_mlh1_grch38.vcf` | **GRCh38** | Isolated *MLH1* `VCV000089452` Lynch Syndrome carrier |
| 12 | `sample_12_moderate_t2d_cad_het_grch38.vcf` | **GRCh38** | Heterozygous (`0/1`) polygenic cardiometabolic profile |
| 13 | `sample_13_phased_diploid_grch38.vcf` | **GRCh38** | Phased genotypes (`0\|1`, `1\|0`, `1\|1`) testing phased delimiter parsing |
| 14 | `sample_14_compressed_grch38.vcf.gz` | **GRCh38** | Gzip-compressed `.vcf.gz` upload testing backend `gzip` decompression |
| 15 | `sample_15_missing_calls_qc_grch38.vcf` | **GRCh38** | Missing genotypes (`./.`) + background SNPs for Ti/Tv QC testing |
| 16 | `sample_16_grch37_brca1_carrier.vcf` | **GRCh37** | GRCh37 *BRCA1* pathogenic carrier |
| 17 | `sample_17_grch37_cad_elevated.vcf` | **GRCh37** | GRCh37 elevated CAD polygenic risk |
| 18 | `sample_18_grch37_t2d_elevated.vcf` | **GRCh37** | GRCh37 elevated Type 2 Diabetes polygenic risk |
| 19 | `sample_19_grch37_fh_lynch_carrier.vcf` | **GRCh37** | GRCh37 *LDLR*, *APOB*, and *MLH1* pathogenic carriers |
| 20 | `sample_20_grch37_healthy_baseline.vcf` | **GRCh37** | GRCh37 `0/0` healthy baseline across all 12 loci |
| 21 | `sample_21_numeric_chrom_names_grch38.vcf` | **GRCh38** | Numeric chromosomes (`10`, `9`, `17`) testing `chr` prefix normalization |
| 22 | `sample_22_t2d_tcf7l2_only_grch38.vcf` | **GRCh38** | Single-locus *TCF7L2* `1/1` isolated variant test |
| 23 | `sample_23_lpa_apoe_lipid_risk_grch38.vcf` | **GRCh38** | Severe lipid risk (*LPA* `1/1`, *APOE* `1/1`, *LDLR* `0/1`) |
| 24 | `sample_24_multi_sample_pedigree_grch38.vcf` | **GRCh38** | VCFv4.3 multi-sample columns (`PROBAND`, `MOTHER`, `FATHER`) |
| 25 | `sample_25_all_12_loci_full_panel_grch38.vcf` | **GRCh38** | Complete 12-loci panel + background SNPs for full QC & scoring |
| 26 | `sample_26_all_32_variants_10_diseases_grch38.vcf` | **GRCh38** | Full 32-variant panel covering all 10 supported diseases |

---

## 2. Sample Family History Sets (`sample_data/family_history/`)

- `family_history_cardiometabolic.json` / `.csv`
- `family_history_hereditary_cancer.json` / `.csv`
- `family_history_familial_hypercholesterolemia.json` / `.csv`
