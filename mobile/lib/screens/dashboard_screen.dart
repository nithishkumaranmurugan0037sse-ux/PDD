import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/api_service.dart';
import '../models/risk_assessment.dart';
import '../models/genetic_file.dart';
import '../models/lifestyle.dart';
import '../widgets/medical_disclaimer_banner.dart';
import '../widgets/risk_badge.dart';

import 'vcf_upload_screen.dart';
import 'lifestyle_screen.dart';
import 'family_history_screen.dart';
import 'risk_results_screen.dart';
import 'disease_library_screen.dart';
import 'assessment_history_screen.dart';
import 'profile_screen.dart';
import 'privacy_screen.dart';

class DashboardScreen extends StatefulWidget {
  final AuthService authService;

  const DashboardScreen({super.key, required this.authService});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  bool _loading = true;
  List<GeneticFile> _files = [];
  List<RiskAssessment> _assessments = [];
  LifestyleData? _lifestyle;
  int _familyCount = 0;

  @override
  void initState() {
    super.initState();
    _loadDashboard();
  }

  Future<void> _loadDashboard() async {
    final token = widget.authService.token;
    if (token == null) return;

    setState(() => _loading = true);
    try {
      final results = await Future.wait([
        ApiService.getGeneticFiles(token),
        ApiService.getAssessments(token),
        ApiService.getLifestyle(token),
        ApiService.getFamilyHistory(token),
      ]);

      if (mounted) {
        setState(() {
          _files = results[0] as List<GeneticFile>;
          _assessments = results[1] as List<RiskAssessment>;
          _lifestyle = results[2] as LifestyleData?;
          _familyCount = (results[3] as List).length;
          _loading = false;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    const teal = Color(0xFF0D9488);
    final user = widget.authService.user;

    return Scaffold(
      appBar: AppBar(
        title: const Text('GeneRisk Platform', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadDashboard,
          ),
        ],
      ),
      drawer: Drawer(
        child: ListView(
          padding: EdgeInsets.zero,
          children: [
            UserAccountsDrawerHeader(
              decoration: const BoxDecoration(color: Color(0xFF0F172A)),
              accountName: Text(user?.displayName ?? user?.fullName ?? 'User', style: const TextStyle(fontWeight: FontWeight.bold)),
              accountEmail: Text(user?.email ?? '', style: const TextStyle(fontSize: 12, color: Colors.white70)),
              currentAccountPicture: const CircleAvatar(
                backgroundColor: teal,
                child: Icon(Icons.biotech, color: Colors.white, size: 28),
              ),
            ),
            ListTile(
              leading: const Icon(Icons.dashboard_outlined),
              title: const Text('Dashboard'),
              onTap: () => Navigator.pop(context),
            ),
            ListTile(
              leading: const Icon(Icons.upload_file_outlined),
              title: const Text('VCF Upload & QC'),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(context, MaterialPageRoute(builder: (_) => VcfUploadScreen(authService: widget.authService)));
              },
            ),
            ListTile(
              leading: const Icon(Icons.directions_run_outlined),
              title: const Text('Lifestyle Factors'),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(context, MaterialPageRoute(builder: (_) => LifestyleScreen(authService: widget.authService)));
              },
            ),
            ListTile(
              leading: const Icon(Icons.people_outline),
              title: const Text('Family Pedigree'),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(context, MaterialPageRoute(builder: (_) => FamilyHistoryScreen(authService: widget.authService)));
              },
            ),
            ListTile(
              leading: const Icon(Icons.analytics_outlined),
              title: const Text('Risk Results'),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(context, MaterialPageRoute(builder: (_) => RiskResultsScreen(authService: widget.authService)));
              },
            ),
            ListTile(
              leading: const Icon(Icons.menu_book_outlined),
              title: const Text('Disease Library'),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(context, MaterialPageRoute(builder: (_) => const DiseaseLibraryScreen()));
              },
            ),
            ListTile(
              leading: const Icon(Icons.history),
              title: const Text('Assessment History'),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(context, MaterialPageRoute(builder: (_) => AssessmentHistoryScreen(authService: widget.authService)));
              },
            ),
            const Divider(),
            ListTile(
              leading: const Icon(Icons.person_outline),
              title: const Text('Profile & Settings'),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(context, MaterialPageRoute(builder: (_) => ProfileScreen(authService: widget.authService)));
              },
            ),
            ListTile(
              leading: const Icon(Icons.shield_outlined),
              title: const Text('Privacy & Data Rights'),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(context, MaterialPageRoute(builder: (_) => PrivacyScreen(authService: widget.authService)));
              },
            ),
            ListTile(
              leading: const Icon(Icons.logout, color: Colors.red),
              title: const Text('Sign Out', style: TextStyle(color: Colors.red)),
              onTap: () => widget.authService.logout(),
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          const MedicalDisclaimerBanner(),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator(color: teal))
                : RefreshIndicator(
                    onRefresh: _loadDashboard,
                    child: SingleChildScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Top Banner
                          Container(
                            padding: const EdgeInsets.all(20),
                            decoration: BoxDecoration(
                              gradient: const LinearGradient(
                                colors: [Color(0xFF0F172A), Color(0xFF1E293B)],
                              ),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Hello, ${user?.displayName ?? 'Patient'}',
                                  style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
                                ),
                                const SizedBox(height: 4),
                                const Text(
                                  'Welcome to your personal genetics risk dashboard',
                                  style: TextStyle(color: Colors.white70, fontSize: 12),
                                ),
                                const SizedBox(height: 16),
                                Row(
                                  children: [
                                    Expanded(
                                      child: ElevatedButton.icon(
                                        style: ElevatedButton.styleFrom(
                                          backgroundColor: teal,
                                          foregroundColor: Colors.white,
                                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                        ),
                                        icon: const Icon(Icons.upload_file, size: 16),
                                        label: const Text('Upload VCF', style: TextStyle(fontSize: 12)),
                                        onPressed: () => Navigator.push(
                                          context,
                                          MaterialPageRoute(builder: (_) => VcfUploadScreen(authService: widget.authService)),
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        style: OutlinedButton.styleFrom(
                                          foregroundColor: Colors.white,
                                          side: const BorderSide(color: Colors.white30),
                                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                        ),
                                        icon: const Icon(Icons.analytics_outlined, size: 16),
                                        label: const Text('Results', style: TextStyle(fontSize: 12)),
                                        onPressed: () => Navigator.push(
                                          context,
                                          MaterialPageRoute(builder: (_) => RiskResultsScreen(authService: widget.authService)),
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 16),

                          // 4 Quick Stats Grid
                          GridView.count(
                            crossAxisCount: 2,
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            crossAxisSpacing: 12,
                            mainAxisSpacing: 12,
                            childAspectRatio: 1.6,
                            children: [
                              _buildMetricCard('VCF Files', '${_files.length}', _files.isNotEmpty ? '${_files.last.genomeAssembly} Ready' : 'None'),
                              _buildMetricCard('Lifestyle', _lifestyle != null ? 'Complete' : 'Pending', _lifestyle != null ? 'BMI: ${_lifestyle!.bmi}' : 'Add Habits'),
                              _buildMetricCard('Family Records', '$_familyCount', _familyCount > 0 ? 'Documented' : 'Add Pedigree'),
                              _buildMetricCard('Active Models', '${_assessments.length}', 'Evidence Calibrated'),
                            ],
                          ),
                          const SizedBox(height: 20),

                          // Active Assessments Section
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Text('Active Disease Risk Profiles', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                              TextButton(
                                onPressed: () => Navigator.push(
                                  context,
                                  MaterialPageRoute(builder: (_) => RiskResultsScreen(authService: widget.authService)),
                                ),
                                child: const Text('View All', style: TextStyle(color: teal, fontSize: 12, fontWeight: FontWeight.bold)),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),

                          if (_assessments.isEmpty)
                            Container(
                              width: double.infinity,
                              padding: const EdgeInsets.all(24),
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(color: const Color(0xFFE2E8F0)),
                              ),
                              child: Column(
                                children: [
                                  const Icon(Icons.biotech_outlined, size: 40, color: Colors.grey),
                                  const SizedBox(height: 8),
                                  const Text('No evaluations yet', style: TextStyle(fontWeight: FontWeight.bold)),
                                  const SizedBox(height: 4),
                                  const Text('Upload a VCF file to start automated risk calculation', style: TextStyle(fontSize: 11, color: Colors.grey)),
                                  const SizedBox(height: 12),
                                  ElevatedButton(
                                    style: ElevatedButton.styleFrom(backgroundColor: teal, foregroundColor: Colors.white),
                                    onPressed: () => Navigator.push(
                                      context,
                                      MaterialPageRoute(builder: (_) => VcfUploadScreen(authService: widget.authService)),
                                    ),
                                    child: const Text('Upload VCF File'),
                                  ),
                                ],
                              ),
                            )
                          else
                            ListView.separated(
                              shrinkWrap: true,
                              physics: const NeverScrollableScrollPhysics(),
                              itemCount: _assessments.length > 3 ? 3 : _assessments.length,
                              separatorBuilder: (_, __) => const SizedBox(height: 10),
                              itemBuilder: (context, idx) {
                                final a = _assessments[idx];
                                return Card(
                                  elevation: 0,
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(16),
                                    side: const BorderSide(color: Color(0xFFE2E8F0)),
                                  ),
                                  child: Padding(
                                    padding: const EdgeInsets.all(16.0),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Expanded(
                                              child: Text(
                                                a.diseaseName,
                                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                              ),
                                            ),
                                            RiskBadge(category: a.riskCategory, relativeRisk: a.relativeRiskRatio),
                                          ],
                                        ),
                                        const SizedBox(height: 8),
                                        Text(
                                          a.geneticSummary,
                                          style: const TextStyle(fontSize: 11, color: Color(0xFF64748B)),
                                          maxLines: 2,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      ],
                                    ),
                                  ),
                                );
                              },
                            ),
                        ],
                      ),
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildMetricCard(String title, String val, String sub) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFE2E8F0)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(title, style: const TextStyle(fontSize: 11, color: Color(0xFF64748B))),
          const SizedBox(height: 2),
          Text(val, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
          const SizedBox(height: 2),
          Text(sub, style: const TextStyle(fontSize: 10, color: Color(0xFF0D9488), fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}
