class UserProfile {
  final String id;
  final String email;
  final String? fullName;
  final String? displayName;
  final String? dateOfBirth;
  final String? biologicalSex;
  final String? ethnicity;
  final String? phone;

  UserProfile({
    required this.id,
    required this.email,
    this.fullName,
    this.displayName,
    this.dateOfBirth,
    this.biologicalSex,
    this.ethnicity,
    this.phone,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: json['id'] ?? '',
      email: json['email'] ?? '',
      fullName: json['full_name'],
      displayName: json['display_name'],
      dateOfBirth: json['date_of_birth'],
      biologicalSex: json['biological_sex'],
      ethnicity: json['ethnicity'],
      phone: json['phone'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'full_name': fullName,
      'display_name': displayName,
      'date_of_birth': dateOfBirth,
      'biological_sex': biologicalSex,
      'ethnicity': ethnicity,
      'phone': phone,
    };
  }
}
