import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/api_service.dart';
import '../models/risk_assessment.dart';
import '../widgets/risk_badge.dart';

class AssessmentHistoryScreen extends StatefulWidget {
  final AuthService authService;

  const AssessmentHistoryScreen({super.key, required this.authService});

  @override
  State<AssessmentHistoryScreen> createState() => _AssessmentHistoryScreenState();
}

class _AssessmentHistoryScreenState extends State<AssessmentHistoryScreen> {
  List<RiskAssessment> _history = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadHistory();
  }

  Future<void> _loadHistory() async {
    final token = widget.authService.token;
    if (token == null) return;

    try {
      final list = await ApiService.getAssessments(token);
      if (mounted) {
        setState(() {
          _history = list;
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    const teal = Color(0xFF0D9488);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Assessment Timeline', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: teal))
          : _history.isEmpty
              ? const Center(child: Text('No historical evaluations found.'))
              : ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: _history.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 10),
                  itemBuilder: (context, index) {
                    final a = _history[index];
                    return Card(
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                        side: const BorderSide(color: Color(0xFFE2E8F0)),
                      ),
                      child: Padding(
                        padding: const EdgeInsets.all(14.0),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(a.diseaseName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                                RiskBadge(category: a.riskCategory, relativeRisk: a.relativeRiskRatio),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Date: ${a.createdAt.isNotEmpty ? a.createdAt.substring(0, 10) : 'Recent'} • Model: ${a.modelVersionId}',
                              style: const TextStyle(fontSize: 11, color: Color(0xFF64748B)),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
    );
  }
}
