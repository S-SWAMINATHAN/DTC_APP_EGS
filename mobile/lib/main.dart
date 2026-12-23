import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

void main() => runApp(const DtcApp());

class DtcApp extends StatelessWidget {
  const DtcApp({super.key});

  @Override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'DTC Healthcare',
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal),
      ),
      home: const LoginScreen(),
    );
  }
}

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @Override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailCtrl = TextEditingController(text: 'doctor@dtc.com');
  final _passCtrl = TextEditingController(text: 'Password123!');
  String _message = '';

  Future<void> _login() async {
    try {
      final res = await http.post(
        Uri.parse('http://10.0.2.2:3000/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': _emailCtrl.text, 'password': _passCtrl.text}),
      );
      setState(() => _message = res.statusCode == 201 ? 'Login Successful!' : 'Unauthorized (401)');
    } catch (e) {
      setState(() => _message = 'Auth API Connection Error');
    }
  }

  @Override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('DTC Healthcare Login')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            TextField(controller: _emailCtrl, decoration: const InputDecoration(labelText: 'Email')),
            const SizedBox(height: 12),
            TextField(controller: _passCtrl, obscureText: true, decoration: const InputDecoration(labelText: 'Password')),
            const SizedBox(height: 20),
            ElevatedButton(onPressed: _login, child: const Text('Login')),
            const SizedBox(height: 16),
            Text(_message),
          ],
        ),
      ),
    );
  }
}
