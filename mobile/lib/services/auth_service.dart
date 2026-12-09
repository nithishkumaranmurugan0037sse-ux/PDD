import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user_profile.dart';
import 'api_service.dart';

class AuthService extends ChangeNotifier {
  UserProfile? _user;
  String? _token;
  bool _isLoading = true;

  UserProfile? get user => _user;
  String? get token => _token;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _token != null;

  AuthService() {
    initSession();
  }

  Future<void> initSession() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('generisk_token');
    final userJson = prefs.getString('generisk_user');

    if (_token != null && userJson != null) {
      try {
        _user = UserProfile.fromJson(jsonDecode(userJson));
        // Verify with backend
        final freshProfile = await ApiService.getProfile(_token!);
        _user = freshProfile;
        await prefs.setString('generisk_user', jsonEncode(freshProfile.toJson()));
      } catch (e) {
        debugPrint('Session restore failed or expired: $e');
        await logout();
      }
    }
    _isLoading = false;
    notifyListeners();
  }

  Future<void> login(String email, String password) async {
    final res = await ApiService.login(email, password);
    _token = res['access_token'];
    _user = UserProfile.fromJson(res['user']);

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('generisk_token', _token!);
    await prefs.setString('generisk_user', jsonEncode(res['user']));
    notifyListeners();
  }

  Future<void> register(
    String email,
    String password,
    String fullName,
    String displayName,
  ) async {
    final res = await ApiService.register(
      email: email,
      password: password,
      fullName: fullName,
      displayName: displayName,
    );
    _token = res['access_token'];
    _user = UserProfile.fromJson(res['user']);

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('generisk_token', _token!);
    await prefs.setString('generisk_user', jsonEncode(res['user']));
    notifyListeners();
  }

  Future<void> updateProfile(UserProfile updated) async {
    if (_token == null) return;
    final res = await ApiService.updateProfile(_token!, updated);
    _user = res;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('generisk_user', jsonEncode(res.toJson()));
    notifyListeners();
  }

  Future<void> logout() async {
    if (_token != null) {
      try {
        await ApiService.logout(_token!);
      } catch (_) {}
    }
    _token = null;
    _user = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('generisk_token');
    await prefs.remove('generisk_user');
    notifyListeners();
  }
}
