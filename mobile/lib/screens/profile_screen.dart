import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../models/user_profile.dart';

class ProfileScreen extends StatefulWidget {
  final AuthService authService;

  const ProfileScreen({super.key, required this.authService});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _nameController = TextEditingController();
  final _displayController = TextEditingController();
  final _ethnicityController = TextEditingController();
  final _phoneController = TextEditingController();
  String _sex = 'prefer_not_to_say';
  bool _saving = false;
  String? _message;

  @override
  void initState() {
    super.initState();
    final u = widget.authService.user;
    if (u != null) {
      _nameController.text = u.fullName ?? '';
      _displayController.text = u.displayName ?? '';
      _ethnicityController.text = u.ethnicity ?? '';
      _phoneController.text = u.phone ?? '';
      _sex = u.biologicalSex ?? 'prefer_not_to_say';
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _displayController.dispose();
    _ethnicityController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _handleSave() async {
    setState(() {
      _saving = true;
      _message = null;
    });

    final current = widget.authService.user;
    final updated = UserProfile(
      id: current?.id ?? '',
      email: current?.email ?? '',
      fullName: _nameController.text.trim(),
      displayName: _displayController.text.trim(),
      ethnicity: _ethnicityController.text.trim(),
      phone: _phoneController.text.trim(),
      biologicalSex: _sex,
    );

    await widget.authService.updateProfile(updated);
    setState(() {
      _saving = false;
      _message = 'Profile demographics updated.';
    });
  }

  @override
  Widget build(BuildContext context) {
    const teal = Color(0xFF0D9488);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile & Settings', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_message != null) ...[
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFFDCFCE7),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(_message!, style: const TextStyle(fontSize: 12, color: Color(0xFF15803D))),
              ),
              const SizedBox(height: 14),
            ],

            TextField(
              controller: _nameController,
              decoration: const InputDecoration(labelText: 'Full Legal Name', border: OutlineInputBorder(), isDense: true),
            ),
            const SizedBox(height: 14),

            TextField(
              controller: _displayController,
              decoration: const InputDecoration(labelText: 'Display Name', border: OutlineInputBorder(), isDense: true),
            ),
            const SizedBox(height: 14),

            DropdownButtonFormField<String>(
              value: _sex,
              decoration: const InputDecoration(labelText: 'Biological Sex (Model Calibration)', border: OutlineInputBorder(), isDense: true),
              items: const [
                DropdownMenuItem(value: 'prefer_not_to_say', child: Text('Prefer not to say')),
                DropdownMenuItem(value: 'female', child: Text('Female (calibrates HBOC)')),
                DropdownMenuItem(value: 'male', child: Text('Male (calibrates CAD early baseline)')),
                DropdownMenuItem(value: 'other', child: Text('Other')),
              ],
              onChanged: (v) => setState(() => _sex = v!),
            ),
            const SizedBox(height: 14),

            TextField(
              controller: _ethnicityController,
              decoration: const InputDecoration(labelText: 'Ancestry / Ethnicity', border: OutlineInputBorder(), isDense: true),
            ),
            const SizedBox(height: 14),

            TextField(
              controller: _phoneController,
              decoration: const InputDecoration(labelText: 'Phone Number (Optional)', border: OutlineInputBorder(), isDense: true),
            ),
            const SizedBox(height: 24),

            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: teal,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              ),
              onPressed: _saving ? null : _handleSave,
              child: _saving
                  ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : const Text('Save Demographics', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );
  }
}
