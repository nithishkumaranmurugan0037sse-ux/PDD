class Finding {
  final String variantId;
  final String geneSymbol;
  final String locus;
  final String userGenotype;
  final String clinicalSignificance;
  final double? oddsRatio;
  final String effectDescription;

  Finding({
    required this.variantId,
    required this.geneSymbol,
    required this.locus,
    required this.userGenotype,
    required this.clinicalSignificance,
    this.oddsRatio,
    required this.effectDescription,
  });

  factory Finding.fromJson(Map<String, dynamic> json) {
    return Finding(
      variantId: json['variant_id'] ?? '',
      geneSymbol: json['gene_symbol'] ?? '',
      locus: '${json['chromosome'] ?? ''}:${json['position'] ?? ''}',
      userGenotype: json['user_genotype'] ?? '',
      clinicalSignificance: json['clinical_significance'] ?? '',
      oddsRatio: json['odds_ratio'] != null ? (json['odds_ratio'] as num).toDouble() : null,
      effectDescription: json['effect_description'] ?? '',
    );
  }
}

class RiskAssessment {
  final String id;
  final String diseaseId;
  final String diseaseName;
  final String modelVersionId;
  final String riskCategory;
  final double? relativeRiskRatio;
  final double? absoluteRiskPercent;
  final double? populationBaselinePercent;
  final String confidenceLevel;
  final String geneticSummary;
  final String lifestyleSummary;
  final String familySummary;
  final String clinicalLimitations;
  final List<String> recommendations;
  final List<Finding> findings;
  final String createdAt;

  RiskAssessment({
    required this.id,
    required this.diseaseId,
    required this.diseaseName,
    required this.modelVersionId,
    required this.riskCategory,
    this.relativeRiskRatio,
    this.absoluteRiskPercent,
    this.populationBaselinePercent,
    required this.confidenceLevel,
    required this.geneticSummary,
    required this.lifestyleSummary,
    required this.familySummary,
    required this.clinicalLimitations,
    required this.recommendations,
    this.findings = const [],
    required this.createdAt,
  });

  factory RiskAssessment.fromJson(Map<String, dynamic> json) {
    return RiskAssessment(
      id: json['id'] ?? '',
      diseaseId: json['disease_id'] ?? '',
      diseaseName: json['disease_name'] ?? '',
      modelVersionId: json['model_version_id'] ?? '',
      riskCategory: json['risk_category'] ?? 'inconclusive_data',
      relativeRiskRatio: json['relative_risk_ratio'] != null
          ? (json['relative_risk_ratio'] as num).toDouble()
          : null,
      absoluteRiskPercent: json['absolute_risk_percent'] != null
          ? (json['absolute_risk_percent'] as num).toDouble()
          : null,
      populationBaselinePercent: json['population_baseline_percent'] != null
          ? (json['population_baseline_percent'] as num).toDouble()
          : null,
      confidenceLevel: json['confidence_level'] ?? 'limited_evidence',
      geneticSummary: json['genetic_contribution_summary'] ?? '',
      lifestyleSummary: json['lifestyle_contribution_summary'] ?? '',
      familySummary: json['family_history_contribution_summary'] ?? '',
      clinicalLimitations: json['clinical_limitations'] ?? '',
      recommendations: List<String>.from(json['actionable_recommendations'] ?? []),
      findings: (json['findings'] as List<dynamic>?)
              ?.map((f) => Finding.fromJson(f))
              .toList() ??
          [],
      createdAt: json['created_at'] ?? '',
    );
  }
}
