class GeneticFile {
  final String id;
  final String filename;
  final int fileSizeBytes;
  final String genomeAssembly;
  final String status;
  final int totalVariantsDetected;
  final int annotatedVariantsCount;
  final String createdAt;

  GeneticFile({
    required this.id,
    required this.filename,
    required this.fileSizeBytes,
    required this.genomeAssembly,
    required this.status,
    required this.totalVariantsDetected,
    required this.annotatedVariantsCount,
    required this.createdAt,
  });

  factory GeneticFile.fromJson(Map<String, dynamic> json) {
    return GeneticFile(
      id: json['id'] ?? '',
      filename: json['filename'] ?? '',
      fileSizeBytes: json['file_size_bytes'] ?? 0,
      genomeAssembly: json['genome_assembly'] ?? 'GRCh38',
      status: json['status'] ?? 'completed',
      totalVariantsDetected: json['total_variants_detected'] ?? 0,
      annotatedVariantsCount: json['annotated_variants_count'] ?? 0,
      createdAt: json['created_at'] ?? '',
    );
  }
}
