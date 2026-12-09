class Disease {
  final String id;
  final String name;
  final String category;
  final String overview;
  final String biologicalBasis;
  final List<String> keyGenes;
  final List<String> symptoms;
  final List<String> riskFactors;
  final List<String> preventionGuidelines;
  final List<String> screeningRecommendations;
  final String consultationAdvice;
  final List<dynamic> evidenceSources;

  Disease({
    required this.id,
    required this.name,
    required this.category,
    required this.overview,
    this.biologicalBasis = '',
    this.keyGenes = const [],
    this.symptoms = const [],
    this.riskFactors = const [],
    this.preventionGuidelines = const [],
    this.screeningRecommendations = const [],
    this.consultationAdvice = '',
    this.evidenceSources = const [],
  });

  factory Disease.fromJson(Map<String, dynamic> json) {
    return Disease(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      category: json['category'] ?? '',
      overview: json['overview'] ?? '',
      biologicalBasis: json['biological_basis'] ?? '',
      keyGenes: List<String>.from(json['key_genes'] ?? []),
      symptoms: List<String>.from(json['symptoms'] ?? []),
      riskFactors: List<String>.from(json['risk_factors'] ?? []),
      preventionGuidelines: List<String>.from(json['prevention_guidelines'] ?? []),
      screeningRecommendations: List<String>.from(json['screening_recommendations'] ?? []),
      consultationAdvice: json['consultation_advice'] ?? '',
      evidenceSources: json['evidence_sources'] ?? [],
    );
  }
}
