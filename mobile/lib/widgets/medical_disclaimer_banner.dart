import 'package:flutter/material.dart';

class MedicalDisclaimerBanner extends StatelessWidget {
  const MedicalDisclaimerBanner({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      color: const Color(0xFFE0F2FE), // sky-100
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: const [
          Icon(Icons.info_outline, size: 16, color: Color(0xFF0369A1)),
          SizedBox(width: 8),
          Expanded(
            child: Text(
              'Educational Risk Tool: Not a clinical diagnosis. Consult a qualified physician.',
              style: TextStyle(
                fontSize: 11,
                color: Color(0xFF0C4A6E),
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
