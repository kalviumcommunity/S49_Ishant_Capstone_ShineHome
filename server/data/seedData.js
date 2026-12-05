const products = [
  {
    _id: '66a100000000000000000101',
    name: 'Nordic Cloud 3-Seater Sofa',
    department: 'Furniture',
    category: 'Sofas',
    style: 'Scandinavian',
    price: 899,
    currency: 'USD',
    inStock: true,
    imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc',
    description:
      'Plush linen-upholstered 3-seater sofa with solid oak tapered legs designed for bright living rooms.',
    specifications: {
      dimensions: '215 cm x 92 cm x 84 cm',
      material: 'Solid Oak Frame, Breathable Belgian Linen',
      seatingCapacity: 3,
      weightKg: 54,
      warranty: '3 Years Frame Warranty'
    }
  },
  {
    _id: '66a100000000000000000102',
    name: 'Kyoto Low Walnut Coffee Table',
    department: 'Furniture',
    category: 'Tables',
    style: 'Minimalist',
    price: 349,
    currency: 'USD',
    inStock: true,
    imageUrl: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc',
    description:
      'Clean-lined low coffee table crafted from sustainably sourced walnut veneer with concealed storage.',
    specifications: {
      dimensions: '120 cm x 65 cm x 38 cm',
      material: 'Engineered Walnut Veneer, Matte Steel Base',
      weightKg: 24,
      warranty: '2 Years Manufacturing Warranty'
    }
  },
  {
    _id: '66a100000000000000000103',
    name: 'Aurelia Brass Arc Floor Lamp',
    department: 'Appliances',
    category: 'Lighting',
    style: 'Modern',
    price: 179,
    currency: 'USD',
    inStock: true,
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c',
    description:
      'Warm-glow arched floor lamp with brushed brass finish and heavy marble counterweight base.',
    specifications: {
      dimensions: '40 cm x 40 cm x 175 cm',
      material: 'Brushed Brass, Carrara Marble Base',
      wattage: '12W Warm LED Included (E27)',
      colorTemperature: '2700K Warm White',
      warranty: '1 Year Electrical Warranty'
    }
  },
  {
    _id: '66a100000000000000000104',
    name: 'Sienna Cane Accent Armchair',
    department: 'Furniture',
    category: 'Seating',
    style: 'Bohemian',
    price: 399,
    currency: 'USD',
    inStock: true,
    imageUrl: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91',
    description:
      'Handwoven rattan backrest paired with teakwood arms and a high-density cotton bouclé cushion.',
    specifications: {
      dimensions: '72 cm x 78 cm x 80 cm',
      material: 'Seasoned Teakwood, Natural Rattan Cane, Cotton Boucle',
      weightKg: 14,
      warranty: '2 Years Structural Warranty'
    }
  },
  {
    _id: '66a100000000000000000105',
    name: 'Lumina Smart Pendant Chandelier',
    department: 'Appliances',
    category: 'Lighting',
    style: 'Minimalist',
    price: 249,
    currency: 'USD',
    inStock: true,
    imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15',
    description:
      'App-controlled dimmable linear pendant light ideal above dining tables and kitchen islands.',
    specifications: {
      dimensions: '110 cm x 12 cm x 120 cm (Adjustable Drop)',
      material: 'Anodized Aluminum, Frosted Acrylic Diffuser',
      wattage: '36W Integrated LED',
      connectivity: 'Wi-Fi 2.4GHz, Alexa & Google Home',
      warranty: '2 Years Replacement Warranty'
    }
  },
  {
    _id: '66a100000000000000000106',
    name: 'Loft Industrial Bookshelf Unit',
    department: 'Furniture',
    category: 'Storage',
    style: 'Industrial',
    price: 429,
    currency: 'USD',
    inStock: true,
    imageUrl: 'https://images.unsplash.com/photo-1594620302200-9a762244a156',
    description:
      'Five-tier open shelving unit combining powder-coated matte black steel and distressed acacia planks.',
    specifications: {
      dimensions: '100 cm x 35 cm x 185 cm',
      material: 'Powder-Coated Steel, Solid Acacia Wood',
      loadCapacityPerShelfKg: 25,
      warranty: '2 Years Frame Warranty'
    }
  },
  {
    _id: '66a100000000000000000107',
    name: 'AeroPure Quiet HEPA Air Purifier',
    department: 'Appliances',
    category: 'Smart Home',
    style: 'Modern',
    price: 299,
    currency: 'USD',
    inStock: true,
    imageUrl: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd',
    description:
      'Whisper-quiet H13 True HEPA air purifier with real-time PM2.5 sensor and sleep mode.',
    specifications: {
      dimensions: '26 cm x 26 cm x 52 cm',
      coverageAreaSqFt: 450,
      noiseLevelDb: '22 dB (Sleep Mode)',
      wattage: '38W Brushless DC Motor',
      warranty: '2 Years Motor Warranty'
    }
  },
  {
    _id: '66a100000000000000000108',
    name: 'Solstice Upholstered Queen Bed Frame',
    department: 'Furniture',
    category: 'Bedroom',
    style: 'Modern',
    price: 999,
    currency: 'USD',
    inStock: false,
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85',
    description:
      'Low-profile queen platform bed with winged headboard and hydraulic under-bed storage.',
    specifications: {
      dimensions: '214 cm x 168 cm x 112 cm',
      mattressSize: 'Queen (78 x 60 inches)',
      material: 'Kiln-Dried Pine, Performance Velvet',
      warranty: '5 Years Structural Warranty'
    }
  }
];

const designs = [
  {
    _id: '66a100000000000000000001',
    title: 'Sunlit Scandinavian Living Sanctuary',
    category: 'Living Room',
    style: 'Scandinavian',
    designer: {
      name: 'Aarav Mehta',
      studio: 'NordicNest Studio',
      email: 'aarav@shinehome.design'
    },
    imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
    description:
      'An airy living space anchored by natural linen textures, warm walnut accents, and ambient brass lighting.',
    hotspots: [
      {
        productId: '66a100000000000000000101',
        label: 'Nordic Cloud 3-Seater Sofa',
        x: 44,
        y: 62
      },
      {
        productId: '66a100000000000000000102',
        label: 'Kyoto Low Walnut Coffee Table',
        x: 52,
        y: 79
      },
      {
        productId: '66a100000000000000000103',
        label: 'Aurelia Brass Arc Floor Lamp',
        x: 78,
        y: 38
      }
    ]
  },
  {
    _id: '66a100000000000000000002',
    title: 'Warm Bohemian Reading Lounge',
    category: 'Living Room',
    style: 'Bohemian',
    designer: {
      name: 'Meera Nair',
      studio: 'Terracotta & Loom',
      email: 'meera@shinehome.design'
    },
    imageUrl: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace',
    description:
      'Layered cane furniture, tactile woven fabrics, and clean indoor air tuned for a relaxed reading nook.',
    hotspots: [
      {
        productId: '66a100000000000000000104',
        label: 'Sienna Cane Accent Armchair',
        x: 34,
        y: 66
      },
      {
        productId: '66a100000000000000000107',
        label: 'AeroPure Quiet HEPA Air Purifier',
        x: 71,
        y: 72
      }
    ]
  },
  {
    _id: '66a100000000000000000003',
    title: 'Minimalist Linear Dining & Island',
    category: 'Dining Room',
    style: 'Minimalist',
    designer: {
      name: 'Kabir Sharma',
      studio: 'FormLine Interiors',
      email: 'kabir@shinehome.design'
    },
    imageUrl: 'https://images.unsplash.com/photo-1617806118233-18e1de247200',
    description:
      'Streamlined dining atmosphere centered on architectural smart pendant lighting and uncluttered storage.',
    hotspots: [
      {
        productId: '66a100000000000000000105',
        label: 'Lumina Smart Pendant Chandelier',
        x: 50,
        y: 26
      },
      {
        productId: '66a100000000000000000106',
        label: 'Loft Industrial Bookshelf Unit',
        x: 84,
        y: 52
      }
    ]
  },
  {
    _id: '66a100000000000000000004',
    title: 'Serene Modern Master Bedroom',
    category: 'Bedroom',
    style: 'Modern',
    designer: {
      name: 'Rhea Kapoor',
      studio: 'Atelier Calm',
      email: 'rhea@shinehome.design'
    },
    imageUrl: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0',
    description:
      'Restful primary suite featuring an upholstered platform bed, warm bedside illumination, and purified air.',
    hotspots: [
      {
        productId: '66a100000000000000000108',
        label: 'Solstice Upholstered Queen Bed Frame',
        x: 49,
        y: 65
      },
      {
        productId: '66a100000000000000000103',
        label: 'Aurelia Brass Arc Floor Lamp',
        x: 20,
        y: 48
      },
      {
        productId: '66a100000000000000000107',
        label: 'AeroPure Quiet HEPA Air Purifier',
        x: 82,
        y: 74
      }
    ]
  },
  {
    _id: '66a100000000000000000005',
    title: 'Kyoto Zen Japandi Living Room',
    category: 'Japandi',
    style: 'Japandi',
    designer: {
      name: 'Kenji Takahashi',
      studio: 'WabiForm Studio',
      email: 'kenji@shinehome.design'
    },
    imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
    description:
      'Calm Kyoto-inspired Japandi interior blending low walnut joinery, soft linen seating, and warm diffused floor lighting.',
    hotspots: [
      {
        productId: '66a100000000000000000102',
        label: 'Kyoto Low Walnut Coffee Table',
        x: 48,
        y: 74
      },
      {
        productId: '66a100000000000000000103',
        label: 'Aurelia Brass Arc Floor Lamp',
        x: 74,
        y: 41
      }
    ]
  }
];

const orders = [
  {
    _id: '66a100000000000000000201',
    orderId: 'SH-20261206-0001',
    customerName: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    items: [
      {
        productId: '66a100000000000000000102',
        name: 'Kyoto Low Walnut Coffee Table',
        quantity: 1,
        price: 349
      }
    ],
    paymentMethod: 'UPI',
    totalAmount: 349,
    status: 'confirmed',
    createdAt: '2026-12-06T00:00:00.000Z'
  }
];

module.exports = { products, designs, orders };
