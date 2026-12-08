// Xuất nội dung mặc định trong modules/*/models thành dữ liệu ban đầu cho backend:
//   node scripts/export-seed.mjs        (chạy trong thư mục frontend) → backend/seeds/*.json
// Đọc model qua Vite nên dùng được alias và import '?raw' như khi chạy website.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = fileURLToPath(new URL('../../backend/seeds/', import.meta.url));

const server = await createServer({
  root,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
});

try {
  const load = (path) => server.ssrLoadModule(path);
  const [site, about, aboutPage, media, pillars, contact, contactPage, experts, network, center, partners, events, news] =
    await Promise.all(
      [
        '/src/core/config/site.js',
        '/src/modules/about/models/about.model.js',
        '/src/modules/about/models/aboutPage.model.js',
        '/src/modules/media/models/media.model.js',
        '/src/modules/pillars/models/pillars.model.js',
        '/src/modules/contact/models/contact.model.js',
        '/src/modules/contact/models/contactPage.model.js',
        '/src/modules/experts/models/experts.model.js',
        '/src/modules/network/models/network.model.js',
        '/src/modules/center/models/center.model.js',
        '/src/modules/partners/models/partners.model.js',
        '/src/modules/events/models/events.model.js',
        '/src/modules/news/models/news.model.js',
      ].map(load),
    );

  // ---------- Ảnh ----------
  const images = [];
  const image = (page, url, alt = '') => {
    if (!url) return null;
    let found = images.find((m) => m.page === page && m.url === url && m.alt === alt);
    if (!found) {
      found = { ref: `m${images.length + 1}`, page, url, alt };
      images.push(found);
    }
    return { $media: found.ref };
  };
  const photo = (page, value) => (value ? image(page, value.src, value.alt ?? '') : null);

  // Tiêu đề dạng mảng → chuỗi: đoạn tô màu bọc **…**, hai đoạn thường liền nhau tách bằng |.
  const rich = (parts) =>
    parts
      .map((part, i) => {
        const split = i > 0 && !part.accent && !parts[i - 1].accent ? '|' : '';
        return split + (part.accent ? `**${part.text}**` : part.text);
      })
      .join('')
      .trim();

  const pick = (object, keys) => Object.fromEntries(keys.map((k) => [k, object[k]]));
  const fieldText = (fields) =>
    Object.fromEntries(
      fields.map((f) => [
        f.name,
        { label: f.label, ...(f.type === 'choice' || !('placeholder' in f) ? {} : { placeholder: f.placeholder }) },
      ]),
    );
  const mediaBlock = (page, value) => ({
    title: value.title,
    src: null,
    youtubeId: value.youtubeId ?? '',
    image: photo(page, value.image),
    placeholder: value.placeholder,
  });
  const slug = (text) =>
    text
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const { hero, whoWeAre } = about;
  const { contactSection, contactFields } = contact;
  const { contactForm } = contactPage;

  const menuLinks = (items) =>
    items.map((l) => ({ id: slug(l.label), label: l.label, href: l.href, hidden: Boolean(l.hidden) }));
  const brandPart = (tone) => site.brand.nameParts.find((n) => n.tone === tone)?.text ?? '';

  const blocks = {
    layout: {
      brand: {
        logo: image('layout', site.brand.logo, site.brand.name),
        nameGreen: brandPart('green'),
        nameGold: brandPart('gold'),
        fullName: site.brand.name,
      },
      header: {
        nav: site.mainNav.map((item) => ({
          id: slug(item.label),
          label: item.label,
          href: item.href ?? '',
          hidden: Boolean(item.hidden),
          children: (item.children ?? []).map((c) => ({
            id: slug(c.label),
            label: c.label,
            description: c.description ?? '',
            href: c.href,
            hidden: Boolean(c.hidden),
          })),
        })),
        cta: { ...pick(site.headerCta, ['label', 'href']), hidden: false },
      },
      footer: {
        tagline: site.brand.tagline,
        navTitle: site.footerNav.title,
        links: menuLinks(site.footerNav.links),
        legalTitle: site.footerLegal.title,
        legalLinks: menuLinks(site.footerLegal.links),
        contactTitle: site.contactInfo.title,
      },
    },
    home: {
      hero: {
        title: rich(hero.title),
        ...pick(hero, ['lead', 'description']),
        image: photo('home', hero.image),
      },
      video: mediaBlock('home', media.featuredMedia.home),
      pillars: {
        hidden: Boolean(pillars.pillarsSection.hidden),
        title: rich(pillars.pillarsSection.title),
        ...pick(pillars.pillarsSection, ['description', 'hint']),
        items: pillars.pillars.map((p) => ({
          ...pick(p, ['id', 'name', 'kicker', 'description']),
          hidden: Boolean(p.hidden),
        })),
      },
      whoWeAre: {
        ...pick(whoWeAre, ['title', 'description', 'checklist', 'cta']),
        image: photo('home', whoWeAre.image),
      },
      contactForm: {
        ...pick(contactSection, [
          'title',
          'subtitle',
          'hint',
          'submitLabel',
          'sendingLabel',
          'successMessage',
          'errorMessage',
        ]),
        image: image('home', contactSection.image),
        fieldText: fieldText(contactFields),
      },
    },
    about: {
      hero: { title: rich(aboutPage.aboutHero.title), description: aboutPage.aboutHero.description },
      quote: {
        ...pick(aboutPage.founderQuote, ['quote', 'author', 'portraitPlaceholder']),
        portrait: photo('about', aboutPage.founderQuote.portrait),
      },
      missionVision: { items: aboutPage.missionVision },
      banner: mediaBlock('about', media.featuredMedia.about),
      experts: {
        title: rich(experts.expertsSection.title),
        description: experts.expertsSection.description,
        background: image('about', experts.expertsSection.background),
        items: experts.experts.map((e) => ({
          ...pick(e, ['id', 'name', 'role']),
          photo: photo('about', e.photo),
          mobileLast: Boolean(e.mobileLast),
        })),
      },
      hubSpoke: {
        title: rich(network.hubSpoke.title),
        description: network.hubSpoke.description,
        image: photo('about', network.hubSpoke.image),
        roles: network.hubSpoke.roles.map((r) => ({ id: r.tone, ...pick(r, ['tag', 'tone', 'name', 'text']) })),
        cta: network.hubSpoke.cta,
      },
    },
    center: {
      hero: {
        title: rich(center.centerHero.title),
        description: center.centerHero.description,
        cta: { ...pick(center.centerHero.cta, ['label', 'href']), hidden: Boolean(center.centerHero.cta.hidden) },
      },
      services: {
        title: rich(center.servicesSection.title),
        description: center.servicesSection.description,
        background: image('center', center.servicesSection.background),
        items: center.services.map((s) => ({
          id: s.id,
          title: s.title,
          description: s.description ?? '',
          icon: image('center', s.icon),
        })),
      },
    },
    partners: {
      intro: partners.partnersIntro,
      legend: {
        items: partners.mapLegend.map((l) => ({
          ...pick(l, ['id', 'label', 'text', 'color']),
          textColor: l.textColor ?? '',
        })),
      },
      categories: {
        items: partners.categories.map((c) => ({ id: c.id, label: c.label, hidden: Boolean(c.hidden) })),
      },
      texts: pick(partners, ['potentialNote', 'emptyCategoryText', 'comingSoon']),
      map: {
        eyebrow: partners.partnerMap.eyebrow,
        title: partners.partnerMap.title,
        pins: partners.partnerMap.pins.map(({ label, pin, tag }) => ({
          id: slug(label),
          province: label,
          pinX: pin[0],
          pinY: pin[1],
          tagX: tag[0],
          tagY: tag[1],
        })),
      },
    },
    contact: {
      intro: contactPage.contactIntro,
      form: {
        ...pick(contactForm, [
          'title',
          'description',
          'submitLabel',
          'sendingLabel',
          'consent',
          'errorSummary',
          'errorMessage',
          'success',
        ]),
        image: image('contact', contactForm.image),
        fieldText: fieldText(contactPage.contactPageFields),
      },
      topics: { items: contactPage.contactTopics },
      company: {
        company: site.contactInfo.company,
        taxCode: site.contactInfo.taxCode,
        phone: site.contactInfo.phone.label,
        email: site.contactInfo.email.label,
        address: site.contactInfo.address,
        copyright: site.copyright,
      },
    },
    news: {
      hero: {
        breadcrumbHome: news.newsHero.breadcrumb[0].label,
        breadcrumbCurrent: news.newsHero.breadcrumb[1].label,
        title: rich(news.newsHero.title),
        description: news.newsHero.description,
      },
      texts: pick(news.newsSection, ['featuredLabel', 'listTitle', 'empty', 'pagination', 'nextPage']),
      tabs: {
        allLabel: news.newsAllLabel,
        items: news.newsTabs.map((t) => ({ id: t.id, label: t.label, field: t.field, hidden: false })),
      },
      explore: {
        title: news.newsExplore.title,
        links: news.newsExplore.links.map((l) => pick(l, ['id', 'title', 'description', 'href'])),
      },
      contact: {
        label: news.newsContact.label,
        title: news.newsContact.title,
        cta: pick(news.newsContact.cta, ['label', 'href']),
      },
    },
  };

  const content = Object.entries(blocks).flatMap(([page, list]) =>
    Object.entries(list).map(([key, data]) => ({ page, key, data })),
  );

  const eventRows = events.events.map((e) => ({
    ...pick(e, ['meta', 'title', 'excerpt', 'href']),
    imageId: photo('home', e.image),
    placements: ['home', 'about'],
  }));

  const partnerRows = partners.partners.map((p) => ({
    ...pick(p, ['slug', 'name', 'region', 'province', 'type', 'category', 'legendId', 'cardLabel', 'summary', 'description']),
    detailUrl: p.detailUrl ?? '',
    logoId: image('partners', p.logo, `Logo ${p.name}`),
    logoRoundId: image('partners', p.logoRound, `Logo ${p.name}`),
    logoText: p.logoText ?? '',
    comingSoon: Boolean(p.comingSoon),
  }));

  await mkdir(outDir, { recursive: true });
  const outputs = { media: images, content, events: eventRows, partners: partnerRows };
  for (const [name, value] of Object.entries(outputs)) {
    await writeFile(`${outDir}${name}.json`, `${JSON.stringify(value, null, 2)}\n`);
  }
  console.log(
    `Đã xuất ${content.length} khối, ${eventRows.length} sự kiện, ${partnerRows.length} đối tác, ${images.length} ảnh → backend/seeds/`,
  );
} finally {
  await server.close();
}
