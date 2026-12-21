import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';
import 'package:tirth_today/widgets/orbit_core.dart';

class _Orbit {
  const _Orbit(this.name, this.hindi, this.emoji, this.role, this.note, this.scale, this.speed);

  final String name, hindi, emoji, role, note;
  final double scale;
  final int speed;
}

const _orbits = <_Orbit>[
  _Orbit('Mun', 'मन', '🍯', 'Tasting, selecting',
      'Outermost orbit. Tastes (aswadan) and selects (chayan) sensory input and connects jeevan with the body and the outer world.', 1, 1),
  _Orbit('Vritti', 'वृत्ति', '⚖️', 'Weighing, comparing',
      'Third orbit. Weighs, analyses and compares (tulan-vishleshan) what Mun has brought in.', 0.74, 2),
  _Orbit('Chitta', 'चित्त', '🎨', 'Contemplation, imaging',
      'Second orbit. Contemplation (chintan), memory, and forming mental images and desires.', 0.50, 3),
  _Orbit('Buddhi', 'बुद्धि', '💡', 'Comprehension',
      'First orbit. Comprehension (bodh), discerning truth and reality, and determination.', 0.28, 4),
  _Orbit('Atma', 'आत्मा', '🪔', 'Realization, evidence',
      'Madhyansh, the center. Experiential realization (anubhav), evidence, and the mediating force holding the whole together.', 0, 0),
];

class MadhyasthDarshanPage extends StatefulWidget {
  const MadhyasthDarshanPage({super.key});

  @override
  State<MadhyasthDarshanPage> createState() => _MadhyasthDarshanPageState();
}

class _MadhyasthDarshanPageState extends State<MadhyasthDarshanPage>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 48),
  );
  int _selected = 4;
  final Set<int> _visited = {4};
  final _glowProgram = ui.FragmentProgram.fromAsset('shaders/orbit_glow.frag');

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.of(context).disableAnimations) {
      _controller.stop();
    } else if (!_controller.isAnimating) {
      _controller.repeat();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _select(int index) => setState(() {
    _selected = index;
    _visited.add(index);
  });

  void _selectAt(Offset position, double size) {
    final distance = (position - Offset(size / 2, size / 2)).distance;
    final radius = size / 2 - 22;
    if (distance <= 22) {
      _select(4);
      return;
    }
    var closest = -1;
    var difference = double.infinity;
    for (var i = 0; i < 4; i++) {
      final delta = (distance - radius * _orbits[i].scale).abs();
      if (delta < difference) {
        closest = i;
        difference = delta;
      }
    }
    if (difference <= 22) _select(closest);
  }

  @override
  Widget build(BuildContext context) {
    final selected = _orbits[_selected];
    return Scaffold(
      backgroundColor: const Color(0xFF1B1147),
      appBar: AppBar(
        title: const Text('Madhyasth Darshan'),
        backgroundColor: const Color(0xFF1B1147),
        foregroundColor: Colors.white,
      ),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF1B1147), Color(0xFF5B2A86), Color(0xFF0F6B7A)],
          ),
        ),
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
          children: [
            const Center(
              child: Text('Five orbits of jeevan',
                  style: TextStyle(color: Colors.white, fontSize: 18)),
            ),
            const Center(
              child: Text(
                'Existence is coexistence.',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.white, fontSize: 16),
              ),
            ),
            const Center(
              child: Text(
                "I created this art inspired by Dhavnit's session.",
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.white70),
              ),
            ),
            Center(
              child: Semantics(
                liveRegion: true,
                child: Text(
                  _visited.length == _orbits.length
                      ? 'All five orbits explored!'
                      : '${_visited.length} of ${_orbits.length} orbits explored',
                  style: const TextStyle(color: Colors.white),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 360),
                child: LayoutBuilder(
                  builder: (context, constraints) {
                    final size = constraints.maxWidth;
                    return ExcludeSemantics(
                      child: GestureDetector(
                        onTapUp: (details) => _selectAt(details.localPosition, size),
                        child: SizedBox.square(
                          dimension: size,
                          child: Stack(
                            alignment: Alignment.center,
                            children: [
                              FutureBuilder<ui.FragmentProgram>(
                                future: _glowProgram,
                                builder: (context, snapshot) {
                                  if (snapshot.hasError) {
                                    return const Text(
                                      'Glow unavailable',
                                      style: TextStyle(color: Colors.white),
                                    );
                                  }
                                  if (!snapshot.hasData) return const SizedBox.shrink();
                                  return AnimatedBuilder(
                                    animation: _controller,
                                    builder: (context, _) => CustomPaint(
                                      size: Size.square(size),
                                      painter: _GlowPainter(
                                        snapshot.requireData,
                                        _controller.value,
                                      ),
                                    ),
                                  );
                                },
                              ),
                              const IgnorePointer(
                                child: SizedBox.square(
                                  dimension: 44,
                                  child: OrbitCore(),
                                ),
                              ),
                              AnimatedBuilder(
                                animation: _controller,
                                builder: (context, child) => CustomPaint(
                                  size: Size.square(size),
                                  painter: _OrbitPainter(_controller.value, _selected),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ),
            ),
            const SizedBox(height: 20),
            Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 600),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Semantics(
                      liveRegion: true,
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: const Color(0xFF211843),
                          border: Border.all(color: Colors.white70),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('${selected.emoji}  ${selected.name} · ${selected.hindi}',
                                style: const TextStyle(
                                    color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                            const SizedBox(height: 8),
                            Text(selected.note,
                                style: const TextStyle(color: Colors.white, fontSize: 16, height: 1.5)),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Text('Select an orbit',
                        style: TextStyle(color: Colors.white, fontSize: 16)),
                    const SizedBox(height: 8),
                    for (var i = 0; i < _orbits.length; i++) _orbitButton(i),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _orbitButton(int index) {
    final orbit = _orbits[index];
    final selected = index == _selected;
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Semantics(
        button: true,
        selected: selected,
        label: '${orbit.name}, ${orbit.hindi}. ${orbit.role}',
        onTap: () => _select(index),
        child: ExcludeSemantics(
          child: Material(
            color: selected ? const Color(0xFF332460) : const Color(0xFF211843),
            borderRadius: BorderRadius.circular(16),
            child: InkWell(
              borderRadius: BorderRadius.circular(16),
              onTap: () => _select(index),
              child: Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  border: Border.all(color: Colors.white, width: selected ? 2 : 1),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Row(
                  children: [
                    Text(orbit.emoji, style: const TextStyle(fontSize: 26)),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('${orbit.name} · ${orbit.hindi}',
                              style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                          Text(orbit.role,
                              style: const TextStyle(color: Colors.white, fontSize: 14)),
                        ],
                      ),
                    ),
                    if (selected) const Icon(Icons.check_circle, color: Colors.white),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _OrbitPainter extends CustomPainter {
  _OrbitPainter(this.progress, this.selected);
  final double progress;
  final int selected;

  @override
  void paint(Canvas canvas, Size size) {
    final center = size.center(Offset.zero);
    final radius = size.shortestSide / 2 - 22;
    for (var i = 0; i < 4; i++) {
      final orbit = _orbits[i];
      final ringRadius = radius * orbit.scale;
      canvas.drawCircle(
        center,
        ringRadius,
        Paint()
          ..color = Colors.white.withOpacity(i == selected ? 1 : 0.5)
          ..style = PaintingStyle.stroke
          ..strokeWidth = i == selected ? 3 : 1.5,
      );
      final angle = progress * 2 * math.pi * orbit.speed;
      final position = center + Offset(math.sin(angle), -math.cos(angle)) * ringRadius;
      canvas.drawCircle(position, 19, Paint()..color = const Color(0xFF332460));
      canvas.drawCircle(position, 19, Paint()..color = Colors.white..style = PaintingStyle.stroke);
      _paintEmoji(canvas, position, orbit.emoji, 20);
    }
    canvas.drawCircle(
      center,
      22,
      Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = selected == 4 ? 3 : 1.5,
    );
  }

  void _paintEmoji(Canvas canvas, Offset position, String emoji, double fontSize) {
    final text = TextPainter(
      text: TextSpan(text: emoji, style: TextStyle(fontSize: fontSize)),
      textDirection: TextDirection.ltr,
    )..layout();
    text.paint(canvas, position - Offset(text.width / 2, text.height / 2));
  }

  @override
  bool shouldRepaint(_OrbitPainter oldDelegate) =>
      oldDelegate.progress != progress || oldDelegate.selected != selected;
}

class _GlowPainter extends CustomPainter {
  _GlowPainter(this.program, this.progress);

  final ui.FragmentProgram program;
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final shader = program.fragmentShader();
    // Indexed uniforms keep the shader compatible with Flutter 3.47.
    // ignore: deprecated_member_use
    shader.setFloat(0, size.width);
    // ignore: deprecated_member_use
    shader.setFloat(1, size.height);
    // ignore: deprecated_member_use
    shader.setFloat(2, progress * math.pi * 2);
    canvas.drawRect(Offset.zero & size, Paint()..shader = shader);
    shader.dispose();
  }

  @override
  bool shouldRepaint(_GlowPainter oldDelegate) =>
      oldDelegate.program != program || oldDelegate.progress != progress;
}
