import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/api_service.dart';
import '../models/lifestyle.dart';

class LifestyleScreen extends StatefulWidget {
  final AuthService authService;

  const LifestyleScreen({super.key, required this.authService});

  @override
  State<LifestyleScreen> createState() => _LifestyleScreenState();
}

class _LifestyleScreenState extends State<LifestyleScreen> {
  bool _loading = true;
  bool _saving = false;
  String? _message;
  String? _error;

  String _smoking = 'never';
  String _alcohol = 'none';
  String _activity = 'moderate';
  String _diet = 'balanced';
  final _sleepController = TextEditingController(text: '7.5');
  final _bmiController = TextEditingController(text: '23.5');

  @override
  void initState() {
    super.initState();
    _loadLifestyle();
  }

  @override
  void dispose() {
    _sleepController.dispose();
    _bmiController.dispose();
    super.dispose();
  }

  Future<void> _loadLifestyle() async {
    final token = widget.authService.token;
    if (token == null) return;

    try {
      final data = await ApiService.getLifestyle(token);
      if (data != null && mounted) {
        setState(() {
          _smoking = data.smokingStatus;
          _alcohol = data.alcoholIntake;
          _activity = data.physicalActivityLevel;
          _diet = data.dietaryPattern;
          _sleepController.text = '${data.sleepHoursAvg}';
          _bmiController.text = '${data.bmi}';
        });
      }
    } catch (_) {}
    if (mounted) setState(() => _loading = false);
  }

  Future<void> _save() async {
    final token = widget.authService.token;
    if (token == null) return;

    setState(() {
      _saving = true;
      _message = null;
      _error = null;
    });

    try {
      final bmi = double.tryParse(_bmiController.text) ?? 23.5;
      final sleep = double.tryParse(_sleepController.text) ?? 7.5;

      final data = LifestyleData(
        smokingStatus: _smoking,
        alcoholIntake: _alcohol,
        physicalActivityLevel: _activity,
        dietaryPattern: _diet,
        bmi: bmi,
        sleepHoursAvg: sleep,
      );

      await ApiService.saveLifestyle(token, data);
      setState(() => _message = 'Lifestyle assessment saved successfully.');
    } catch (e) {
      setState(() => _error = 'Failed to save lifestyle data.');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    const teal = Color(0xFF0D9488);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Lifestyle Factors', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: teal))
          : SingleChildScrollView(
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
                    const SizedBox(height: 12),
                  ],
                  if (_error != null) ...[
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFFF1F2),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(_error!, style: const TextStyle(fontSize: 12, color: Color(0xFFE11D48))),
                    ),
                    const SizedBox(height: 12),
                  ],

                  // BMI
                  _buildDropdown<String>(
                    label: 'Smoking Status',
                    value: _smoking,
                    items: const [
                      DropdownMenuItem(value: 'never', child: Text('Never smoked')),
                      DropdownMenuItem(value: 'former', child: Text('Former smoker')),
                      DropdownMenuItem(value: 'current_light', child: Text('Current light smoker')),
                      DropdownMenuItem(value: 'current_heavy', child: Text('Current heavy smoker')),
                    ],
                    onChanged: (v) => setState(() => _smoking = v!),
                  ),
                  const SizedBox(height: 16),

                  _buildDropdown<String>(
                    label: 'Alcohol Consumption',
                    value: _alcohol,
                    items: const [
                      DropdownMenuItem(value: 'none', child: Text('None / Rare')),
                      DropdownMenuItem(value: 'moderate', child: Text('Moderate')),
                      DropdownMenuItem(value: 'heavy', child: Text('Heavy')),
                    ],
                    onChanged: (v) => setState(() => _alcohol = v!),
                  ),
                  const SizedBox(height: 16),

                  _buildDropdown<String>(
                    label: 'Physical Activity',
                    value: _activity,
                    items: const [
                      DropdownMenuItem(value: 'sedentary', child: Text('Sedentary (<30 min/wk)')),
                      DropdownMenuItem(value: 'moderate', child: Text('Moderate (75-150 min/wk)')),
                      DropdownMenuItem(value: 'active', child: Text('Active (150-300 min/wk)')),
                      DropdownMenuItem(value: 'high', child: Text('High (>300 min/wk)')),
                    ],
                    onChanged: (v) => setState(() => _activity = v!),
                  ),
                  const SizedBox(height: 16),

                  _buildDropdown<String>(
                    label: 'Dietary Pattern',
                    value: _diet,
                    items: const [
                      DropdownMenuItem(value: 'balanced', child: Text('Balanced / Mixed')),
                      DropdownMenuItem(value: 'mediterranean', child: Text('Mediterranean')),
                      DropdownMenuItem(value: 'plant_based', child: Text('Plant-Based / Whole Food')),
                      DropdownMenuItem(value: 'standard_western', child: Text('Standard Western')),
                    ],
                    onChanged: (v) => setState(() => _diet = v!),
                  ),
                  const SizedBox(height: 16),

                  TextField(
                    controller: _bmiController,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: const InputDecoration(
                      labelText: 'Body Mass Index (BMI)',
                      border: OutlineInputBorder(),
                      helperText: 'Healthy range: 18.5 - 24.9',
                    ),
                  ),
                  const SizedBox(height: 16),

                  TextField(
                    controller: _sleepController,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: const InputDecoration(
                      labelText: 'Average Nightly Sleep (Hours)',
                      border: OutlineInputBorder(),
                      helperText: 'Clinical recommendation: 7.0 - 9.0 hours',
                    ),
                  ),
                  const SizedBox(height: 24),

                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: teal,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    onPressed: _saving ? null : _save,
                    child: _saving
                        ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                        : const Text('Save & Update Models', style: TextStyle(fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _buildDropdown<T>({
    required String label,
    required T value,
    required List<DropdownMenuItem<T>> items,
    required ValueChanged<T?> onChanged,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: Color(0xFF0F172A))),
        const SizedBox(height: 6),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12),
          decoration: BoxDecoration(
            border: Border.all(color: const Color(0xFFCBD5E1)),
            borderRadius: BorderRadius.circular(8),
          ),
          child: DropdownButtonHideUnderline(
            child: DropdownButton<T>(
              value: value,
              isExpanded: true,
              items: items,
              onChanged: onChanged,
            ),
          ),
        ),
      ],
    );
  }
}
