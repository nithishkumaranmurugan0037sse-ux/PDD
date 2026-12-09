import io
import pytest
from app.genetics.vcf_parser import VCFParser
from app.genetics.annotation_db import find_variant_match

SAMPLE_VCF_TEXT = """##fileformat=VCFv4.2
##reference=GRCh38
#CHROM	POS	ID	REF	ALT	QUAL	FILTER	INFO	FORMAT	SAMPLE
chr10	112998590	rs7903146	C	T	99	PASS	.	GT	0/1
chr9	22124477	rs10757278	A	G	99	PASS	.	GT	1/1
chr1	1000	.	A	C	50	PASS	.	GT	0/0
chr2	2000	.	G	A	60	PASS	.	GT	./.
"""

MALFORMED_VCF_TEXT = """##fileformat=VCFv4.2
#CHROM	POS	ID	REF	ALT	QUAL	FILTER	INFO	FORMAT	SAMPLE
chr1	NOT_A_POS	rs1	A	G	99	PASS	.	GT	0/1
chr2	-50	rs2	A	G	99	PASS	.	GT	0/1
chr3	300	rs3	INVALID_BASE	G	99	PASS	.	GT	0/1
short_line
chr10	112998590	rs7903146	C	T	99	PASS	.	GT	0/1
"""

def test_vcf_parser_valid_stream():
    parser = VCFParser(target_assembly="GRCh38")
    stream = io.StringIO(SAMPLE_VCF_TEXT)
    result = parser.parse_stream(stream)

    assert result.assembly == "GRCh38"
    assert result.fileformat == "VCFv4.2"
    assert result.valid_variants == 4
    assert result.missing_genotypes == 1 # 4th line is ./.
    assert result.skipped_malformed == 0
    assert len(result.annotated_findings) >= 2 # rs7903146 and rs10757278

def test_vcf_parser_malformed_handling():
    parser = VCFParser(target_assembly="GRCh38")
    stream = io.StringIO(MALFORMED_VCF_TEXT)
    result = parser.parse_stream(stream)

    # 4 invalid records should be safely skipped
    assert result.skipped_malformed == 4
    # 1 valid record should succeed
    assert result.valid_variants == 1
    assert len(result.annotated_findings) == 1

def test_vcf_parser_assembly_isolation():
    # Attempting to match GRCh37 position in GRCh38 mode should NOT match silently
    match_grch38 = find_variant_match("chr10", 112998590, "C", "T", "GRCh38")
    assert match_grch38 is not None
    assert match_grch38["variant_id"] == "rs7903146"

    # Pos 112998590 in GRCh37 should be None
    match_wrong_assembly = find_variant_match("chr10", 112998590, "C", "T", "GRCh37")
    assert match_wrong_assembly is None
