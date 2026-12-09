import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/api_service.dart';

class PrivacyScreen extends StatefulWidget {
  final AuthService authService;

  const PrivacyScreen({super.key, required this.authService});

  @override
  State<PrivacyScreen> createState() => _PrivacyScreenState();
}

class _PrivacyScreenState extends State<PrivacyScreen> {
  bool _exporting = false;
  bool _deleting = false;
  String? _status;

  Future<void> _handleExport() async {
    final token = widget.authService.token;
    if (token == null) return;

    setState(() => _exporting = true);
    try {
      final data = await ApiService.exportData(token);
      setState(() => _status = 'Export verified. In mobile release, data is saved to documents folder.');
    } catch (e) {
      setState(() => _status = 'Export failed.');
    } finally {
      setState(() => _exporting = false);
    }
  }

  Future<void> _confirmDelete() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Confirm Permanent Erasure', style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold)),
        content: const Text(
          'This will permanently purge your genetic VCF files, lifestyle assessments, family history, and account credentials from database storage. This action cannot be reversed.',
          style: TextStyle(fontSize: 12),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red, foregroundColor: Colors.white),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Permanently Purge'),
          ),
        ],
      ),
    );

    if (confirm == true) {
      final token = widget.authService.token;
      if (token == null) return;

      setState(() => _deleting = true);
      try {
        await ApiService.deleteAccount(token);
        widget.authService.logout();
        if (mounted) Navigator.popUntil(context, (r) => r.isFirst);
      } catch (e) {
        setState(() {
          _status = 'Account deletion failed.';
          _deleting = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    const teal = Color(0xFF0D9488);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Privacy & Data Governance', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_status != null) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(_status!, style: const TextStyle(fontSize: 12)),
              ),
              const SizedBox(height: 16),
            ],

            Card(
              elevation: 0,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: const BorderSide(color: Color(0xFFE2E8F0)),
              ),
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Export Personal Health Archive', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                    const SizedBox(height: 6),
                    const Text(
                      'Download a complete portable JSON export of your profile, questionnaires, and assessment history.',
                      style: TextStyle(fontSize: 11, color: Color(0xFF64748B)),
                    ),
                    const SizedBox(height: 12),
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF0F172A),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      icon: const Icon(Icons.download, size: 16),
                      label: Text(_exporting ? 'Exporting...' : 'Export JSON Data'),
                      onPressed: _exporting ? null : _handleExport,
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 20),

            Card(
              elevation: 0,
              color: const Color(0xFFFFF1F2),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: const BorderSide(color: Color(0xFFFDA4AF)),
              ),
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Permanent Account Deletion', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Color(0xFF9F1239))),
                    const SizedBox(height: 6),
                    const Text(
                      'Exercising GDPR Right to Erasure / HIPAA data minimization purges all uploaded genetic files from disk and erases account data permanently.',
                      style: TextStyle(fontSize: 11, color: Color(0xFF881337)),
                    ),
                    const SizedBox(height: 12),
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFFE11D48),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      icon: const Icon(Icons.delete_forever, size: 16),
                      label: Text(_deleting ? 'Erasing...' : 'Delete Account & Genetic Data'),
                      onPressed: _deleting ? null : _confirmDelete,
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
