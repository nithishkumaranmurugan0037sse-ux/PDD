class FamilyMember {
  final String id;
  final String conditionName;
  final String relationship;
  final int? ageOfOnset;
  final bool? isMaternal;
  final String? notes;

  FamilyMember({
    required this.id,
    required this.conditionName,
    required this.relationship,
    this.ageOfOnset,
    this.isMaternal,
    this.notes,
  });

  factory FamilyMember.fromJson(Map<String, dynamic> json) {
    return FamilyMember(
      id: json['id'] ?? '',
      conditionName: json['condition_name'] ?? '',
      relationship: json['relationship'] ?? '',
      ageOfOnset: json['age_of_onset'],
      isMaternal: json['is_maternal'],
      notes: json['notes'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'condition_name': conditionName,
      'relationship': relationship,
      'age_of_onset': ageOfOnset,
      'is_maternal': isMaternal,
      'notes': notes,
    };
  }
}
