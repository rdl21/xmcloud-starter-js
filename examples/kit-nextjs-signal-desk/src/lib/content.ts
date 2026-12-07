export const locales = ['en', 'es'] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return value === 'en' || value === 'es';
}

export const sitecoreLanguages: Record<Locale, string> = { en: 'en', es: 'es-ES' };

export const copy = {
  en: {
    about: 'About', support: 'Support',
    contact: 'Contact', locations: 'Locations', help: 'Help', helpAndAbout: 'Help & about',
    contactIntro: 'Get in touch about partnerships, product questions, or plans for a new workspace.',
    locationsIntro: 'Explore the demo locations for our workspace and meeting room services.',
    aboutIntro: 'Workspace gear and practical guides for individual desks and shared meeting rooms.',
    supportIntro: 'Get help choosing, connecting, and using your workspace gear.',
    loading: 'Loading…',
    shop: 'Shop', guides: 'Guides', resources: 'Resources', business: 'For business', cart: 'Cart', signIn: 'Sign in',
    signOut: 'Sign out', account: 'My account', profile: 'Profile', search: 'Search', searchPlaceholder: 'Search products and guides',
    personalAccount: 'Personal account', businessAccount: 'Business account',
    title: 'Better gear. Better work.', intro: 'Considered audio and workspace essentials for wherever work happens.',
    visitor: 'Workspace essentials', shortlist: 'Featured gear', feature: 'Explore the collection',
    noGuides: 'No guides are available yet.',
    productDetails: 'Product details',
    add: 'Add to cart', empty: 'Your cart is empty.', quantity: 'Quantity', remove: 'Remove',
    demoStock: 'Demo stock', outOfStock: 'Out of stock',
    updateQuantity: 'Update', orderSummary: 'Order summary', continueShopping: 'Continue shopping',
    unitPrice: 'each', itemUnavailable: 'Currently unavailable',
    stockChanged: 'There isn’t enough demo stock for that quantity. Review your cart before checking out.',
    checkout: 'Checkout', complete: 'Complete demo checkout', confirmation: 'Demo checkout complete.',
    checkoutNote: 'Review your items and use the demo checkout to see the confirmation screen.',
    noResults: 'No matches. Try “headphones” or “meeting”.', products: 'Products', all: 'All',
    searchStart: 'Enter a product name, SKU, or topic to get started.',
    businessTitle: 'Better meetings start here.', businessIntro: 'Outfit a six-person room with a wide-angle camera, tabletop microphone, and shared display.',
    startQuote: 'Start a quote', quote: 'Request a quote', submitQuote: 'Submit Quote Request',
    company: 'Company', workEmail: 'Work email', rooms: 'Rooms (optional)', projectNotes: 'Project notes (optional)',
    quoteDoneTitle: 'Quote request submitted',
    quoteDone: 'The next step would be a confirmation email. Our team would then follow up with pricing and availability.',
    quoteCartIntro: 'Add the products you’d like us to quote.',
    quoteReviewIntro: 'Review the products and quantities you’d like quoted.',
    quoteItems: 'Items in your quote', quoteDetails: 'Project details',
    quoteInvalid: 'Check your company, work email, and any project details, then try again.',
    quoteCartChanged: 'Your cart has changed. Open the cart to review the current items and request a quote.',
    quoteStockNotice: 'Some quantities exceed current demo stock. You can still request a quote.',
    editCart: 'Edit cart', estimatedSubtotal: 'Estimated subtotal',
    businessAccess: 'Sign in with your business buyer account to request a quote.',
    total: 'Total',
    authUnavailable: 'Storefront sign-in is awaiting Auth0 setup.',
  },
  es: {
    about: 'Nosotros', support: 'Soporte',
    contact: 'Contacto', locations: 'Ubicaciones', help: 'Ayuda', helpAndAbout: 'Ayuda y empresa',
    contactIntro: 'Escríbenos sobre colaboraciones, dudas de producto o planes para un nuevo espacio de trabajo.',
    locationsIntro: 'Explora las ubicaciones de demostración de nuestros servicios para oficinas y salas de reuniones.',
    aboutIntro: 'Equipamiento y guías prácticas para puestos individuales y salas de reuniones compartidas.',
    supportIntro: 'Encuentra ayuda para elegir, conectar y usar tu equipo de oficina.',
    loading: 'Cargando…',
    shop: 'Tienda', guides: 'Guías', resources: 'Recursos', business: 'Para empresas', cart: 'Carrito', signIn: 'Iniciar sesión',
    signOut: 'Cerrar sesión', account: 'Mi cuenta', profile: 'Perfil', search: 'Buscar', searchPlaceholder: 'Busca productos y guías',
    personalAccount: 'Cuenta personal', businessAccount: 'Cuenta de empresa',
    title: 'Mejor equipo. Mejor trabajo.', intro: 'Audio y accesorios de oficina para trabajar desde cualquier lugar.',
    visitor: 'Accesorios de oficina', shortlist: 'Equipo destacado', feature: 'Explorar la colección',
    noGuides: 'Todavía no hay guías disponibles.',
    productDetails: 'Detalles del producto',
    add: 'Añadir al carrito', empty: 'Tu carrito está vacío.', quantity: 'Cantidad', remove: 'Eliminar',
    demoStock: 'Stock de demostración', outOfStock: 'Agotado',
    updateQuantity: 'Actualizar', orderSummary: 'Resumen del pedido', continueShopping: 'Seguir comprando',
    unitPrice: 'por unidad', itemUnavailable: 'No disponible en este momento',
    stockChanged: 'No hay suficiente stock de demostración para esa cantidad. Revisa el carrito antes de finalizar la compra.',
    checkout: 'Finalizar compra', complete: 'Completar compra de demostración', confirmation: 'Compra de demostración completada.',
    checkoutNote: 'Revisa los artículos y completa la compra de demostración para ver la confirmación.',
    noResults: 'Sin resultados. Prueba «auriculares» o «reuniones».', products: 'Productos', all: 'Todo',
    searchStart: 'Introduce un nombre de producto, una referencia o un tema.',
    businessTitle: 'Las mejores reuniones empiezan aquí.', businessIntro: 'Equipa una sala de seis personas con una cámara gran angular, un micrófono de mesa y una pantalla compartida.',
    startQuote: 'Iniciar una cotización', quote: 'Solicitar una cotización', submitQuote: 'Enviar solicitud de cotización',
    company: 'Empresa', workEmail: 'Correo electrónico profesional', rooms: 'Salas (opcional)', projectNotes: 'Notas del proyecto (opcional)',
    quoteDoneTitle: 'Solicitud de cotización enviada',
    quoteDone: 'El siguiente paso sería un correo de confirmación. Después, nuestro equipo te informaría sobre los precios y la disponibilidad.',
    quoteCartIntro: 'Añade los productos para los que quieres solicitar una cotización.',
    quoteReviewIntro: 'Revisa los productos y las cantidades que quieres incluir en la cotización.',
    quoteItems: 'Artículos de la cotización', quoteDetails: 'Detalles del proyecto',
    quoteInvalid: 'Revisa la empresa, el correo profesional y los detalles del proyecto e inténtalo de nuevo.',
    quoteCartChanged: 'El carrito ha cambiado. Ábrelo para revisar los artículos y solicitar una cotización.',
    quoteStockNotice: 'Algunas cantidades superan el stock de demostración. Aun así, puedes solicitar una cotización.',
    editCart: 'Editar carrito', estimatedSubtotal: 'Subtotal estimado',
    businessAccess: 'Inicia sesión con tu cuenta de empresa para solicitar una cotización.',
    total: 'Total',
    authUnavailable: 'El inicio de sesión está pendiente de la configuración de Auth0.',
  },
};

export type AssetName = 'workspace' | 'relay' | 'anchor';
export const storefrontPaths = ['', 'shop', 'resources', 'business', 'about', 'support', 'contact', 'locations'];
export const productDetailsPage = 'product-details';
export const accountPage = 'account';
export const commercePages: readonly string[] = ['shop', 'search', 'cart', 'quote', productDetailsPage, accountPage];

export function isGuidePath(path: string) {
  return /^resources\/[^/]+(?:\/[^/]+)?$/i.test(path);
}

export function formatPrice(locale: Locale, amount: number) {
  return Intl.NumberFormat(locale, { currency: 'USD', style: 'currency', minimumFractionDigits: 0 }).format(amount);
}
