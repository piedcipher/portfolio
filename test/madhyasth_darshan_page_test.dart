import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:tirth_today/pages/madhyasth_darshan_page.dart';

void main() {
  testWidgets('selecting an orbit changes the study note', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: MadhyasthDarshanPage()));

    expect(find.textContaining('Madhyansh, the center.'), findsOneWidget);
    await tester.ensureVisible(find.text('Mun · मन'));
    await tester.pump();
    await tester.tap(find.text('Mun · मन'));
    await tester.pump();
    expect(find.textContaining('Outermost orbit.'), findsOneWidget);
    expect(find.textContaining('Madhyansh, the center.'), findsNothing);
  });

  testWidgets('orbit controls expose their selection to accessibility',
      (tester) async {
    final semantics = tester.ensureSemantics();
    await tester.pumpWidget(const MaterialApp(home: MadhyasthDarshanPage()));

    final atma = find.bySemanticsLabel('Atma, आत्मा. Realization, evidence');
    await tester.ensureVisible(atma);
    expect(tester.getSemantics(atma), matchesSemantics(
      label: 'Atma, आत्मा. Realization, evidence',
      isButton: true,
      isSelected: true,
      hasSelectedState: true,
      hasTapAction: true,
    ));
    semantics.dispose();
  });

  testWidgets('reduced motion stops the orbit animation', (tester) async {
    await tester.pumpWidget(const MaterialApp(
      home: MediaQuery(
        data: MediaQueryData(disableAnimations: true),
        child: MadhyasthDarshanPage(),
      ),
    ));
    await tester.pump(const Duration(seconds: 1));
    expect(tester.hasRunningAnimations, isFalse);
  });

  testWidgets('progress counts each explored orbit only once', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: MadhyasthDarshanPage()));

    expect(find.text('1 of 5 orbits explored'), findsOneWidget);
    final mun = find.text('Mun · मन');
    await tester.ensureVisible(mun);
    await tester.pump();
    await tester.tap(mun);
    await tester.pump();
    await tester.tap(mun);
    await tester.pump();
    await tester.drag(find.byType(ListView), const Offset(0, 1000));
    await tester.pump();
    expect(find.text('2 of 5 orbits explored'), findsOneWidget);

    for (final name in ['Vritti · वृत्ति', 'Chitta · चित्त', 'Buddhi · बुद्धि']) {
      final button = find.text(name);
      await tester.ensureVisible(button);
      await tester.pump();
      await tester.tap(button);
      await tester.pump();
    }
    await tester.drag(find.byType(ListView), const Offset(0, 1000));
    await tester.pump();
    expect(find.text('All five orbits explored!'), findsOneWidget);
  });
}
