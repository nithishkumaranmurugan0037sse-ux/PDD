import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/api_service.dart';
import '../models/family_member.dart';

class FamilyHistoryScreen extends StatefulWidget {
  final AuthService authService;

  const FamilyHistoryScreen({super.key, required this.authService});

  @override
  State<FamilyHistoryScreen> createState() => _FamilyHistoryScreenState();
}

class _FamilyHistoryScreenState extends State<FamilyHistoryScreen> {
  List<FamilyMember> _relatives = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadFamily();
  }

  Future<void> _loadFamily() async {
    final token = widget.authService.token;
    if (token == null) return;

    try {
      final list = await ApiService.getFamilyHistory(token);
      if (mounted) {
        setState(() {
          _relatives = list;
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showAddDialog() {
    String condition = 'Type 2 Diabetes';
    String relationship = 'parent';
    final ageController = TextEditingController();
    bool isMaternal = true;

    showDialog(
      context: context,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              title: const Text('Add Relative Diagnosis', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    DropdownButtonFormField<String>(
                      value: condition,
                      decoration: const InputDecoration(labelText: 'Condition', isDense: true),
                      items: const [
                        DropdownMenuItem(value: 'Type 2 Diabetes', child: Text('Type 2 Diabetes')),
                        DropdownMenuItem(value: 'Coronary Artery Disease', child: Text('Coronary Artery Disease')),
                        DropdownMenuItem(value: 'Breast Cancer', child: Text('Breast Cancer')),
                        DropdownMenuItem(value: 'Familial Hypercholesterolemia', child: Text('High Cholesterol (FH)')),
                        DropdownMenuItem(value: 'Colorectal Cancer', child: Text('Colorectal Cancer')),
                      ],
                      onChanged: (v) => setDialogState(() => condition = v!),
                    ),
                    const SizedBox(height: 10),
                    DropdownButtonFormField<String>(
                      value: relationship,
                      decoration: const InputDecoration(labelText: 'Relationship', isDense: true),
                      items: const [
                        DropdownMenuItem(value: 'parent', child: Text('Parent')),
                        DropdownMenuItem(value: 'sibling', child: Text('Sibling')),
                        DropdownMenuItem(value: 'child', child: Text('Child')),
                        DropdownMenuItem(value: 'maternal_grandparent', child: Text('Maternal Grandparent')),
                        DropdownMenuItem(value: 'paternal_grandparent', child: Text('Paternal Grandparent')),
                        DropdownMenuItem(value: 'aunt_uncle', child: Text('Aunt / Uncle')),
                      ],
                      onChanged: (v) => setDialogState(() => relationship = v!),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: ageController,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(labelText: 'Age of Onset (Optional)', isDense: true),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(ctx),
                  child: const Text('Cancel'),
                ),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF0D9488), foregroundColor: Colors.white),
                  onPressed: () async {
                    final token = widget.authService.token;
                    if (token == null) return;
                    final age = int.tryParse(ageController.text);
                    await ApiService.addFamilyMember(
                      token,
                      FamilyMember(
                        id: '',
                        conditionName: condition,
                        relationship: relationship,
                        ageOfOnset: age,
                        isMaternal: isMaternal,
                      ),
                    );
                    Navigator.pop(ctx);
                    _loadFamily();
                  },
                  child: const Text('Save'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    const teal = Color(0xFF0D9488);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Family Medical Pedigree', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0.5,
      ),
      floatingActionButton: FloatingActionButton(
        backgroundColor: teal,
        onPressed: _showAddDialog,
        child: const Icon(Icons.add, color: Colors.white),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: teal))
          : _relatives.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.people_outline, size: 48, color: Colors.grey),
                      const SizedBox(height: 12),
                      const Text('No family history documented yet', style: TextStyle(fontWeight: FontWeight.bold)),
                      const SizedBox(height: 8),
                      ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(backgroundColor: teal, foregroundColor: Colors.white),
                        icon: const Icon(Icons.add, size: 16),
                        label: const Text('Add First Relative'),
                        onPressed: _showAddDialog,
                      ),
                    ],
                  ),
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: _relatives.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 8),
                  itemBuilder: (context, index) {
                    final r = _relatives[index];
                    return Card(
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                        side: const BorderSide(color: Color(0xFFE2E8F0)),
                      ),
                      child: ListTile(
                        leading: CircleAvatar(
                          backgroundColor: const Color(0xFFF0FDFA),
                          child: Text(
                            r.relationship.substring(0, 1).toUpperCase(),
                            style: const TextStyle(color: teal, fontWeight: FontWeight.bold),
                          ),
                        ),
                        title: Text(r.conditionName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        subtitle: Text(
                          '${r.relationship.toUpperCase()}${r.ageOfOnset != null ? ' • Diagnosed at age ${r.ageOfOnset}' : ''}',
                          style: const TextStyle(fontSize: 11),
                        ),
                        trailing: IconButton(
                          icon: const Icon(Icons.delete_outline, size: 18, color: Colors.redAccent),
                          onPressed: () async {
                            final token = widget.authService.token;
                            if (token != null) {
                              await ApiService.deleteFamilyMember(token, r.id);
                              _loadFamily();
                            }
                          },
                        ),
                      ),
                    );
                  },
                ),
    );
  }
}
