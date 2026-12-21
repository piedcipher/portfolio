import 'package:flutter_scene/scene.dart' as scene;
import 'package:material_ui/material_ui.dart';
import 'package:vector_math/vector_math.dart' as vm;

class OrbitCore extends StatefulWidget {
  const OrbitCore({super.key});

  @override
  State<OrbitCore> createState() => _OrbitCoreState();
}

class _OrbitCoreState extends State<OrbitCore> {
  late final Future<void> _resources;
  late final _geometry = scene.SphereGeometry(radius: 1);
  late final _material = scene.PhysicallyBasedMaterial()
    ..baseColorFactor = vm.Vector4(1, 0.55, 0.12, 1)
    ..emissiveFactor = vm.Vector4(0.7, 0.2, 0.02, 1)
    ..roughnessFactor = 0.3;

  @override
  void initState() {
    super.initState();
    _resources =
        Future.sync(() {
          scene.FlutterScene.ensureInitialized();
          return scene.Scene.initializeStaticResources();
        }).catchError((Object error, StackTrace stack) {
          debugPrint('Could not initialize the 3D orbit: $error\n$stack');
          Error.throwWithStackTrace(error, stack);
        });
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<void>(
      future: _resources,
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return const Icon(Icons.error_outline, color: Colors.white);
        }
        if (snapshot.connectionState != ConnectionState.done) {
          return const SizedBox.shrink();
        }
        return scene.SceneView.declarative(
          autoTick: false,
          camera: scene.PerspectiveCamera(position: vm.Vector3(0, 0, 3)),
          errorBuilder: (context, error, retry) {
            debugPrint('Could not render the 3D orbit: $error');
            return const Icon(Icons.error_outline, color: Colors.white);
          },
          children: [scene.SceneMesh(geometry: _geometry, material: _material)],
        );
      },
    );
  }
}
