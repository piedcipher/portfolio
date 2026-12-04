import 'package:material_ui/material_ui.dart';
import 'package:web/web.dart' as web;

class DfaPage extends StatefulWidget {
  const DfaPage({super.key});

  @override
  State<DfaPage> createState() => _DfaPageState();
}

class _DfaPageState extends State<DfaPage> {
  @override
  void initState() {
    super.initState();
    web.window.location.href = 'https://piedcipher.github.io/DevFestAhm26/';
  }

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(child: CircularProgressIndicator()),
    );
  }
}
