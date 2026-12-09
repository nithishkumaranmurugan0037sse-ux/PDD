import 'package:flutter/material.dart';
import 'services/auth_service.dart';
import 'screens/auth_screen.dart';
import 'screens/dashboard_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const GeneRiskApp());
}

class GeneRiskApp extends StatefulWidget {
  const GeneRiskApp({super.key});

  @override
  State<GeneRiskApp> createState() => _GeneRiskAppState();
}

class _GeneRiskAppState extends State<GeneRiskApp> {
  final AuthService _authService = AuthService();

  @override
  void initState() {
    super.initState();
    _authService.addListener(() {
      setState(() {});
    });
  }

  @override
  Widget build(BuildContext context) {
    const primaryNavy = Color(0xFF0F172A);
    const primaryTeal = Color(0xFF0D9488);

    return MaterialApp(
      title: 'GeneRisk',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: primaryTeal,
          primary: primaryTeal,
          secondary: primaryNavy,
          surface: Colors.white,
        ),
        scaffoldBackgroundColor: const Color(0xFFF8FAFC),
        useMaterial3: true,
        fontFamily: 'Roboto',
      ),
      home: _authService.isLoading
          ? const Scaffold(
              body: Center(
                child: CircularProgressIndicator(color: primaryTeal),
              ),
            )
          : _authService.isAuthenticated
              ? DashboardScreen(authService: _authService)
              : AuthScreen(authService: _authService),
    );
  }
}
