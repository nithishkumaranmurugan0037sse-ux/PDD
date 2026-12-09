class LifestyleData {
  final String smokingStatus;
  final String alcoholIntake;
  final String physicalActivityLevel;
  final double sleepHoursAvg;
  final String dietaryPattern;
  final double bmi;
  final int? bloodPressureSystolic;
  final int? bloodPressureDiastolic;
  final double? fastingGlucose;

  LifestyleData({
    required this.smokingStatus,
    required this.alcoholIntake,
    required this.physicalActivityLevel,
    required this.sleepHoursAvg,
    required this.dietaryPattern,
    required this.bmi,
    this.bloodPressureSystolic,
    this.bloodPressureDiastolic,
    this.fastingGlucose,
  });

  factory LifestyleData.fromJson(Map<String, dynamic> json) {
    return LifestyleData(
      smokingStatus: json['smoking_status'] ?? 'never',
      alcoholIntake: json['alcohol_intake'] ?? 'none',
      physicalActivityLevel: json['physical_activity_level'] ?? 'moderate',
      sleepHoursAvg: (json['sleep_hours_avg'] as num?)?.toDouble() ?? 7.5,
      dietaryPattern: json['dietary_pattern'] ?? 'balanced',
      bmi: (json['bmi'] as num?)?.toDouble() ?? 23.5,
      bloodPressureSystolic: json['blood_pressure_systolic'],
      bloodPressureDiastolic: json['blood_pressure_diastolic'],
      fastingGlucose: (json['fasting_glucose_mg_dl'] as num?)?.toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'smoking_status': smokingStatus,
      'alcohol_intake': alcoholIntake,
      'physical_activity_level': physicalActivityLevel,
      'sleep_hours_avg': sleepHoursAvg,
      'dietary_pattern': dietaryPattern,
      'bmi': bmi,
      'blood_pressure_systolic': bloodPressureSystolic,
      'blood_pressure_diastolic': bloodPressureDiastolic,
      'fasting_glucose_mg_dl': fastingGlucose,
    };
  }
}
