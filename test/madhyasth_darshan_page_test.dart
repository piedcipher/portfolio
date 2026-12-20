import 'package:flutter/material.dart';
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
    expect(tester.hasRunningAnimations, isFalse);
  });
}
