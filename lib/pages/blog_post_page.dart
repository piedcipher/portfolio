import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_markdown/flutter_markdown.dart';
import 'package:pointer_interceptor/pointer_interceptor.dart';
import 'package:tirth_today/data/github_blog_repository.dart';
import 'package:tirth_today/models/blog_post.dart';
import 'package:tirth_today/utils/constants.dart';
import 'package:tirth_today/widgets/twitter_embed.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:youtube_player_iframe/youtube_player_iframe.dart';

class BlogPostPage extends StatelessWidget {
  const BlogPostPage({super.key, required this.slug});

  final String slug;

  static const _repository = GitHubBlogRepository();

  Future<void> _copyPostLink(BuildContext context) async {
    final currentUri = Uri.base;
    final encodedSlug = Uri.encodeComponent(slug);
    final postUri = currentUri.fragment.startsWith('/blog/')
        ? currentUri.replace(
            query: '',
            fragment: '/blog/$encodedSlug',
          )
        : currentUri.replace(
            path: '/blog/$encodedSlug',
            query: '',
            fragment: '',
          );
    await Clipboard.setData(ClipboardData(text: postUri.toString()));
    if (!context.mounted) {
      return;
    }
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Blog link copied to clipboard.')),
    );
  }

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return Scaffold(
      backgroundColor: palette.paper,
      body: SafeArea(
        child: SelectionArea(
          child: Align(
            alignment: Alignment.topCenter,
            child: ListView(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
              children: [
                Row(
                  children: [
                    IconButton(
                      tooltip: 'Back to blog',
                      onPressed: () {
                        if (Navigator.of(context).canPop()) {
                          Navigator.of(context).pop();
                        } else {
                          Navigator.of(context).pushReplacementNamed('/blog');
                        }
                      },
                      icon: const Icon(Icons.arrow_back),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        'Blog Post',
                        style: TextStyle(
                          fontSize: 24,
                          color: palette.ink,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    IconButton(
                      tooltip: 'Copy blog link',
                      onPressed: () => _copyPostLink(context),
                      icon: const Icon(Icons.copy),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                FutureBuilder<BlogPost?>(
                  future: _repository.fetchPostBySlug(slug),
                  builder: (context, snapshot) {
                    if (snapshot.connectionState != ConnectionState.done) {
                      return const Padding(
                        padding: EdgeInsets.all(40),
                        child: Center(child: CircularProgressIndicator()),
                      );
                    }

                    if (snapshot.hasError || snapshot.data == null) {
                      return const _BlogPostNotFound();
                    }

                    final post = snapshot.data!;
                    return _BlogPostBody(
                      post: post,
                      onTagTap: (tag) {
                        final encodedTag = Uri.encodeQueryComponent(tag);
                        Navigator.of(
                          context,
                        ).pushReplacementNamed('/blog?tag=$encodedTag');
                      },
                    );
                  },
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _BlogPostBody extends StatelessWidget {
  const _BlogPostBody({required this.post, required this.onTagTap});

  final BlogPost post;
  final ValueChanged<String> onTagTap;

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    final contentBlocks = _splitContentBlocks(post.markdown);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          '${_formatDate(post.publishedOn)}  •  ${post.readTimeMinutes} min read',
          style: TextStyle(
            fontSize: 13,
            color: palette.mutedInk,
          ),
        ),
        if (post.tags.isNotEmpty) ...[
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final tag in post.tags)
                ActionChip(
                  label: Text(tag),
                  backgroundColor: palette.surface,
                  onPressed: () => onTagTap(tag),
                ),
            ],
          ),
        ],
        const SizedBox(height: 10),
        ..._buildContentWidgets(contentBlocks),
      ],
    );
  }
}

List<Widget> _buildContentWidgets(List<_BlogContentBlock> contentBlocks) {
  final widgets = <Widget>[];

  void addGap() {
    if (widgets.isNotEmpty) {
      widgets.add(const SizedBox(height: 20));
    }
  }

  for (var index = 0; index < contentBlocks.length; index++) {
    final block = contentBlocks[index];

    if (block.detailsTitle != null) {
      final nestedBlocks = <_BlogContentBlock>[];
      var nextIndex = index + 1;
      while (nextIndex < contentBlocks.length &&
          !contentBlocks[nextIndex].isDetailsEnd) {
        nestedBlocks.add(contentBlocks[nextIndex]);
        nextIndex++;
      }

      addGap();
      widgets.add(
        _CollapsibleSection(
          title: block.detailsTitle!,
          children: _buildContentWidgets(nestedBlocks),
        ),
      );

      if (nextIndex < contentBlocks.length &&
          contentBlocks[nextIndex].isDetailsEnd) {
        index = nextIndex;
      }
      continue;
    }

    if (block.isDetailsEnd) {
      continue;
    }

    addGap();
    widgets.add(
      block.isYoutube
          ? _YoutubeEmbed(videoId: block.videoId!)
          : block.twitterUrl != null
          ? _TwitterEmbed(text: block.twitterText!, url: block.twitterUrl!)
          : block.gallery != null
          ? _BlogPhotoGallery(images: block.gallery!)
          : _BlogMarkdown(markdown: block.markdown!),
    );
  }

  return widgets;
}

class _BlogPhotoGallery extends StatelessWidget {
  const _BlogPhotoGallery({required this.images});

  final List<_GalleryImage> images;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final columnCount = constraints.maxWidth >= 900
            ? 3
            : constraints.maxWidth >= 350
            ? 2
            : 1;
        return Row(
          key: const ValueKey('blog-photo-gallery'),
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            for (var column = 0; column < columnCount; column++) ...[
              if (column > 0) const SizedBox(width: 12),
              Expanded(
                child: Column(
                  children: [
                    for (
                      var index = column;
                      index < images.length;
                      index += columnCount
                    )
                      Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: Image.asset(
                          'assets/${images[index].path}',
                          width: double.infinity,
                          fit: BoxFit.fitWidth,
                          semanticLabel: images[index].label,
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ],
        );
      },
    );
  }
}

class _BlogMarkdown extends StatelessWidget {
  const _BlogMarkdown({required this.markdown});

  final String markdown;

  @override
  Widget build(BuildContext context) {
    return MarkdownBody(
      data: markdown,
      imageDirectory: 'assets',
      sizedImageBuilder: (config) {
        final uri = config.uri;
        final scheme = uri.scheme.toLowerCase();
        final isRemote = scheme == 'https' || scheme == 'http';

        if (isRemote) {
          return Image.network(
            uri.toString(),
            width: config.width,
            height: config.height,
            fit: BoxFit.contain,
            webHtmlElementStrategy: WebHtmlElementStrategy.prefer,
          );
        }

        return Image.asset(
          uri.toString(),
          width: config.width,
          height: config.height,
          fit: BoxFit.contain,
        );
      },
      onTapLink: (text, href, title) async {
        if (href == null || href.isEmpty) {
          return;
        }

        final uri = Uri.tryParse(href);
        final scheme = uri?.scheme.toLowerCase();
        final isAllowedScheme = scheme == 'https' || scheme == 'http';
        if (uri != null && isAllowedScheme) {
          await launchUrl(uri);
        }
      },
    );
  }
}

class _TwitterEmbed extends StatelessWidget {
  const _TwitterEmbed({required this.text, required this.url});

  final String text;
  final String url;

  @override
  Widget build(BuildContext context) {
    return TwitterEmbed(text: text, url: url);
  }
}

class _YoutubeEmbed extends StatefulWidget {
  const _YoutubeEmbed({required this.videoId});

  final String videoId;

  @override
  State<_YoutubeEmbed> createState() => _YoutubeEmbedState();
}

class _YoutubeEmbedState extends State<_YoutubeEmbed> {
  YoutubePlayerController? _controller;
  bool _isPlayerVisible = false;
  bool _allowPlayerInteraction = false;

  String get _thumbnailUrl =>
      'https://i.ytimg.com/vi/${widget.videoId}/hqdefault.jpg';

  void _activatePlayer() {
    _controller ??= YoutubePlayerController.fromVideoId(
      videoId: widget.videoId,
      params: const YoutubePlayerParams(
        showFullscreenButton: true,
        strictRelatedVideos: true,
      ),
    );
    setState(() {
      _isPlayerVisible = true;
      _allowPlayerInteraction = false;
    });
  }

  @override
  void dispose() {
    _controller?.close();
    super.dispose();
  }

  void _onScrollEvent(PointerScrollEvent event) {
    final scrollable = Scrollable.maybeOf(context);
    if (scrollable == null) {
      return;
    }

    final position = scrollable.position;
    position.jumpTo(
      (position.pixels + event.scrollDelta.dy).clamp(
        position.minScrollExtent,
        position.maxScrollExtent,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final borderRadius = BorderRadius.circular(12);

    final thumbnail = ClipRRect(
      borderRadius: borderRadius,
      child: AspectRatio(
        aspectRatio: 16 / 9,
        child: Stack(
          fit: StackFit.expand,
          children: [
            Image.network(
              _thumbnailUrl,
              fit: BoxFit.cover,
              webHtmlElementStrategy: WebHtmlElementStrategy.prefer,
              errorBuilder: (_, _, _) => const ColoredBox(color: Colors.black),
            ),
            ColoredBox(color: Colors.black.withAlpha(70)),
            const Center(
              child: Icon(
                Icons.play_circle_fill,
                size: 64,
                color: Colors.white,
              ),
            ),
          ],
        ),
      ),
    );

    final player = DecoratedBox(
      decoration: BoxDecoration(
        color: Colors.black,
        borderRadius: borderRadius,
      ),
      child: ClipRRect(
        borderRadius: borderRadius,
        child: _controller == null
            ? const AspectRatio(aspectRatio: 16 / 9, child: SizedBox.shrink())
            : YoutubePlayer(controller: _controller!, aspectRatio: 16 / 9),
      ),
    );

    if (!_isPlayerVisible) {
      return GestureDetector(
        onTap: _activatePlayer,
        child: MouseRegion(cursor: SystemMouseCursors.click, child: thumbnail),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Stack(
          children: [
            player,
            if (!_allowPlayerInteraction)
              Positioned.fill(
                child: PointerInterceptor(
                  child: Listener(
                    behavior: HitTestBehavior.opaque,
                    onPointerSignal: (event) {
                      if (event is PointerScrollEvent) {
                        _onScrollEvent(event);
                      }
                    },
                    child: const SizedBox.expand(),
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
        TextButton.icon(
          onPressed: () {
            setState(() {
              _allowPlayerInteraction = !_allowPlayerInteraction;
            });
          },
          icon: Icon(
            _allowPlayerInteraction ? Icons.pan_tool_alt : Icons.mouse,
          ),
          label: Text(
            _allowPlayerInteraction
                ? 'Back to scroll mode'
                : 'Interact with video',
          ),
        ),
      ],
    );
  }
}

class _CollapsibleSection extends StatelessWidget {
  const _CollapsibleSection({required this.title, required this.children});

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return Card(
      color: palette.surface,
      margin: EdgeInsets.zero,
      child: Theme(
        data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
        child: ExpansionTile(
          tilePadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
          childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
          iconColor: palette.ink,
          collapsedIconColor: palette.ink,
          title: Text(
            title,
            style: TextStyle(
              fontSize: 20,
              color: palette.ink,
              fontWeight: FontWeight.w600,
            ),
          ),
          children: children,
        ),
      ),
    );
  }
}

class _BlogContentBlock {
  const _BlogContentBlock.markdown(this.markdown)
    : videoId = null,
      isYoutube = false,
      twitterUrl = null,
      twitterText = null,
      gallery = null,
      detailsTitle = null,
      isDetailsEnd = false;

  const _BlogContentBlock.youtube(this.videoId)
    : markdown = null,
      isYoutube = true,
      twitterUrl = null,
      twitterText = null,
      gallery = null,
      detailsTitle = null,
      isDetailsEnd = false;

  const _BlogContentBlock.twitter({
    required this.twitterText,
    required this.twitterUrl,
  }) : markdown = null,
       videoId = null,
       isYoutube = false,
       gallery = null,
       detailsTitle = null,
       isDetailsEnd = false;

  const _BlogContentBlock.gallery(this.gallery)
    : markdown = null,
      videoId = null,
      isYoutube = false,
      twitterUrl = null,
      twitterText = null,
      detailsTitle = null,
      isDetailsEnd = false;

  const _BlogContentBlock.detailsStart(this.detailsTitle)
    : markdown = null,
      videoId = null,
      isYoutube = false,
      twitterUrl = null,
      twitterText = null,
      gallery = null,
      isDetailsEnd = false;

  const _BlogContentBlock.detailsEnd()
    : markdown = null,
      videoId = null,
      isYoutube = false,
      twitterUrl = null,
      twitterText = null,
      gallery = null,
      detailsTitle = null,
      isDetailsEnd = true;

  final String? markdown;
  final String? videoId;
  final bool isYoutube;
  final String? twitterUrl;
  final String? twitterText;
  final List<_GalleryImage>? gallery;
  final String? detailsTitle;
  final bool isDetailsEnd;
}

class _GalleryImage {
  const _GalleryImage({required this.label, required this.path});

  final String label;
  final String path;
}

List<_BlogContentBlock> _splitContentBlocks(String markdown) {
  final lines = markdown.split('\n');
  final blocks = <_BlogContentBlock>[];
  final buffer = <String>[];
  var awaitingDetailsSummary = false;

  void flushMarkdown() {
    final chunk = buffer.join('\n').trim();
    if (chunk.isNotEmpty) {
      blocks.add(_BlogContentBlock.markdown(chunk));
    }
    buffer.clear();
  }

  for (var index = 0; index < lines.length; index++) {
    final line = lines[index];
    final trimmedLine = line.trim();

    if (trimmedLine == '<!-- gallery -->') {
      final end = lines.indexOf('<!-- /gallery -->', index + 1);
      if (end != -1) {
        final images = <_GalleryImage>[];
        final imagePattern = RegExp(r'^!\[([^\]]*)\]\((blogs_assets/[^)]+)\)$');
        for (final galleryLine in lines.sublist(index + 1, end)) {
          final match = imagePattern.firstMatch(galleryLine.trim());
          if (match == null) {
            images.clear();
            break;
          }
          images.add(
            _GalleryImage(label: match.group(1)!, path: match.group(2)!),
          );
        }
        if (images.isNotEmpty) {
          flushMarkdown();
          blocks.add(_BlogContentBlock.gallery(images));
          index = end;
          continue;
        }
      }
    }

    if (_isDetailsOpen(trimmedLine)) {
      flushMarkdown();
      awaitingDetailsSummary = true;
      continue;
    }

    final detailsSummary = _extractDetailsSummary(trimmedLine);
    if (detailsSummary != null) {
      flushMarkdown();
      blocks.add(_BlogContentBlock.detailsStart(detailsSummary));
      awaitingDetailsSummary = false;
      continue;
    }

    if (_isDetailsClose(trimmedLine)) {
      flushMarkdown();
      blocks.add(const _BlogContentBlock.detailsEnd());
      awaitingDetailsSummary = false;
      continue;
    }

    if (awaitingDetailsSummary && trimmedLine.isEmpty) {
      continue;
    }

    final videoId = _extractYoutubeVideoId(trimmedLine);
    if (videoId != null) {
      flushMarkdown();
      blocks.add(_BlogContentBlock.youtube(videoId));
      continue;
    }

    final twitterEmbed = _extractTwitterEmbed(trimmedLine);
    if (twitterEmbed != null) {
      flushMarkdown();
      blocks.add(
        _BlogContentBlock.twitter(
          twitterText: twitterEmbed.text,
          twitterUrl: twitterEmbed.url,
        ),
      );
      continue;
    }

    awaitingDetailsSummary = false;
    buffer.add(line);
  }

  flushMarkdown();
  return blocks;
}

class _TwitterEmbedData {
  const _TwitterEmbedData({required this.text, required this.url});

  final String text;
  final String url;
}

_TwitterEmbedData? _extractTwitterEmbed(String line) {
  if (!line.startsWith('<blockquote class="twitter-tweet">')) {
    return null;
  }

  final textMatch = RegExp(r'<p[^>]*>(.*?)</p>').firstMatch(line);
  final urlMatch = RegExp(r'<a href="(https://x\.com/[^\"]+)').firstMatch(line);
  final text = textMatch?.group(1)?.replaceAll(RegExp(r'<[^>]+>'), '').trim();
  final url = urlMatch?.group(1);
  if (text == null || text.isEmpty || url == null || url.isEmpty) {
    return null;
  }

  return _TwitterEmbedData(text: text, url: url);
}

String? _extractYoutubeVideoId(String line) {
  if (line.isEmpty) {
    return null;
  }

  final match = RegExp(r'^<?(https?://[^\s>]+)>?$').firstMatch(line);
  final url = match?.group(1);
  if (url == null) {
    return null;
  }

  final uri = Uri.tryParse(url);
  if (uri == null) {
    return null;
  }

  final host = uri.host.toLowerCase();
  if (host == 'youtu.be') {
    final segment = uri.pathSegments.isEmpty ? '' : uri.pathSegments.first;
    return segment.isEmpty ? null : segment;
  }

  if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    final videoId = uri.queryParameters['v'];
    if (videoId != null && videoId.isNotEmpty) {
      return videoId;
    }

    if (uri.pathSegments.length >= 2 &&
        (uri.pathSegments.first == 'embed' ||
            uri.pathSegments.first == 'shorts')) {
      return uri.pathSegments[1];
    }
  }

  return null;
}

bool _isDetailsOpen(String line) => line.toLowerCase() == '<details>';

bool _isDetailsClose(String line) => line.toLowerCase() == '</details>';

String? _extractDetailsSummary(String line) {
  final match = RegExp(
    r'^<summary>(.+)</summary>$',
    caseSensitive: false,
  ).firstMatch(line);
  final title = match?.group(1)?.trim();
  if (title == null || title.isEmpty) {
    return null;
  }

  return title;
}

class _BlogPostNotFound extends StatelessWidget {
  const _BlogPostNotFound();

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return Padding(
      padding: EdgeInsets.only(top: 16),
      child: Text(
        'This post could not be loaded from local assets.',
        style: TextStyle(
          fontSize: 16,
          color: palette.mutedInk,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

String _formatDate(DateTime date) {
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return '${monthNames[date.month - 1]} ${date.day}, ${date.year}';
}
