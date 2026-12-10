/**
 * CONFIGURACIÓN DEL CATÁLOGO DE @pablomiguelarte
 * ------------------------------------------------
 * Edita este archivo para actualizar tus datos de contacto y tus obras.
 * Puedes generar cada bloque automáticamente usando `pricing-calculator.html`.
 */

window.CATALOG_CONFIG = {
  artistName: "Pablo Miguel",
  handle: "@pablomiguelarte",
  instagramUrl: "https://www.instagram.com/pablomiguelarte/",
  email: "pablomiguelarte@yahoo.com",
  whatsappNumber: "", // <-- Opcional: ej. "34600123456" (sin + ni espacios)
  eurRate: 0.92, // Solo referencia aproximada si el visitante cambia a EUR
  heroArtworkId: "surrender-watercolor-version-2025", // Obra destacada en la portada (usa cualquier id de abajo)
  heroTitle: "A study of<br>the human spirit.",
  heroSubtitle: "Painting as a journey between the visible and the eternal.",
  shippingNote: "Insured worldwide shipping (US & EU) with signed Certificate of Authenticity."
};

/**
 * OBRAS DEL CATÁLOGO (ejemplos basados en tu estilo y medidas reales).
 * Sustituye `image` por la ruta de tu foto real (ej. "images/golden-angel.jpg")
 * y ajusta `priceUsd` según el resultado de tu calculadora Magnus Resch.
 */
window.ARTWORKS = [
{
  "id": "surrender-2025",
  "title": "Surrender",
  "category": "oil",
  "medium": "Oil on stretched canvas",
  "year": 2025,
  "widthCm": 43,
  "heightCm": 51,
  "priceUsd": 225,
  "status": "available",
  "shipping": "Ships ready to hang in reinforced double-walled crate. Insured DHL/FedEx.",
  "story": "A moment of spiritual surrender, where strength gives way to acceptance and the soul finds peace in letting go. A reflection on faith, vulnerability, and the beauty of yielding to something greater than oneself.",
  "image": "images/surrender.jpg"
},
  {
  "id": "within-2026",
  "title": "Within",
  "category": "oil",
  "medium": "Oil on stretched canvas",
  "year": 2026,
  "widthCm": 50,
  "heightCm": 60,
  "priceUsd": 250,
  "status": "available",
  "shipping": "Ships ready to hang in reinforced double-walled crate. Insured DHL/FedEx.",
  "story": "A quiet journey into the depths of the self. Wrapped in its own wings, the angel embodies introspection, solitude, and the search for inner peace. A moment of stillness where the soul turns inward.",
  "image": "images/within.jpg"
},
  {
  "id": "revelation-2026",
  "title": "Revelation",
  "category": "oil",
  "medium": "Oil on stretched canvas",
  "year": 2026,
  "widthCm": 50,
  "heightCm": 60,
  "priceUsd": 250,
  "status": "available",
  "shipping": "Ships ready to hang in reinforced double-walled crate. Insured DHL/FedEx.",
  "story": "A divine presence emerges through radiant light, symbolizing spiritual awakening and the manifestation of the sacred. A moment of transcendence where light, faith, and divinity converge.",
  "image": "images/revelation.jpg"
},
 {
  "id": "enlightenment-2026",
  "title": "Enlightenment",
  "category": "oil",
  "medium": "Oil on stretched canvas",
  "year": 2026,
  "widthCm": 50,
  "heightCm": 60,
  "priceUsd": 250,
  "status": "available",
  "shipping": "Ships ready to hang in reinforced double-walled crate. Insured DHL/FedEx.",
  "story": "A symbol of wisdom and spiritual awakening, where light becomes a source of knowledge and understanding. The angel holds a radiant flame, representing the pursuit of truth and the illumination of the soul.",
  "image": "images/enlightenment.jpg"
},
{
  "id": "stillness-2025",
  "title": "Stillness",
  "category": "watercolor",
  "medium": "Watercolor on 100% cotton paper (unframed)",
  "year": 2025,
  "widthCm": 12.5,
  "heightCm": 18,
  "priceUsd": 50,
  "status": "sold",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "A moment of quiet contemplation, where the soul finds refuge in silence. Surrounded by soft light and gentle colors, the angel embodies serenity, inner peace, and the beauty of simply being.",
  "image": "images/stillness.jpg"
},
{
  "id": "longing-2025",
  "title": "Longing",
  "category": "watercolor",
  "medium": "Watercolor on 100% cotton paper (unframed)",
  "year": 2025,
  "widthCm": 12.5,
  "heightCm": 18,
  "priceUsd": 50,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "A quiet expression of yearning and the desire to reach beyond the horizon. The angel stands between dreams and reality, embodying the hope, longing, and beauty of pursuing something just beyond reach.",
  "image": "images/longing.jpg"
},
{
  "id": "high-expectancy-2026",
  "title": "High Expectancy",
  "category": "watercolor",
  "medium": "Watercolor on 300gr/m2 paper (unframed)",
  "year": 2026,
  "widthCm": 21,
  "heightCm": 29.7,
  "priceUsd": 100,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "A quiet moment of anticipation and openness to what lies ahead. Fluid brushstrokes and the natural texture of the paper lend lightness and movement, balancing the sculptural presence of the figure with the luminous promise of the sky",
  "image": "images/high-expectancy.jpg"
},
{
  "id": "within-watercolor-version-2026",
  "title": "Within (Watercolor version)",
  "category": "watercolor",
  "medium": "Watercolor on 300gr/m2 paper (unframed)",
  "year": 2026,
  "widthCm": 21,
  "heightCm": 29.7,
  "priceUsd": 100,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "In this watercolor version—created alongside its oil-on-canvas counterpart—a winged figure curls inward in a quiet gesture of stillness and self-reflection. The dramatic contrast between the dark background and the luminous violet tones of the wings deepens the sense of inner sanctuary. Fluid washes and the natural grain of the paper bring an intimate, organic immediacy to the composition, translating the emotional weight of the oil painting through the transparency of watercolor.",
  "image": "images/within-watercolor-version.jpg"
},
{
  "id": "surrender-watercolor-version-2025",
  "title": "Surrender (Watercolor version)",
  "category": "watercolor",
  "medium": "Watercolor on 100% cotton paper (unframed)",
  "year": 2025,
  "widthCm": 18,
  "heightCm": 26,
  "priceUsd": 75,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "In this watercolor version—created as a counterpart to its oil-on-canvas namesake—a winged figure leans forward with hands resting down in a serene gesture of release and acceptance. Monochromatic washes in warm terracotta and coral hues bathe the scene in an intimate, reverent light, leaving the bare paper to define the highlights along the figure and wings. The fluidity of the pigment and the natural grain of the paper bring an immediate warmth, translating the sculptural solemnity of the oil painting into the delicacy of watercolor.",
  "image": "images/surrender-watercolor-version.jpg"
},
{
  "id": "hope-2026",
  "title": "Hope",
  "category": "watercolor",
  "medium": "Watercolor on 100% cotton paper (unframed)",
  "year": 2026,
  "widthCm": 18,
  "heightCm": 26,
  "priceUsd": 75,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "Emerging from a deep, enveloping dark background, a winged figure radiates a serene glow that transitions from warm gold along the upper wings into soft violets and blues below. Her poised frontal stance, calm gaze, and gentle hand gestures convey a steady, comforting presence within the shadow. Translucent washes and the natural grain of the paper enhance this subtle luminosity, turning the interplay of darkness and color into a quiet visual metaphor for clarity and trust.",
  "image": "images/hope.jpg"
},
{
  "id": "serenity-2026",
  "title": "Serenity",
  "category": "watercolor",
  "medium": "Watercolor on 100% cotton paper (unframed)",
  "year": 2026,
  "widthCm": 18,
  "heightCm": 26,
  "priceUsd": 75,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "The luminous rim of light grazing her profile and hair contrasts gently with the earthy, muted background, evoking an intimate atmosphere of rest and stillness. Delicate washes and the natural grain of the paper reinforce this quiet sense of peace, suspending time in a moment of tranquil repose.",
  "image": "images/serenity.jpg"
},
{
  "id": "solitude-2025",
  "title": "Solitude",
  "category": "watercolor",
  "medium": "Watercolor on 100% cotton paper (unframed)",
  "year": 2025,
  "widthCm": 12.5,
  "heightCm": 18,
  "priceUsd": 50,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "Cool blue tones across the figure and illuminated ground contrast with dark expanses and warm ochre and terracotta accents, shaping an atmosphere of inward stillness and calm vigil. Layered washes and the natural grain of the paper heighten this contemplative mood, turning the silence of night into a companion for unhurried solitude.",
  "image": "images/solitude.jpg"
},

{
  "id": "devotion-2026",
  "title": "Devotion",
  "category": "watercolor",
  "medium": "Watercolor on 300gr/m2 paper (unframed)",
  "year": 2026,
  "widthCm": 21,
  "heightCm": 14.8,
  "priceUsd": 75,
  "status": "sold",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "Soft violet shadows across her features and warm ochre accents at the edges create an atmosphere of intimate stillness and spiritual quietude. Translucent washes and the natural grain of the paper lend delicacy to the gesture, turning the composition into a serene expression of faith and inward dedication.",
  "image": "images/devotion.jpg"
},
{
  "id": "unbound-2026",
  "title": "Unbound",
  "category": "watercolor",
  "medium": "Watercolor on 100% cotton paper (unframed)",
  "year": 2026,
  "widthCm": 21,
  "heightCm": 14.8,
  "priceUsd": 75,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "Delicate linework defining the drapery and wings merges with translucent washes, creating a light, silent atmosphere. The natural grain of the paper and deeper pigment pools along the lower edge heighten this sense of calm detachment, capturing the moment of letting go and moving forward unburdened.",
  "image": "images/unbound.jpg"
},
{
  "id": "golden-will-2026",
  "title": "Golden Will",
  "category": "watercolor",
  "medium": "Watercolor on 300gr/m2 paper (unframed)",
  "year": 2026,
  "widthCm": 21,
  "heightCm": 14.8,
  "priceUsd": 75,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "Standing against a dark nocturnal background, a winged figure glows in warm golden, ochre, and reddish tones. Her upright posture and direct gaze convey quiet determination, drive, and clarity of purpose amidst the shadow.",
  "image": "images/golden-will.jpg"
},
{
  "id": "glorification-2026",
  "title": "Glorification",
  "category": "watercolor",
  "medium": "Watercolor on 300gr/m2 paper (unframed)",
  "year": 2026,
  "widthCm": 21,
  "heightCm": 29.7,
  "priceUsd": 100,
  "status": "available",
  "shipping": "Ships flat in moisture-sealed sleeve between rigid boards. Ready for custom framing.",
  "story": "An watercolor painting depicting a luminous golden angel standing in front of an open window, bathed in warm sunlight and framed by deep architectural shadows. Exploring chiaroscuro, dramatic light, and spiritual transcendence on textured paper, this expressive fine art piece brings warmth and depth to art collections and interior spaces.",
  "image": "images/glorification.jpg"
},
];
