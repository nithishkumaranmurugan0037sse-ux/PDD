import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:file_picker/file_picker.dart';
import '../services/auth_service.dart';
import '../services/api_service.dart';
import 'analysis_progress_screen.dart';

class VcfUploadScreen extends StatefulWidget {
  final AuthService authService;

  const VcfUploadScreen({super.key, required this.authService});

  @override
  State<VcfUploadScreen> createState() => _VcfUploadScreenState();
}

class _VcfUploadScreenState extends State<VcfUploadScreen> {
  String _assembly = 'GRCh38';
  bool _loading = false;
  String? _error;

  Future<void> _pickAndUpload() async {
    setState(() {
      _error = null;
    });

    try {
      final result = await FilePicker.platform.pickFiles(
        type: FileType.any,
        withData: true,
      );

      if (result == null || result.files.isEmpty) return;

      final file = result.files.first;
      final name = file.name;

      if (!name.endsWith('.vcf') && !name.endsWith('.vcf.gz')) {
        setState(() => _error = 'Please select a file ending with .vcf or .vcf.gz');
        return;
      }

      final bytes = file.bytes;
      if (bytes == null) {
        setState(() => _error = 'Unable to read file bytes from device storage.');
        return;
      }

      setState(() => _loading = true);

      final token = widget.authService.token!;
      final uploadedFile = await ApiService.uploadVcfBytes(
        token: token,
        bytes: bytes,
        filename: name,
        assembly: _assembly,
      );

      if (mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (_) => AnalysisProgressScreen(
              authService: widget.authService,
              fileId: uploadedFile.id,
              filename: uploadedFile.filename,
              assembly: uploadedFile.genomeAssembly,
              totalVariants: uploadedFile.totalVariantsDetected,
            ),
          ),
        );
      }
    } catch (e) {
      setState(() {
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  Future<void> _loadSyntheticSample() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final sampleText = await ApiService.getSampleVcf();
      final bytes = utf8.encode(sampleText);
      final token = widget.authService.token!;

      final uploadedFile = await ApiService.uploadVcfBytes(
        token: token,
        bytes: bytes,
        filename: 'sample_synthetic_grch38.vcf',
        assembly: 'GRCh38',
      );

      if (mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (_) => AnalysisProgressScreen(
              authService: widget.authService,
              fileId: uploadedFile.id,
              filename: uploadedFile.filename,
              assembly: uploadedFile.genomeAssembly,
              totalVariants: uploadedFile.totalVariantsDetected,
            ),
          ),
        );
      }
    } catch (e) {
      setState(() {
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    const teal = Color(0xFF0D9488);

    return Scaffold(
      appBar: AppBar(
        title: const Text('VCF Genetic Upload', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Instant Demo Box
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFFF0FDFA), // teal-50
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFF99F6E4)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: const [
                      Icon(Icons.auto_awesome, color: teal, size: 20),
                      SizedBox(width: 8),
                      Text('Instant Synthetic Test Sample', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF115E59))),
                    ],
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'No real human VCF file available? Test the complete analysis pipeline with 1-click using synthetic GRCh38 sample data.',
                    style: TextStyle(fontSize: 11, color: Color(0xFF134E4A)),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: teal,
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      icon: const Icon(Icons.flash_on, size: 16),
                      label: const Text('Load Synthetic Sample VCF', style: TextStyle(fontSize: 12)),
                      onPressed: _loading ? null : _loadSyntheticSample,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            if (_error != null) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFFFF1F2),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: const Color(0xFFFDA4AF)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.error_outline, size: 18, color: Color(0xFFE11D48)),
                    const SizedBox(width: 8),
                    Expanded(child: Text(_error!, style: const TextStyle(fontSize: 11, color: Color(0xFF9F1239)))),
                  ],
                ),
              ),
              const SizedBox(height: 16),
            ],

            // Assembly selector
            const Text('Select Reference Genome Assembly', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF0F172A))),
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                border: Border.all(color: const Color(0xFFCBD5E1)),
                borderRadius: BorderRadius.circular(10),
              ),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                  value: _assembly,
                  isExpanded: true,
                  items: const [
                    DropdownMenuItem(value: 'GRCh38', child: Text('GRCh38 / hg38 (Modern Standard)')),
                    DropdownMenuItem(value: 'GRCh37', child: Text('GRCh37 / hg19 (Legacy Build)')),
                  ],
                  onChanged: (val) {
                    if (val != null) setState(() => _assembly = val);
                  },
                ),
              ),
            ),
            const SizedBox(height: 24),

            // Upload Box
            InkWell(
              onTap: _loading ? null : _pickAndUpload,
              borderRadius: BorderRadius.circular(20),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 40, horizontal: 20),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: const Color(0xFFCBD5E1), style: BorderStyle.solid),
                ),
                child: Column(
                  children: [
                    Container(
                      width: 64,
                      height: 64,
                      decoration: BoxDecoration(
                        color: const Color(0xFFF0FDFA),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: const Icon(Icons.cloud_upload_outlined, size: 36, color: teal),
                    ),
                    const SizedBox(height: 14),
                    const Text('Select VCF File from Device', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                    const SizedBox(height: 4),
                    const Text('Supports standard .vcf and .vcf.gz files', style: TextStyle(fontSize: 11, color: Color(0xFF64748B))),
                    if (_loading) ...[
                      const SizedBox(height: 16),
                      const CircularProgressIndicator(color: teal),
                      const SizedBox(height: 8),
                      const Text('Parsing variant call records...', style: TextStyle(fontSize: 11, color: teal)),
                    ],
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
