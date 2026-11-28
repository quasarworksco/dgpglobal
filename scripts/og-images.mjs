// Renders the social share images (1200x630) for every page and language into assets/og/<ref>-<lang>.jpg.
// Run from the repo root after `npm install --no-save playwright sharp @fontsource/bebas-neue @fontsource/dm-sans`:
//   node scripts/og-images.mjs            (every page)
//   node scripts/og-images.mjs crm llc    (only those pages)
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fontFile = (pkg, file) => path.join(path.dirname(require.resolve(`${pkg}/package.json`)), 'files', file);
const dataUri = async (file, type) => `data:${type};base64,${(await fs.readFile(file)).toString('base64')}`;

const PAGES = {
  home:      { shot: 'pina-water-system',
               es: ['Tu página web lista en 48 horas', 'TU NEGOCIO MERECE', 'UNA WEB QUE VENDA', 'Páginas web y sistemas a medida. En español e inglés.'],
               en: ['Your website live in 48 hours', 'YOUR BUSINESS DESERVES', 'A WEBSITE THAT SELLS', 'Websites and custom systems. In English and Spanish.'] },
  web:       { shot: 'caibo-construction',
               es: ['Diseño web profesional', 'PÁGINAS WEB', 'QUE VENDEN', 'Landing pages en 24–48h, sitios multi-página y premium.'],
               en: ['Professional web design', 'WEBSITES', 'THAT SELL', 'Landing pages in 24–48h, multi-page and premium sites.'] },
  packages:  { shot: 'smelling-clean',
               es: ['Branding · Redes sociales', 'TU MARCA LISTA', 'PARA CRECER', 'Logo, redes, seguidores y posts en un solo paquete.'],
               en: ['Branding · Social media', 'YOUR BRAND', 'READY TO GROW', 'Logo, social media, followers and posts in one package.'] },
  systems:   { shot: 'moya-company',
               es: ['Software a medida', 'SISTEMAS HECHOS', 'PARA TU NEGOCIO', 'Paneles, facturación, reservas y apps web desde cero.'],
               en: ['Custom software', 'SYSTEMS BUILT', 'FOR YOUR BUSINESS', 'Dashboards, billing, bookings and web apps built from scratch.'] },
  portfolio: { shot: 'valpa-truck',
               es: ['Portafolio', 'PROYECTOS QUE HABLAN', 'POR SÍ SOLOS', 'Sitios reales para negocios en Florida y todo USA.'],
               en: ['Portfolio', 'PROJECTS THAT SPEAK', 'FOR THEMSELVES', 'Real websites for businesses across Florida and the USA.'] },
  audit:     { shot: 'appliance-solutions-901',
               es: ['Gratis · Sin compromiso', 'TU WEB REVISADA', 'GRATIS EN 24H', 'Velocidad, celular, Google y conversión en un informe claro.'],
               en: ['Free · No commitment', 'YOUR SITE REVIEWED', 'FREE IN 24H', 'Speed, mobile, Google and conversion in one clear report.'] },
  partners:  { shot: 'cleaning-group',
               es: ['Programa de aliados', 'OFRECE PÁGINAS WEB', 'CON TU MARCA', 'Para gestores de LLC y contadores: 25% de descuento y marca blanca.'],
               en: ['Partner program', 'OFFER WEBSITES', 'UNDER YOUR BRAND', 'For LLC agents and accountants: 25% off and white label.'] },
  ind_cleaning:     { shot: 'smelling-clean',
               es: ['Diseño web por industria', 'PÁGINAS WEB PARA', 'COMPAÑÍAS DE LIMPIEZA', 'Cotizaciones, zonas de servicio y reseñas que generan confianza.'],
               en: ['Web design by industry', 'WEBSITES FOR', 'CLEANING COMPANIES', 'Quotes, service areas and reviews that build trust.'] },
  ind_construction: { shot: 'caibo-construction',
               es: ['Diseño web por industria', 'PÁGINAS WEB PARA', 'CONSTRUCTORAS', 'Portafolio de obras, licencias y estimados en línea.'],
               en: ['Web design by industry', 'WEBSITES FOR', 'CONTRACTORS', 'Project gallery, licenses and online estimates.'] },
  ind_home:         { shot: 'appliance-solutions-901',
               es: ['Diseño web por industria', 'PÁGINAS WEB PARA', 'SERVICIOS DEL HOGAR', 'Llamada en un toque, citas en línea y zonas de servicio.'],
               en: ['Web design by industry', 'WEBSITES FOR', 'HOME SERVICES', 'One-tap calling, booking requests and service areas.'] },
  ind_retail:       { shot: 'the-sweet-zone',
               es: ['Diseño web por industria', 'TU TIENDA ONLINE', 'VENDIENDO 24/7', 'Catálogo, pedidos por WhatsApp y panel de pedidos.'],
               en: ['Web design by industry', 'YOUR ONLINE STORE', 'SELLING 24/7', 'Catalog, WhatsApp orders and an order panel.'] },
  ind_professional: { shot: 'moya-company',
               es: ['Diseño web por industria', 'PÁGINAS WEB PARA', 'PROFESIONALES', 'Contadores, gestores de LLC, seguros y consultores.'],
               en: ['Web design by industry', 'WEBSITES FOR', 'PROFESSIONALS', 'Accountants, LLC agents, insurance and consultants.'] },
  ind_training:     { shot: 'valpa-truck',
               es: ['Diseño web por industria', 'PÁGINAS WEB PARA', 'ESCUELAS Y CURSOS', 'Programas, precios e inscripción en línea.'],
               en: ['Web design by industry', 'WEBSITES FOR', 'SCHOOLS & TRAINING', 'Programs, pricing and online enrollment.'] },
  ind_auto:         { shot: 'casanova-car-care',
               es: ['Diseño web por industria', 'PÁGINAS WEB PARA', 'TALLERES MECÁNICOS', 'Citas por WhatsApp, servicios claros y reseñas.'],
               en: ['Web design by industry', 'WEBSITES FOR', 'AUTO REPAIR SHOPS', 'WhatsApp booking, clear services and reviews.'] },
  guides:           { shot: 'pina-water-system',
               es: ['Blog', 'GUÍAS PARA HACER', 'CRECER TU NEGOCIO', 'Páginas web, Google y marketing digital sin tecnicismos.'],
               en: ['Blog', 'GUIDES TO GROW', 'YOUR BUSINESS', 'Websites, Google and digital marketing without the jargon.'] },
  guide_cleaning_site: { shot: 'cleaning-group',
               es: ['Guía · Limpieza', 'QUÉ DEBE TENER LA WEB', 'DE TU COMPAÑÍA DE LIMPIEZA', 'Checklist 2026: 10 puntos que revisa un cliente antes de cotizar.'],
               en: ['Guide · Cleaning', 'WHAT YOUR CLEANING', 'WEBSITE NEEDS', 'The 2026 checklist: 10 things customers check before asking for a quote.'] },
  guide_new_llc:    { shot: 'moya-company',
               es: ['Guía · Negocios nuevos', 'YA ABRÍ MI LLC:', '7 PASOS PARA VENDER', 'Cómo conseguir tus primeros clientes en Florida.'],
               en: ['Guide · New businesses', 'JUST FORMED AN LLC?', '7 STEPS TO SELL', 'How to land your first customers in Florida.'] },
  guide_website_cost: { shot: 'caibo-construction',
               es: ['Guía · Precios', '¿CUÁNTO CUESTA', 'UNA PÁGINA WEB?', 'Qué define el precio y cómo elegir sin pagar de más.'],
               en: ['Guide · Pricing', 'HOW MUCH DOES', 'A WEBSITE COST?', 'What drives the price and how to choose without overpaying.'] },
  guide_google_maps: { shot: 'appliance-solutions-901',
               es: ['Guía · SEO local', 'CÓMO APARECER', 'EN GOOGLE MAPS', 'Configura tu perfil de Google Business paso a paso.'],
               en: ['Guide · Local SEO', 'HOW TO SHOW UP', 'ON GOOGLE MAPS', 'Set up your Google Business Profile step by step.'] },
  autopilot: { shot: 'the-sweet-zone',
               es: ['Social Media Autopilot · $155/mes', 'TUS REDES EN', 'PILOTO AUTOMÁTICO', '20 posts al mes con tu marca, publicados solos en Facebook e Instagram.'],
               en: ['Social Media Autopilot · $155/mo', 'YOUR SOCIAL MEDIA', 'ON AUTOPILOT', '20 branded posts a month, auto-published to Facebook and Instagram.'] },
  nhd: { shot: 'casanova-car-care',
               es: ['Programa Negocio Hispano Digital', '10 WEBS GRATIS PARA', 'NEGOCIOS HISPANOS', 'Miami, Tampa, Orlando, Ocala, Houston y Dallas. Postula hasta el 15 de diciembre.'],
               en: ['Hispanic Business Digital program', '10 FREE WEBSITES FOR', 'HISPANIC BUSINESSES', 'Miami, Tampa, Orlando, Ocala, Houston and Dallas. Apply by December 15.'] },
  llc: { shot: 'casanova-car-care',
               es: ['Registro de empresas', 'ABRE TU EMPRESA', 'Y SAL A VENDER', 'LLC, EIN, página web y Google en un solo paquete.'],
               en: ['Business registration', 'START YOUR COMPANY', 'AND START SELLING', 'LLC, EIN, website and Google in one package.'] },
  crm: { shot: 'moya-company',
               es: ['CRM a medida · $997', 'TODO TU NEGOCIO', 'EN UN SOLO PANEL', 'Clientes, ventas, cobros y equipo. Pago único, sin mensualidades.'],
               en: ['Custom CRM · $997', 'YOUR WHOLE BUSINESS', 'IN ONE DASHBOARD', 'Customers, sales, payments and team. One-time, no subscriptions.'] },
  guide_logo_cost: { shot: 'the-sweet-zone',
               es: ['Guía · Branding', '¿CUÁNTO CUESTA', 'UN LOGO PRO?', 'Precios reales, qué debe incluir y cómo elegir bien.'],
               en: ['Guide · Branding', 'HOW MUCH DOES', 'A LOGO COST?', 'Real prices, what it should include and how to choose.'] },
  guide_whatsapp_sales: { shot: 'ava-multiservices',
               es: ['Guía · Ventas', 'VENDE MÁS POR', 'WHATSAPP', 'Botón, mensajes automáticos, catálogo y seguimiento.'],
               en: ['Guide · Sales', 'SELL MORE ON', 'WHATSAPP', 'Button, automatic replies, catalog and follow-up.'] },
  city_florida: { shot: 'pina-water-system',
               es: ['Diseño web · Florida', 'DISEÑO WEB EN', 'FLORIDA', 'Páginas web bilingües en 24–48h para negocios locales.'],
               en: ['Web design · Florida', 'WEB DESIGN IN', 'FLORIDA', 'Bilingual websites in 24–48h for local businesses.'] },
  city_miami: { shot: 'pina-water-system',
               es: ['Diseño web · Miami', 'DISEÑO WEB EN', 'MIAMI', 'Páginas web bilingües en 24–48h para negocios locales.'],
               en: ['Web design · Miami', 'WEB DESIGN IN', 'MIAMI', 'Bilingual websites in 24–48h for local businesses.'] },
  city_fortmyers: { shot: 'caibo-construction',
               es: ['Diseño web · Fort Myers', 'DISEÑO WEB EN', 'FORT MYERS', 'Páginas web bilingües en 24–48h para negocios locales.'],
               en: ['Web design · Fort Myers', 'WEB DESIGN IN', 'FORT MYERS', 'Bilingual websites in 24–48h for local businesses.'] },
  city_ocala: { shot: 'caibo-construction',
               es: ['Diseño web · Ocala', 'DISEÑO WEB EN', 'OCALA', 'Páginas web bilingües en 24–48h para negocios locales.'],
               en: ['Web design · Ocala', 'WEB DESIGN IN', 'OCALA', 'Bilingual websites in 24–48h for local businesses.'] },
  city_orlando: { shot: 'pina-water-system',
               es: ['Diseño web · Orlando', 'DISEÑO WEB EN', 'ORLANDO', 'Páginas web bilingües en 24–48h para negocios locales.'],
               en: ['Web design · Orlando', 'WEB DESIGN IN', 'ORLANDO', 'Bilingual websites in 24–48h for local businesses.'] },
  city_tampa: { shot: 'smelling-clean',
               es: ['Diseño web · Tampa', 'DISEÑO WEB EN', 'TAMPA', 'Páginas web bilingües en 24–48h para negocios locales.'],
               en: ['Web design · Tampa', 'WEB DESIGN IN', 'TAMPA', 'Bilingual websites in 24–48h for local businesses.'] },
  city_usa: { shot: 'cleaning-group',
               es: ['Diseño web · Todo USA', 'DISEÑO WEB PARA', 'TODO ESTADOS UNIDOS', 'Páginas web 100% en línea para negocios en cualquier estado.'],
               en: ['Web design · Nationwide', 'WEB DESIGN', 'NATIONWIDE', '100% online websites for businesses in any state.'] },
  guide_google_30d: { shot: 'pina-water-system',
               es: ['Guía', 'CLIENTES POR GOOGLE', 'EN 30 DÍAS', 'Plan semana a semana: perfil, web, reseñas y contenido.'],
               en: ['Guide', 'CUSTOMERS FROM GOOGLE', 'IN 30 DAYS', 'Week-by-week plan: profile, website, reviews and content.'] },
  guide_web_vs_social: { shot: 'the-sweet-zone',
               es: ['Guía', '¿PÁGINA WEB O', 'SOLO REDES?', 'Lo que de verdad necesita tu negocio para crecer.'],
               en: ['Guide', 'WEBSITE OR', 'JUST SOCIAL MEDIA?', 'What your business really needs to grow.'] },
  guide_domain: { shot: 'moya-company',
               es: ['Guía', 'CÓMO ELEGIR', 'TU DOMINIO', 'Corto, fácil de decir y con la extensión correcta.'],
               en: ['Guide', 'HOW TO CHOOSE', 'YOUR DOMAIN', 'Short, easy to say and with the right extension.'] },
  guide_web_mistakes: { shot: 'appliance-solutions-901',
               es: ['Guía', '10 ERRORES QUE', 'FRENAN TU WEB', 'Por qué tu página recibe visitas pero nadie te llama.'],
               en: ['Guide', '10 MISTAKES THAT', 'HOLD BACK YOUR SITE', 'Why your website gets visits but nobody calls.'] },
  guide_google_reviews: { shot: 'smelling-clean',
               es: ['Guía', 'MÁS RESEÑAS', 'EN GOOGLE', 'Cómo pedirlas, cuándo y qué responder. Con mensajes listos.'],
               en: ['Guide', 'MORE GOOGLE', 'REVIEWS', 'How to ask, when to ask and how to reply. Ready-to-use messages.'] },
  guide_restaurant_site: { shot: 'the-sweet-zone',
               es: ['Guía · Restaurantes', 'UNA WEB QUE', 'LLENA MESAS', 'Menú, pedidos, ubicación, fotos y reseñas.'],
               en: ['Guide · Restaurants', 'A WEBSITE THAT', 'FILLS TABLES', 'Menu, ordering, location, photos and reviews.'] },
  guide_contractor_site: { shot: 'caibo-construction',
               es: ['Guía · Contratistas', 'MÁS ESTIMADOS', 'CON TU WEB', 'Galería, licencias, zonas y formulario de estimado.'],
               en: ['Guide · Contractors', 'WIN MORE ESTIMATES', 'WITH YOUR SITE', 'Gallery, licenses, service areas and an estimate form.'] },
  guide_local_seo: { shot: 'pina-water-system',
               es: ['Guía', 'SEO LOCAL', 'EXPLICADO FÁCIL', 'Cómo decide Google a quién mostrar en tu ciudad.'],
               en: ['Guide', 'LOCAL SEO', 'EXPLAINED SIMPLY', 'How Google decides who to show in your city.'] },
  guide_new_business_online: { shot: 'cleaning-group',
               es: ['Guía · Negocios nuevos', 'TU PRIMER MES', 'EN INTERNET', 'Marca, dominio, web, Google y primeras reseñas.'],
               en: ['Guide · New businesses', 'YOUR FIRST MONTH', 'ONLINE', 'Brand, domain, website, Google and first reviews.'] },
  city_capecoral: { shot: 'caibo-construction',
               es: ['Diseño web · Cape Coral', 'PÁGINAS WEB EN', 'CAPE CORAL', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Cape Coral', 'WEB DESIGN IN', 'CAPE CORAL', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_houston: { shot: 'tecmeca',
               es: ['Diseño web · Houston', 'PÁGINAS WEB EN', 'HOUSTON', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Houston', 'WEB DESIGN IN', 'HOUSTON', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_naples: { shot: 'pina-water-system',
               es: ['Diseño web · Naples', 'PÁGINAS WEB EN', 'NAPLES', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Naples', 'WEB DESIGN IN', 'NAPLES', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_fortlauderdale: { shot: 'smelling-clean',
               es: ['Diseño web · Fort Lauderdale', 'PÁGINAS WEB EN', 'FORT LAUDERDALE', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Fort Lauderdale', 'WEB DESIGN IN', 'FORT LAUDERDALE', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_westpalm: { shot: 'pina-water-system',
               es: ['Diseño web · West Palm Beach', 'PÁGINAS WEB EN', 'WEST PALM BEACH', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · West Palm Beach', 'WEB DESIGN IN', 'WEST PALM BEACH', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_hialeah: { shot: 'mq-store',
               es: ['Diseño web · Hialeah', 'PÁGINAS WEB EN', 'HIALEAH', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Hialeah', 'WEB DESIGN IN', 'HIALEAH', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_kissimmee: { shot: 'orange-ultrasound',
               es: ['Diseño web · Kissimmee', 'PÁGINAS WEB EN', 'KISSIMMEE', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Kissimmee', 'WEB DESIGN IN', 'KISSIMMEE', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_lakeland: { shot: 'caibo-construction',
               es: ['Diseño web · Lakeland', 'PÁGINAS WEB EN', 'LAKELAND', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Lakeland', 'WEB DESIGN IN', 'LAKELAND', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_stpete: { shot: 'smelling-clean',
               es: ['Diseño web · St. Petersburg', 'PÁGINAS WEB EN', 'ST. PETERSBURG', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · St. Petersburg', 'WEB DESIGN IN', 'ST. PETERSBURG', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_sarasota: { shot: 'pina-water-system',
               es: ['Diseño web · Sarasota', 'PÁGINAS WEB EN', 'SARASOTA', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Sarasota', 'WEB DESIGN IN', 'SARASOTA', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_portstlucie: { shot: 'caibo-construction',
               es: ['Diseño web · Port St. Lucie', 'PÁGINAS WEB EN', 'PORT ST. LUCIE', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Port St. Lucie', 'WEB DESIGN IN', 'PORT ST. LUCIE', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  city_portcharlotte: { shot: 'caibo-construction',
               es: ['Diseño web · Port Charlotte', 'PÁGINAS WEB EN', 'PORT CHARLOTTE', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Port Charlotte', 'WEB DESIGN IN', 'PORT CHARLOTTE', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  about: { shot: 'tecmeca',
               es: ['Sobre nosotros', 'DETRÁS DE', 'DGP GLOBAL GROUP', 'Andrés Espina: de la ingeniería y el marketing al diseño web.'],
               en: ['About us', 'THE PERSON BEHIND', 'DGP GLOBAL GROUP', 'Andrés Espina: from engineering and marketing to web design.'] },
  city_dallas: { shot: 'tecmeca',
               es: ['Diseño web · Dallas', 'PÁGINAS WEB EN', 'DALLAS', 'Bilingües, rápidas y listas en 24 horas, con pago único.'],
               en: ['Web design · Dallas', 'WEB DESIGN IN', 'DALLAS', 'Bilingual, fast and ready in 24 hours, one-time payment.'] },
  combo_auto_dallas: { shot: 'casanova-car-care',
               es: ['Diseño web · Dallas', 'PÁGINAS WEB PARA', 'TALLERES MECÁNICOS', 'En Dallas: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Dallas', 'WEBSITES FOR', 'AUTO REPAIR SHOPS', 'In Dallas: bilingual and ready in 24 hours, one-time payment.'] },
  combo_auto_houston: { shot: 'casanova-car-care',
               es: ['Diseño web · Houston', 'PÁGINAS WEB PARA', 'TALLERES MECÁNICOS', 'En Houston: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Houston', 'WEBSITES FOR', 'AUTO REPAIR SHOPS', 'In Houston: bilingual and ready in 24 hours, one-time payment.'] },
  combo_clean_orlando: { shot: 'smelling-clean',
               es: ['Diseño web · Orlando', 'PÁGINAS WEB PARA', 'COMPAÑÍAS DE LIMPIEZA', 'En Orlando: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Orlando', 'WEBSITES FOR', 'CLEANING COMPANIES', 'In Orlando: bilingual and ready in 24 hours, one-time payment.'] },
  combo_clean_tampa: { shot: 'smelling-clean',
               es: ['Diseño web · Tampa', 'PÁGINAS WEB PARA', 'COMPAÑÍAS DE LIMPIEZA', 'En Tampa: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Tampa', 'WEBSITES FOR', 'CLEANING COMPANIES', 'In Tampa: bilingual and ready in 24 hours, one-time payment.'] },
  combo_cons_fortmyers: { shot: 'caibo-construction',
               es: ['Diseño web · Fort Myers', 'PÁGINAS WEB PARA', 'CONSTRUCTORAS', 'En Fort Myers: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Fort Myers', 'WEBSITES FOR', 'CONTRACTORS', 'In Fort Myers: bilingual and ready in 24 hours, one-time payment.'] },
  combo_cons_houston: { shot: 'caibo-construction',
               es: ['Diseño web · Houston', 'PÁGINAS WEB PARA', 'CONSTRUCTORAS', 'En Houston: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Houston', 'WEBSITES FOR', 'CONTRACTORS', 'In Houston: bilingual and ready in 24 hours, one-time payment.'] },
  combo_cons_miami: { shot: 'caibo-construction',
               es: ['Diseño web · Miami', 'PÁGINAS WEB PARA', 'CONSTRUCTORAS', 'En Miami: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Miami', 'WEBSITES FOR', 'CONTRACTORS', 'In Miami: bilingual and ready in 24 hours, one-time payment.'] },
  combo_rest_houston: { shot: 'the-sweet-zone',
               es: ['Diseño web · Houston', 'PÁGINAS WEB PARA', 'RESTAURANTES', 'En Houston: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Houston', 'WEBSITES FOR', 'RESTAURANTS', 'In Houston: bilingual and ready in 24 hours, one-time payment.'] },
  combo_rest_miami: { shot: 'the-sweet-zone',
               es: ['Diseño web · Miami', 'PÁGINAS WEB PARA', 'RESTAURANTES', 'En Miami: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Miami', 'WEBSITES FOR', 'RESTAURANTS', 'In Miami: bilingual and ready in 24 hours, one-time payment.'] },
  combo_rest_orlando: { shot: 'the-sweet-zone',
               es: ['Diseño web · Orlando', 'PÁGINAS WEB PARA', 'RESTAURANTES', 'En Orlando: bilingües y listas en 24 horas, con pago único.'],
               en: ['Web design · Orlando', 'WEBSITES FOR', 'RESTAURANTS', 'In Orlando: bilingual and ready in 24 hours, one-time payment.'] },
};

const fonts = {
  bebas: await dataUri(fontFile('@fontsource/bebas-neue', 'bebas-neue-latin-400-normal.woff2'), 'font/woff2'),
  dm300: await dataUri(fontFile('@fontsource/dm-sans', 'dm-sans-latin-300-normal.woff2'), 'font/woff2'),
  dm500: await dataUri(fontFile('@fontsource/dm-sans', 'dm-sans-latin-500-normal.woff2'), 'font/woff2'),
};
const logo = await dataUri('assets/img/logo-mark.png', 'image/png');

const html = async (ref, lang) => {
  const [eyebrow, line1, line2, sub] = PAGES[ref][lang];
  const desktop = await dataUri(`assets/portfolio/${PAGES[ref].shot}/desktop.webp`, 'image/webp');
  const mobile = await dataUri(`assets/portfolio/${PAGES[ref].shot}/mobile.webp`, 'image/webp');
  const titleSize = Math.max(line1.length, line2.length) > 17 ? 68 : 84;
  return `<!doctype html><html><head><style>
@font-face{font-family:Bebas;src:url(${fonts.bebas})}
@font-face{font-family:DM;font-weight:300;src:url(${fonts.dm300})}
@font-face{font-family:DM;font-weight:500;src:url(${fonts.dm500})}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;font-family:DM;background:linear-gradient(135deg,#050b24 0%,#0d1f5c 55%,#1438cc 100%);position:relative;color:#fff}
body:before{content:'';position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.09) 1px,transparent 1px);background-size:26px 26px}
.glow{position:absolute;right:-120px;top:40px;width:760px;height:560px;background:radial-gradient(ellipse,rgba(77,120,255,.45),transparent 65%);filter:blur(10px)}
.brand{position:absolute;left:64px;top:52px;display:flex;align-items:center;gap:14px}
.tile{width:54px;height:54px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center}
.tile img{height:38px}
.name{font-family:Bebas;font-size:30px;letter-spacing:5px}.name span{color:#8fb0ff}
.text{position:absolute;left:64px;top:160px;width:560px}
.eyebrow{display:inline-block;font-family:DM;font-weight:500;font-size:15px;letter-spacing:3px;text-transform:uppercase;color:#c7d6ff;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);border-radius:100px;padding:7px 16px;margin-bottom:22px}
h1{font-family:Bebas;font-weight:400;font-size:${titleSize}px;line-height:.92;letter-spacing:1px}
h1 span{display:block;color:#8fb0ff}
p{font-weight:300;font-size:24px;line-height:1.4;color:rgba(255,255,255,.82);margin-top:22px;max-width:520px}
.foot{position:absolute;left:64px;bottom:44px;display:flex;align-items:center;gap:14px;font-family:DM;font-weight:500;font-size:18px;letter-spacing:1px}
.pill{background:#fff;color:#0d1f5c;border-radius:100px;padding:8px 18px}
.langs{color:rgba(255,255,255,.7);font-size:15px;letter-spacing:2px;text-transform:uppercase}
.laptop{position:absolute;right:92px;top:118px;width:500px}
.screen{background:#0e0f12;border-radius:14px 14px 3px 3px;padding:12px 12px 14px;box-shadow:0 0 0 1px #2a2c31 inset,0 30px 60px -15px rgba(0,0,0,.6)}
.vp{overflow:hidden;background:#f3f4f7}
.laptop .vp{aspect-ratio:16/10;border-radius:2px}
.vp img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.base{height:14px;margin:0 -34px;background:linear-gradient(180deg,#e2e4e9,#9da1aa);border-radius:0 0 14px 14px}
.phone{position:absolute;right:52px;top:250px;width:128px;background:#0e0f12;border-radius:22px;padding:9px 6px;box-shadow:0 0 0 2px #c9ccd3,0 30px 50px -10px rgba(0,0,0,.6)}
.phone .vp{aspect-ratio:9/19.5;border-radius:15px}
</style></head><body>
<div class="glow"></div>
<div class="brand"><div class="tile"><img src="${logo}"></div><div class="name">DGP <span>GLOBAL</span> GROUP</div></div>
<div class="text"><div class="eyebrow">${eyebrow}</div><h1>${line1}<span>${line2}</span></h1><p>${sub}</p></div>
<div class="foot"><span class="pill">dgpglobalgroup.com</span><span class="langs">Español · English</span></div>
<div class="laptop"><div class="screen"><div class="vp"><img src="${desktop}"></div></div><div class="base"></div></div>
<div class="phone"><div class="vp"><img src="${mobile}"></div></div>
</body></html>`;
};

await fs.mkdir('assets/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const only = process.argv.slice(2);
for (const ref of Object.keys(PAGES).filter(r => !only.length || only.includes(r))) {
  for (const lang of ['es', 'en']) {
    await page.setContent(await html(ref, lang), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `assets/og/${ref}-${lang}.jpg`, type: 'jpeg', quality: 86 });
    console.log(`assets/og/${ref}-${lang}.jpg`);
  }
}
await browser.close();
