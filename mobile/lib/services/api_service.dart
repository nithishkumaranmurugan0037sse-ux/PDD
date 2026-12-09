import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../models/user_profile.dart';
import '../models/disease.dart';
import '../models/risk_assessment.dart';
import '../models/genetic_file.dart';
import '../models/lifestyle.dart';
import '../models/family_member.dart';

class ApiService {
  // Configured via --dart-define=API_BASE_URL=https://your-backend.onrender.com/api
  static const String _envApiBaseUrl = String.fromEnvironment('API_BASE_URL');

  static String get baseUrl {
    if (_envApiBaseUrl.isNotEmpty) {
      return _envApiBaseUrl;
    }
    if (kIsWeb) {
      return '/api';
    }
    if (!kIsWeb && Platform.isAndroid) {
      return 'http://10.0.2.2:8000/api';
    }
    return 'http://127.0.0.1:8000/api';
  }

  static Map<String, String> _headers([String? token]) {
    final map = {'Content-Type': 'application/json'};
    if (token != null) {
      map['Authorization'] = 'Bearer $token';
    }
    return map;
  }

  // --- Auth ---
  static Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: _headers(),
      body: jsonEncode({'email': email, 'password': password}),
    );
    if (res.statusCode != 200) {
      final err = jsonDecode(res.body);
      throw Exception(err['detail'] ?? 'Login failed');
    }
    return jsonDecode(res.body);
  }

  static Future<Map<String, dynamic>> register({
    required String email,
    required String password,
    String? fullName,
    String? displayName,
  }) async {
    final res = await http.post(
      Uri.parse('$baseUrl/auth/register'),
      headers: _headers(),
      body: jsonEncode({
        'email': email,
        'password': password,
        'full_name': fullName,
        'display_name': displayName,
        'consent_given': true,
      }),
    );
    if (res.statusCode != 201) {
      final err = jsonDecode(res.body);
      throw Exception(err['detail'] ?? 'Registration failed');
    }
    return jsonDecode(res.body);
  }

  static Future<UserProfile> getProfile(String token) async {
    final res = await http.get(Uri.parse('$baseUrl/profile'), headers: _headers(token));
    if (res.statusCode != 200) throw Exception('Failed to get profile');
    return UserProfile.fromJson(jsonDecode(res.body));
  }

  static Future<UserProfile> updateProfile(String token, UserProfile profile) async {
    final res = await http.put(
      Uri.parse('$baseUrl/profile'),
      headers: _headers(token),
      body: jsonEncode(profile.toJson()),
    );
    if (res.statusCode != 200) throw Exception('Failed to update profile');
    return UserProfile.fromJson(jsonDecode(res.body));
  }

  static Future<void> logout(String token) async {
    await http.post(Uri.parse('$baseUrl/auth/logout'), headers: _headers(token));
  }

  // --- Lifestyle ---
  static Future<LifestyleData?> getLifestyle(String token) async {
    final res = await http.get(Uri.parse('$baseUrl/lifestyle'), headers: _headers(token));
    if (res.statusCode == 200 && res.body.isNotEmpty && res.body != 'null') {
      return LifestyleData.fromJson(jsonDecode(res.body));
    }
    return null;
  }

  static Future<LifestyleData> saveLifestyle(String token, LifestyleData data) async {
    final res = await http.post(
      Uri.parse('$baseUrl/lifestyle'),
      headers: _headers(token),
      body: jsonEncode(data.toJson()),
    );
    if (res.statusCode != 201) throw Exception('Failed to save lifestyle');
    return LifestyleData.fromJson(jsonDecode(res.body));
  }

  // --- Family History ---
  static Future<List<FamilyMember>> getFamilyHistory(String token) async {
    final res = await http.get(Uri.parse('$baseUrl/family-history'), headers: _headers(token));
    if (res.statusCode != 200) throw Exception('Failed to get family history');
    final list = jsonDecode(res.body) as List;
    return list.map((item) => FamilyMember.fromJson(item)).toList();
  }

  static Future<FamilyMember> addFamilyMember(String token, FamilyMember member) async {
    final res = await http.post(
      Uri.parse('$baseUrl/family-history'),
      headers: _headers(token),
      body: jsonEncode(member.toJson()),
    );
    if (res.statusCode != 201) throw Exception('Failed to add relative');
    return FamilyMember.fromJson(jsonDecode(res.body));
  }

  static Future<void> deleteFamilyMember(String token, String id) async {
    final res = await http.delete(Uri.parse('$baseUrl/family-history/$id'), headers: _headers(token));
    if (res.statusCode != 204 && res.statusCode != 200) throw Exception('Failed to delete relative');
  }

  // --- Genetics & VCF ---
  static Future<List<GeneticFile>> getGeneticFiles(String token) async {
    final res = await http.get(Uri.parse('$baseUrl/genetics/files'), headers: _headers(token));
    if (res.statusCode != 200) throw Exception('Failed to load genetic files');
    final list = jsonDecode(res.body) as List;
    return list.map((item) => GeneticFile.fromJson(item)).toList();
  }

  static Future<String> getSampleVcf() async {
    final res = await http.get(Uri.parse('$baseUrl/genetics/sample-vcf'));
    if (res.statusCode != 200) throw Exception('Failed to fetch synthetic sample VCF');
    return res.body;
  }

  static Future<GeneticFile> uploadVcfBytes({
    required String token,
    required List<int> bytes,
    required String filename,
    String assembly = 'GRCh38',
  }) async {
    final request = http.MultipartRequest('POST', Uri.parse('$baseUrl/genetics/upload'));
    request.headers['Authorization'] = 'Bearer $token';
    request.fields['genome_assembly'] = assembly;
    request.files.add(http.MultipartFile.fromBytes('file', bytes, filename: filename));

    final streamedRes = await request.send();
    final res = await http.Response.fromStream(streamedRes);

    if (res.statusCode != 201) {
      final err = jsonDecode(res.body);
      throw Exception(err['detail'] ?? 'VCF Upload failed');
    }
    return GeneticFile.fromJson(jsonDecode(res.body));
  }

  // --- Diseases Catalog ---
  static Future<List<Disease>> getDiseases() async {
    final res = await http.get(Uri.parse('$baseUrl/diseases'));
    if (res.statusCode != 200) throw Exception('Failed to get disease catalog');
    final list = jsonDecode(res.body) as List;
    return list.map((item) => Disease.fromJson(item)).toList();
  }

  static Future<Disease> getDiseaseDetail(String diseaseId) async {
    final res = await http.get(Uri.parse('$baseUrl/diseases/$diseaseId'));
    if (res.statusCode != 200) throw Exception('Failed to get disease detail');
    return Disease.fromJson(jsonDecode(res.body));
  }

  // --- Risk Engine ---
  static Future<List<RiskAssessment>> evaluateRisk(String token, {String? fileId}) async {
    final res = await http.post(
      Uri.parse('$baseUrl/risk/evaluate'),
      headers: _headers(token),
      body: jsonEncode({'file_id': fileId}),
    );
    if (res.statusCode != 200) {
      final err = jsonDecode(res.body);
      throw Exception(err['detail'] ?? 'Risk evaluation failed');
    }
    final list = jsonDecode(res.body) as List;
    return list.map((item) => RiskAssessment.fromJson(item)).toList();
  }

  static Future<List<RiskAssessment>> getAssessments(String token) async {
    final res = await http.get(Uri.parse('$baseUrl/risk/assessments'), headers: _headers(token));
    if (res.statusCode != 200) throw Exception('Failed to get assessment history');
    final list = jsonDecode(res.body) as List;
    return list.map((item) => RiskAssessment.fromJson(item)).toList();
  }

  // --- Privacy & Account ---
  static Future<Map<String, dynamic>> exportData(String token) async {
    final res = await http.get(Uri.parse('$baseUrl/user/export'), headers: _headers(token));
    if (res.statusCode != 200) throw Exception('Failed to export data');
    return jsonDecode(res.body);
  }

  static Future<void> deleteAccount(String token) async {
    final res = await http.delete(Uri.parse('$baseUrl/user/account'), headers: _headers(token));
    if (res.statusCode != 200) throw Exception('Failed to delete account');
  }
}
