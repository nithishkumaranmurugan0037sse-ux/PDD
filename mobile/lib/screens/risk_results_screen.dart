import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/api_service.dart';
import '../models/risk_assessment.dart';
import '../widgets/risk_badge.dart';

class RiskResultsScreen extends StatefulWidget {
  final AuthService authService;

  const RiskResultsScreen({super.key, required this.authService});

  @override
  State<RiskResultsScreen> createState() => _RiskResultsScreenState();
}

class _RiskResultsScreenState extends State<RiskResultsScreen> {
  List<RiskAssessment> _assessments = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadResults();
  }

  Future<void> _loadResults() async {
    final token = widget.authService.token;
    if (token == null) return;

    try {
      final list = await ApiService.getAssessments(token);
      if (mounted) {
        setState(() {
          _assessments = list;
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
        title: const Text('Risk Evaluation Reports', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: teal))
          : _assessments.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: const [
                      Icon(Icons.analytics_outlined, size: 48, color: Colors.grey),
                      SizedBox(height: 12),
                      Text('No assessments evaluated yet', style: TextStyle(fontWeight: FontWeight.bold)),
                    ],
                  ),
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: _assessments.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 14),
                  itemBuilder: (context, index) {
                    final a = _assessments[index];
                    return Card(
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
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Expanded(
                                  child: Text(
                                    a.diseaseName,
                                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: Color(0xFF0F172A)),
                                  ),
                                ),
                                RiskBadge(category: a.riskCategory, relativeRisk: a.relativeRiskRatio),
                              ],
                            ),
                            const SizedBox(height: 12),

                            // Absolute Risk & Confidence Row
                            Container(
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: const Color(0xFFF8FAFC),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceAround,
                                children: [
                                  Column(
                                    children: [
                                      const Text('Absolute Estimate', style: TextStyle(fontSize: 10, color: Color(0xFF64748B))),
                                      Text(
                                        a.absoluteRiskPercent != null ? '${a.absoluteRiskPercent}%' : 'N/A',
                                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Color(0xFF0F172A)),
                                      ),
                                    ],
                                  ),
                                  Column(
                                    children: [
                                      const Text('Population Baseline', style: TextStyle(fontSize: 10, color: Color(0xFF64748B))),
                                      Text(
                                        a.populationBaselinePercent != null ? '${a.populationBaselinePercent}%' : 'N/A',
                                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Color(0xFF64748B)),
                                      ),
                                    ],
                                  ),
                                  Column(
                                    children: [
                                      const Text('Confidence Level', style: TextStyle(fontSize: 10, color: Color(0xFF64748B))),
                                      Text(
                                        a.confidenceLevel.toUpperCase(),
                                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: teal),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 12),

                            // Summaries
                            _buildPillarSummary('Genetics', a.geneticSummary),
                            const SizedBox(height: 6),
                            _buildPillarSummary('Lifestyle', a.lifestyleSummary),
                            const SizedBox(height: 6),
                            _buildPillarSummary('Family Pedigree', a.familySummary),
                            const SizedBox(height: 12),

                            // Recommendations
                            if (a.recommendations.isNotEmpty) ...[
                              const Text('Physician Discussion Guidance:', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                              const SizedBox(height: 4),
                              ...a.recommendations.map(
                                (r) => Padding(
                                  padding: const EdgeInsets.only(bottom: 2.0),
                                  child: Row(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      const Text('• ', style: TextStyle(color: teal, fontWeight: FontWeight.bold)),
                                      Expanded(child: Text(r, style: const TextStyle(fontSize: 11, color: Color(0xFF475569)))),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    );
                  },
                ),
    );
  }

  Widget _buildPillarSummary(String label, String text) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 90,
          child: Text('$label:', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
        ),
        Expanded(
          child: Text(text, style: const TextStyle(fontSize: 11, color: Color(0xFF475569))),
        ),
      ],
    );
  }
}
