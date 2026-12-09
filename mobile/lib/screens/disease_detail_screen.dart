import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../models/disease.dart';

class DiseaseDetailScreen extends StatefulWidget {
  final String diseaseId;

  const DiseaseDetailScreen({super.key, required this.diseaseId});

  @override
  State<DiseaseDetailScreen> createState() => _DiseaseDetailScreenState();
}

class _DiseaseDetailScreenState extends State<DiseaseDetailScreen> {
  Disease? _disease;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadDetail();
  }

  Future<void> _loadDetail() async {
    try {
      final d = await ApiService.getDiseaseDetail(widget.diseaseId);
      if (mounted) {
        setState(() {
          _disease = d;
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

    if (_loading) {
      return Scaffold(
        appBar: AppBar(title: const Text('Disease Guide'), backgroundColor: Colors.white, foregroundColor: const Color(0xFF0F172A)),
        body: const Center(child: CircularProgressIndicator(color: teal)),
      );
    }

    if (_disease == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Disease Guide'), backgroundColor: Colors.white, foregroundColor: const Color(0xFF0F172A)),
        body: const Center(child: Text('Condition details not found.')),
      );
    }

    final d = _disease!;

    return Scaffold(
      appBar: AppBar(
        title: Text(d.name, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(d.name, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
            const SizedBox(height: 4),
            Text(d.category, style: const TextStyle(fontSize: 12, color: teal, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            Text(d.overview, style: const TextStyle(fontSize: 13, color: Color(0xFF334155), height: 1.4)),
            const Divider(height: 32),

            _buildSection('Biological Basis', d.biologicalBasis),
            const SizedBox(height: 16),

            _buildListSection('Characteristic Symptoms', d.symptoms),
            const SizedBox(height: 16),

            _buildListSection('Documented Risk Factors', d.riskFactors),
            const SizedBox(height: 16),

            _buildListSection('Prevention & Risk Reduction', d.preventionGuidelines),
            const SizedBox(height: 16),

            _buildListSection('Clinical Screening Recommendations', d.screeningRecommendations),
            const SizedBox(height: 16),

            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF0F172A),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('When to Consult a Physician', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13)),
                  const SizedBox(height: 6),
                  Text(d.consultationAdvice, style: const TextStyle(color: Colors.white70, fontSize: 12, height: 1.4)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSection(String title, String content) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Color(0xFF0F172A))),
        const SizedBox(height: 6),
        Text(content, style: const TextStyle(fontSize: 12, color: Color(0xFF475569), height: 1.4)),
      ],
    );
  }

  Widget _buildListSection(String title, List<String> items) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Color(0xFF0F172A))),
        const SizedBox(height: 6),
        ...items.map(
          (item) => Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('• ', style: TextStyle(color: Color(0xFF0D9488), fontWeight: FontWeight.bold)),
                Expanded(child: Text(item, style: const TextStyle(fontSize: 12, color: Color(0xFF475569)))),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
