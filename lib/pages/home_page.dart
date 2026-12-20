import 'package:material_ui/material_ui.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:get_it/get_it.dart';
import 'package:page_flip/page_flip.dart';
import 'package:tirth_today/layouts/notebook_layout.dart';
import 'package:tirth_today/utils/constants.dart';
import 'package:tirth_today/widgets/deferred_art_video_player.dart';
import 'package:url_launcher/url_launcher.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key, required this.onToggleTheme});

  final VoidCallback onToggleTheme;

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();

  Widget _buildResponsiveButton({
    required VoidCallback onPressed,
    Widget? icon,
    required Widget label,
    required AppPalette palette,
    required bool isMobile,
  }) {
    return OutlinedButton.icon(
      onPressed: onPressed,
      icon: icon,
      label: label,
      style: OutlinedButton.styleFrom(
        side: BorderSide(color: palette.ink),
        padding: EdgeInsets.symmetric(
          horizontal: isMobile ? 8 : 16,
          vertical: isMobile ? 8 : 10,
        ),
      ),
    );
  }

  Widget _buildDrawerItem({
    required IconData icon,
    required String title,
    required VoidCallback onTap,
    required AppPalette palette,
  }) {
    return ListTile(
      leading: Icon(icon, color: palette.ink),
      title: Text(title, style: TextStyle(color: palette.ink)),
      onTap: () {
        Navigator.pop(context);
        onTap();
      },
    );
  }

  Widget _buildDrawerDivider({
    required IconData icon,
    required String title,
    required Future<void> Function() onTap,
    required AppPalette palette,
  }) {
    return ListTile(
      leading: Icon(icon, color: palette.ink),
      title: Text(title, style: TextStyle(color: palette.ink)),
      onTap: () async {
        Navigator.pop(context);
        await onTap();
      },
    );
  }

  Widget _buildNavigationDrawer(
    BuildContext context,
    AppPalette palette,
    bool isDarkTheme,
  ) {
    return Drawer(
      backgroundColor: palette.paper,
      child: ListView(
        padding: EdgeInsets.zero,
        children: [
          DrawerHeader(
            decoration: BoxDecoration(color: palette.ink),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  Data.name,
                  style: TextStyle(
                    fontSize: 24,
                    color: palette.paper,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  Data.tagline,
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 12, color: palette.paper),
                ),
              ],
            ),
          ),
          _buildDrawerItem(
            icon: isDarkTheme
                ? Icons.light_mode_outlined
                : Icons.dark_mode_outlined,
            title: isDarkTheme ? 'Light theme' : 'Dark theme',
            onTap: widget.onToggleTheme,
            palette: palette,
          ),
          const Divider(),
          _buildDrawerItem(
            icon: Icons.article_outlined,
            title: 'Blog',
            onTap: () => Navigator.of(context).pushNamed('/blog'),
            palette: palette,
          ),
          _buildDrawerItem(
            icon: Icons.work_outline,
            title: 'Job Board',
            onTap: () => Navigator.of(context).pushNamed('/flutter-job-board'),
            palette: palette,
          ),
          _buildDrawerDivider(
            icon: Icons.code_outlined,
            title: 'Flutter Interview Questions',
            onTap: () async {
              final opened = await launchUrl(
                Uri.parse(
                  'https://github.com/piedcipher/flutter-interview-questions',
                ),
                mode: LaunchMode.externalApplication,
              );
              if (!opened && context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text(
                      'Could not open Flutter Interview Questions.',
                    ),
                  ),
                );
              }
            },
            palette: palette,
          ),
          _buildDrawerItem(
            icon: Icons.pets_outlined,
            title: 'Animals',
            onTap: () => Navigator.of(context).pushNamed('/animals'),
            palette: palette,
          ),
          _buildDrawerItem(
            icon: Icons.auto_awesome_outlined,
            title: 'Madhyasth Darshan',
            onTap: () => Navigator.of(context).pushNamed('/madhyasth-darshan'),
            palette: palette,
          ),
          const Divider(),
          _buildDrawerItem(
            icon: Icons.mail_outline,
            title: 'Contact Me',
            onTap: () => _showContactDialog(context),
            palette: palette,
          ),
        ],
      ),
    );
  }

  Future<void> _showContactDialog(BuildContext context) async {
    final shouldEmail = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Contact Me'),
        content: const Text('Open your email app to send us a message.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Close'),
          ),
          FilledButton.icon(
            onPressed: () => Navigator.of(context).pop(true),
            icon: const Icon(Icons.email_outlined),
            label: const Text('Send email'),
          ),
        ],
      ),
    );

    if (shouldEmail != true) return;

    final opened = await launchUrl(
      Uri(scheme: 'mailto', path: 'piedcipher.dev@gmail.com'),
      mode: LaunchMode.externalApplication,
    );

    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not open your email app.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    final isDarkTheme = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      key: _scaffoldKey,
      floatingActionButton: FloatingActionButton.extended(
        heroTag: 'home_next_page_fab',
        onPressed: () {
          GetIt.I
              .get<GlobalKey<PageFlipWidgetState>>()
              .currentState
              ?.nextPage();
        },
        label: Text('Next Page'),
        tooltip: 'Page can be swiped as well',
      ),
      drawer: _buildNavigationDrawer(context, palette, isDarkTheme),
      backgroundColor: palette.paper,
      body: Center(
        child: Stack(
          alignment: Alignment.center,
          children: [
            NotebookLayout(),
            Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  Data.name,
                  style: TextStyle(
                    fontSize: 32,
                    color: palette.ink,
                    fontWeight: FontWeight.w500,
                    decoration: TextDecoration.underline,
                    decorationStyle: TextDecorationStyle.dotted,
                    decorationColor: palette.ink,
                    decorationThickness: .8,
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  Data.tagline,
                  style: TextStyle(
                    fontSize: 18,
                    color: palette.ink,
                    decoration: TextDecoration.underline,
                    decorationStyle: TextDecorationStyle.wavy,
                    decorationColor: palette.ink,
                    decorationThickness: .8,
                  ),
                ),
                const SizedBox(height: 12),
                OverflowBar(
                  spacing: 8,
                  overflowSpacing: 8,
                  children: [
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.github.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.github),
                      onPressed: () {
                        Socials.github.launcher();
                      },
                    ),
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.stackOverflow.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.stackOverflow),
                      onPressed: () {
                        Socials.stackOverflow.launcher();
                      },
                    ),
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.medium.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.medium),
                      onPressed: () {
                        Socials.medium.launcher();
                      },
                    ),
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.twitter.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.xTwitter),
                      onPressed: () {
                        Socials.twitter.launcher();
                      },
                    ),
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.linkedIn.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.linkedinIn),
                      onPressed: () {
                        Socials.linkedIn.launcher();
                      },
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                OverflowBar(
                  spacing: 8,
                  overflowSpacing: 8,
                  children: [
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.speakerDeck.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.speakerDeck),
                      onPressed: () {
                        Socials.speakerDeck.launcher();
                      },
                    ),
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.resume.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.file),
                      onPressed: () {
                        Socials.resume.launcher();
                      },
                    ),
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.art.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.paintbrush),
                      onPressed: () {
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (context) => const DeferredArtVideoPlayer(
                              startImmediately: true,
                            ),
                          ),
                        );
                      },
                    ),
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.unsplash.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.unsplash),
                      onPressed: () {
                        Socials.unsplash.launcher();
                      },
                    ),
                    IconButton(
                      color: palette.ink,
                      tooltip: Socials.teampixel.tooltip,
                      icon: const FaIcon(FontAwesomeIcons.cameraRetro),
                      onPressed: () {
                        Socials.teampixel.launcher();
                      },
                    ),
                  ],
                ),
              ],
            ),
            Positioned(
              top: 12,
              left: 12,
              right: 12,
              child: LayoutBuilder(
                builder: (context, constraints) {
                  final isMobile = constraints.maxWidth < 768;

                  if (isMobile) {
                    return Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        IconButton(
                          icon: Icon(Icons.menu, color: palette.ink),
                          onPressed: () =>
                              _scaffoldKey.currentState?.openDrawer(),
                        ),
                        IconButton(
                          icon: Icon(
                            isDarkTheme
                                ? Icons.light_mode_outlined
                                : Icons.dark_mode_outlined,
                            color: palette.ink,
                          ),
                          onPressed: widget.onToggleTheme,
                        ),
                      ],
                    );
                  }

                  return Wrap(
                    alignment: WrapAlignment.center,
                    spacing: 8.0,
                    runSpacing: 8.0,
                    children: [
                      _buildResponsiveButton(
                        onPressed: widget.onToggleTheme,
                        icon: Icon(
                          isDarkTheme
                              ? Icons.light_mode_outlined
                              : Icons.dark_mode_outlined,
                        ),
                        label: Text(isDarkTheme ? 'Light theme' : 'Dark theme'),
                        palette: palette,
                        isMobile: false,
                      ),
                      _buildResponsiveButton(
                        onPressed: () {
                          Navigator.of(context).pushNamed('/blog');
                        },
                        label: Text(
                          'Blog',
                          style: TextStyle(color: palette.ink),
                        ),
                        palette: palette,
                        isMobile: false,
                      ),
                      _buildResponsiveButton(
                        onPressed: () {
                          Navigator.of(context).pushNamed('/flutter-job-board');
                        },
                        label: Text(
                          'Job Board',
                          style: TextStyle(color: palette.ink),
                        ),
                        palette: palette,
                        isMobile: false,
                      ),
                      _buildResponsiveButton(
                        onPressed: () async {
                          final opened = await launchUrl(
                            Uri.parse(
                              'https://github.com/piedcipher/flutter-interview-questions',
                            ),
                            mode: LaunchMode.externalApplication,
                          );
                          if (!opened && context.mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text(
                                  'Could not open Flutter Interview Questions.',
                                ),
                              ),
                            );
                          }
                        },
                        icon: const Icon(Icons.open_in_new),
                        label: Text(
                          'Flutter Interview Questions',
                          style: TextStyle(color: palette.ink),
                        ),
                        palette: palette,
                        isMobile: false,
                      ),
                      _buildResponsiveButton(
                        onPressed: () {
                          Navigator.of(context).pushNamed('/animals');
                        },
                        label: Text(
                          'Animals',
                          style: TextStyle(color: palette.ink),
                        ),
                        palette: palette,
                        isMobile: false,
                      ),
                      _buildResponsiveButton(
                        onPressed: () {
                          Navigator.of(context).pushNamed('/madhyasth-darshan');
                        },
                        label: Text(
                          'Madhyasth Darshan',
                          style: TextStyle(color: palette.ink),
                        ),
                        palette: palette,
                        isMobile: false,
                      ),
                      FilledButton.icon(
                        onPressed: () => _showContactDialog(context),
                        icon: const Icon(Icons.mail_outline),
                        label: const Text('Contact Me'),
                        style: FilledButton.styleFrom(
                          backgroundColor: palette.ink,
                          foregroundColor: palette.paper,
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
            Positioned(left: 40, child: const Natraj()),
          ],
        ),
      ),
    );
  }
}

class Natraj extends StatefulWidget {
  const Natraj({super.key});

  @override
  State<Natraj> createState() => _NatrajState();
}

class _NatrajState extends State<Natraj> with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2400),
    )..repeat(reverse: false);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDarkTheme = Theme.of(context).brightness == Brightness.dark;

    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        const DecoratedBox(
          decoration: BoxDecoration(color: Colors.black),
          child: SizedBox(height: 100, width: 35),
        ),
        const DecoratedBox(
          decoration: BoxDecoration(color: Colors.white),
          child: SizedBox(height: 10, width: 35),
        ),
        Stack(
          alignment: Alignment.center,
          children: [
            const DecoratedBox(
              decoration: BoxDecoration(color: Colors.black),
              child: SizedBox(height: 400, width: 35),
            ),
            const Row(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.black),
                  child: SizedBox(height: 400, width: 1),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.red),
                  child: SizedBox(height: 400, width: 2),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.black),
                  child: SizedBox(height: 400, width: 4),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.red),
                  child: SizedBox(height: 400, width: 4),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.black),
                  child: SizedBox(height: 400, width: 12),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.red),
                  child: SizedBox(height: 400, width: 4),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.black),
                  child: SizedBox(height: 400, width: 4),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.red),
                  child: SizedBox(height: 400, width: 2),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(color: Colors.black),
                  child: SizedBox(height: 400, width: 1),
                ),
              ],
            ),
          ],
        ),
        ClipPath(
          clipper: WoodClipper(),
          child: const DecoratedBox(
            decoration: BoxDecoration(color: Color(0xFFBC664F)),
            child: SizedBox(height: 65, width: 35),
          ),
        ),
        ClipPath(
          clipper: InkClipper(),
          child: DecoratedBox(
            decoration: BoxDecoration(
              color: isDarkTheme ? Colors.white : const Color(0xFF141519),
            ),
            child: SizedBox(height: 30, width: 15),
          ),
        ),
      ],
    );
  }
}

class WoodClipper extends CustomClipper<Path> {
  @override
  Path getClip(Size size) {
    double width = size.width;
    double height = size.height;
    double offset = 10;
    final path = Path();
    path.lineTo(offset, height);
    path.lineTo(width - offset, height);
    path.lineTo(width, 0);
    path.close();
    return path;
  }

  @override
  bool shouldReclip(covariant CustomClipper<Path> oldClipper) {
    return false;
  }
}

class InkClipper extends CustomClipper<Path> {
  @override
  Path getClip(Size size) {
    double width = size.width;
    double height = size.height;
    double offset = 7;
    final path = Path();
    path.lineTo(offset, height);
    path.lineTo(width - offset, height);
    path.lineTo(width, 0);
    path.close();
    return path;
  }

  @override
  bool shouldReclip(covariant CustomClipper<Path> oldClipper) {
    return false;
  }
}
