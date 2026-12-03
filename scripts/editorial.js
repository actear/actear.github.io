const { escapeRegExp, stripHTML, unescapeHTML } = require('hexo-util');

hexo.extend.helper.register('journal_text', html => unescapeHTML(stripHTML(String(html || '')
    .replace(/<!--[^]*?-->/g, '')
    .replace(/<\/(?:p|h[1-6]|li|pre|td|tr|div)>/gi, ' '))).replace(/\s+/g, ' ').trim());

// A cover is editorial only when explicitly described as a photograph by the author.
hexo.extend.helper.register('is_photo_essay', post => !!(post && !post.secret && post.cover && post.cover_alt &&
    post.categories && post.categories.toArray().some(category => category.name === '随笔')));

// Move the first standalone copy of the cover to the article heading on the web.
// The Markdown and RSS keep the photograph in its original place.
hexo.extend.helper.register('photo_essay_body', function (post) {
    const src = escapeRegExp(this.url_for(post.cover));
    const picture = new RegExp('<p>\\s*<img\\b(?=[^>]*\\ssrc="' + src + '")[^>]*>\\s*</p>', 'i');
    return post.content.replace(picture, '');
});
