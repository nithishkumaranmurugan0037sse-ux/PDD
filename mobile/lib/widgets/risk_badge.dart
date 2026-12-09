import 'package:flutter/material.dart';

class RiskBadge extends StatelessWidget {
  final String category;
  final double? relativeRisk;

  const RiskBadge({
    super.key,
    required this.category,
    this.relativeRisk,
  });

  @override
  Widget build(BuildContext context) {
    Color bg;
    Color border;
    Color text;
    IconData icon;
    String label;

    switch (category) {
      case 'pathogenic_variant_detected':
        bg = const Color(0xFFFFE4E6); // rose-100
        border = const Color(0xFFFDA4AF);
        text = const Color(0xFF9F1239);
        icon = Icons.warning_amber_rounded;
        label = 'Pathogenic Variant';
        break;
      case 'significantly_elevated':
        bg = const Color(0xFFFEF3C7); // amber-100
        border = const Color(0xFFFCD34D);
        text = const Color(0xFF78350F);
        icon = Icons.priority_high_rounded;
        label = relativeRisk != null ? 'Elevated (${relativeRisk}x)' : 'High Risk';
        break;
      case 'moderately_elevated':
        bg = const Color(0xFFFEF9C3); // yellow-100
        border = const Color(0xFFFDE047);
        text = const Color(0xFF713F12);
        icon = Icons.trending_up;
        label = relativeRisk != null ? 'Moderate (${relativeRisk}x)' : 'Moderate';
        break;
      case 'average_population_risk':
        bg = const Color(0xFFDCFCE7); // emerald-100
        border = const Color(0xFF86EFAC);
        text = const Color(0xFF14532D);
        icon = Icons.verified_user_outlined;
        label = 'Average Risk';
        break;
      default:
        bg = const Color(0xFFF1F5F9); // slate-100
        border = const Color(0xFFCBD5E1);
        text = const Color(0xFF334155);
        icon = Icons.help_outline;
        label = 'Inconclusive';
        break;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: border),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 13, color: text),
          const SizedBox(width: 4),
          Text(
            label,
            style: TextStyle(
              color: text,
              fontSize: 11,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }
}
