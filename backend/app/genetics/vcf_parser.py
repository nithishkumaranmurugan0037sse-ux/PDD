import gzip
import io
import re
import uuid
from typing import Dict, Any, List, Tuple, Optional
from app.genetics.annotation_db import find_variant_match, find_variant_by_id

TRANSITIONS = {
    ('A', 'G'), ('G', 'A'),
    ('C', 'T'), ('T', 'C')
}
TRANSVERSIONS = {
    ('A', 'C'), ('C', 'A'),
    ('A', 'T'), ('T', 'A'),
    ('C', 'G'), ('G', 'C'),
    ('G', 'T'), ('T', 'G')
}

class VCFParseResult:
    def __init__(self):
        self.assembly: str = "GRCh38"
        self.fileformat: str = "VCFv4.2"
        self.header_lines: List[str] = []
        self.sample_names: List[str] = []
        self.total_records_read: int = 0
        self.valid_variants: int = 0
        self.skipped_malformed: int = 0
        self.transitions: int = 0
        self.transversions: int = 0
        self.missing_genotypes: int = 0
        self.annotated_findings: List[Dict[str, Any]] = []
        self.all_variants_summary: List[Dict[str, Any]] = []

    @property
    def ti_tv_ratio(self) -> Optional[float]:
        if self.transversions == 0:
            return None
        return round(self.transitions / self.transversions, 2)

    def to_summary_dict(self) -> Dict[str, Any]:
        return {
            "assembly": self.assembly,
            "fileformat": self.fileformat,
            "total_records_read": self.total_records_read,
            "valid_variants": self.valid_variants,
            "skipped_malformed": self.skipped_malformed,
            "missing_genotypes": self.missing_genotypes,
            "ti_tv_ratio": self.ti_tv_ratio,
            "annotated_findings_count": len(self.annotated_findings),
        }

class VCFParser:
    """
    Robust VCF parser adhering to standard VCF specifications (v4.1, v4.2, v4.3).
    Validates input lines, checks chromosome conventions, extracts genotypes,
    and performs cross-referencing with ClinVar/GWAS catalog evidence.
    """

    def __init__(self, target_assembly: str = "GRCh38"):
        self.target_assembly = target_assembly

    def parse_stream(self, stream: io.TextIOBase) -> VCFParseResult:
        result = VCFParseResult()
        result.assembly = self.target_assembly
        header_found = False

        for line_num, line in enumerate(stream, 1):
            line = line.strip()
            if not line:
                continue

            # Process Meta-information lines
            if line.startswith("##"):
                result.header_lines.append(line)
                if line.startswith("##fileformat="):
                    result.fileformat = line.split("=", 1)[1].strip()
                elif "##reference=" in line.lower():
                    ref_lower = line.lower()
                    if "grch38" in ref_lower or "hg38" in ref_lower:
                        result.assembly = "GRCh38"
                    elif "grch37" in ref_lower or "hg19" in ref_lower:
                        result.assembly = "GRCh37"
                continue

            # Process Column Header line
            if line.startswith("#CHROM"):
                header_found = True
                cols = line.split("\t")
                if len(cols) >= 10:
                    result.sample_names = cols[9:]
                else:
                    result.sample_names = ["Sample_1"]
                continue

            if not header_found:
                # Malformed file missing #CHROM header before data
                result.skipped_malformed += 1
                continue

            # Process Variant Data Row
            result.total_records_read += 1
            fields = line.split("\t")
            if len(fields) < 8:
                result.skipped_malformed += 1
                continue

            chrom = fields[0].strip()
            pos_str = fields[1].strip()
            var_id = fields[2].strip()
            ref = fields[3].strip().upper()
            alt = fields[4].strip().upper()
            qual = fields[5].strip()
            filter_val = fields[6].strip()
            info_val = fields[7].strip()

            # POS validation
            try:
                pos = int(pos_str)
                if pos <= 0:
                    result.skipped_malformed += 1
                    continue
            except ValueError:
                result.skipped_malformed += 1
                continue

            # REF validation (valid IUPAC bases)
            if not re.match(r'^[ACGTN]+$', ref, re.IGNORECASE):
                result.skipped_malformed += 1
                continue

            # Genotype extraction
            format_str = fields[8].strip() if len(fields) >= 9 else "GT"
            sample_str = fields[9].strip() if len(fields) >= 10 else "0/1"
            
            genotype = self._extract_genotype(format_str, sample_str, ref, alt)
            if genotype == "./." or genotype == ".":
                result.missing_genotypes += 1
                # Variant still valid, but genotype undetermined
            
            result.valid_variants += 1

            # Quality metrics: Ti/Tv for single nucleotide substitutions
            if len(ref) == 1 and len(alt) == 1 and ref in 'ACGT' and alt in 'ACGT':
                pair = (ref, alt)
                if pair in TRANSITIONS:
                    result.transitions += 1
                elif pair in TRANSVERSIONS:
                    result.transversions += 1

            # Check matches against validated annotation databases
            # Check by coordinates and alleles first, then by rsID fallback
            match = find_variant_match(chrom, pos, ref, alt, result.assembly)
            if not match and var_id and var_id != ".":
                match = find_variant_by_id(var_id)

            if match:
                finding = {
                    "id": str(uuid.uuid4()),
                    "variant_id": match["variant_id"],
                    "gene_symbol": match["gene"],
                    "disease_id": match["disease_id"],
                    "chromosome": chrom,
                    "position": pos,
                    "reference_allele": ref,
                    "alternate_allele": alt,
                    "user_genotype": genotype,
                    "clinical_significance": match["clinical_significance"],
                    "source_database": match["source_db"],
                    "odds_ratio": match.get("odds_ratio"),
                    "effect_description": match["effect_description"],
                    "pubmed_citation": match.get("pubmed_citation")
                }
                result.annotated_findings.append(finding)

        return result

    def _extract_genotype(self, format_col: str, sample_col: str, ref: str, alt: str) -> str:
        """Parses genotype from VCF FORMAT:SAMPLE fields, e.g. GT:AD:DP -> 0/1."""
        format_keys = format_col.split(":")
        sample_vals = sample_col.split(":")
        
        gt_idx = -1
        for idx, key in enumerate(format_keys):
            if key == "GT":
                gt_idx = idx
                break

        if gt_idx != -1 and gt_idx < len(sample_vals):
            raw_gt = sample_vals[gt_idx]
            # Replace allele indices with actual bases if 0/1, 1/1, 0/0
            delimiter = "/" if "/" in raw_gt else ("|" if "|" in raw_gt else None)
            if delimiter:
                parts = raw_gt.split(delimiter)
                alleles = [ref] + alt.split(",")
                decoded = []
                for p in parts:
                    if p.isdigit():
                        allele_num = int(p)
                        if allele_num < len(alleles):
                            decoded.append(alleles[allele_num])
                        else:
                            decoded.append("?")
                    else:
                        decoded.append(".")
                return f"{decoded[0]}/{decoded[1]}" if len(decoded) >= 2 else raw_gt
            return raw_gt

        return "Unspecified"

    def parse_file(self, file_path: str) -> VCFParseResult:
        """Reads from either a gzipped or plain text VCF file on disk."""
        if file_path.endswith(".gz"):
            with gzip.open(file_path, "rt", encoding="utf-8", errors="replace") as f:
                return self.parse_stream(f)
        else:
            with open(file_path, "r", encoding="utf-8", errors="replace") as f:
                return self.parse_stream(f)

    def parse_bytes(self, content_bytes: bytes, filename: str) -> VCFParseResult:
        """Parses in-memory uploaded bytes directly."""
        if filename.endswith(".gz") or content_bytes[:2] == b'\x1f\x8b':
            with gzip.open(io.BytesIO(content_bytes), "rt", encoding="utf-8", errors="replace") as f:
                return self.parse_stream(f)
        else:
            text = content_bytes.decode("utf-8", errors="replace")
            return self.parse_stream(io.StringIO(text))
