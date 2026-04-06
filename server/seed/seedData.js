require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nexvolt';

const users = [
  {
    name: 'Admin NexVolt',
    email: process.env.ADMIN_EMAIL || 'admin@nexvolt.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    role: 'admin'
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'Test@123',
    role: 'user'
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'Test@123',
    role: 'user'
  }
];

const products = [
  {
    name: 'ASUS ROG Zephyrus G14 Gaming Laptop',
    description: 'AMD Ryzen 9 7940HS, NVIDIA RTX 4060, 16GB DDR5 RAM, 1TB NVMe SSD, 14" OLED 120Hz display. Ultimate gaming laptop for creators and gamers.',
    price: 1499.99,
    discountPrice: 1299.99,
    category: 'laptop',
    brand: 'ASUS',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600'
    ],
    stock: 15,
    featured: true,
    tags: ['gaming', 'laptop', 'amd', 'nvidia', 'rog'],
    specs: {
      'Processor': 'AMD Ryzen 9 7940HS',
      'GPU': 'NVIDIA RTX 4060 8GB',
      'RAM': '16GB DDR5 5600MHz',
      'Storage': '1TB PCIe 4.0 NVMe SSD',
      'Display': '14" OLED 2880x1800 120Hz',
      'Battery': '76WHr, ~10hrs',
      'Weight': '1.65 kg',
      'OS': 'Windows 11 Home'
    }
  },
  {
    name: 'Apple MacBook Pro 16" M3 Pro',
    description: 'Apple M3 Pro chip, 18GB unified memory, 512GB SSD. Liquid Retina XDR display with ProMotion. Exceptional performance for professionals.',
    price: 2499.99,
    discountPrice: 0,
    category: 'laptop',
    brand: 'Apple',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
      'https://images.unsplash.com/photo-1611186871525-2b8a3a33453e?w=600'
    ],
    stock: 8,
    featured: true,
    tags: ['apple', 'macbook', 'pro', 'm3', 'professional'],
    specs: {
      'Chip': 'Apple M3 Pro (12-core CPU, 18-core GPU)',
      'Memory': '18GB Unified Memory',
      'Storage': '512GB SSD',
      'Display': '16.2" Liquid Retina XDR 3456x2234',
      'Battery': '100Wh, ~22hrs',
      'Weight': '2.14 kg',
      'OS': 'macOS Sonoma'
    }
  },
  {
    name: 'Dell XPS 15 9530',
    description: 'Intel Core i9-13900H, NVIDIA RTX 4070, 32GB DDR5, 1TB SSD. 15.6" OLED touch display. Premium Windows laptop for professionals.',
    price: 1999.99,
    discountPrice: 1799.99,
    category: 'laptop',
    brand: 'Dell',
    images: [
      'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600'
    ],
    stock: 12,
    featured: true,
    tags: ['dell', 'xps', 'professional', 'intel', 'oled'],
    specs: {
      'Processor': 'Intel Core i9-13900H',
      'GPU': 'NVIDIA RTX 4070 8GB',
      'RAM': '32GB DDR5',
      'Storage': '1TB NVMe SSD',
      'Display': '15.6" OLED 3.5K 60Hz',
      'Battery': '86WHr',
      'Weight': '1.86 kg',
      'OS': 'Windows 11 Pro'
    }
  },
  {
    name: 'Custom Gaming PC - NexVolt Titan X',
    description: 'Intel Core i9-14900K, NVIDIA RTX 4090 24GB, 64GB DDR5, 2TB NVMe RAID. Full-tower gaming beast. Hand-assembled, stress-tested, and ready to dominate.',
    price: 3999.99,
    discountPrice: 3699.99,
    category: 'desktop',
    brand: 'NexVolt',
    images: [
      'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=600',
      'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600'
    ],
    stock: 5,
    featured: true,
    tags: ['gaming', 'desktop', 'rtx4090', 'flagship', 'custom'],
    specs: {
      'CPU': 'Intel Core i9-14900K (24 cores)',
      'GPU': 'NVIDIA RTX 4090 24GB GDDR6X',
      'RAM': '64GB DDR5 6000MHz CL30',
      'Storage': '2x 2TB NVMe PCIe 5.0',
      'Motherboard': 'ASUS ROG Maximus Z790',
      'PSU': '1200W 80+ Platinum',
      'Cooling': '360mm AIO Liquid Cooler',
      'Case': 'Lian Li O11 Dynamic EVO'
    }
  },
  {
    name: 'Samsung Odyssey G9 49" Curved Monitor',
    description: '5120x1440 Dual QHD, 240Hz, 1ms, G-Sync & FreeSync Premium. 1000R extreme curvature. The ultimate ultrawide gaming monitor.',
    price: 1299.99,
    discountPrice: 999.99,
    category: 'monitor',
    brand: 'Samsung',
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a573d5b0ab?w=600'
    ],
    stock: 7,
    featured: true,
    tags: ['monitor', 'ultrawide', 'gaming', 'samsung', '4k'],
    specs: {
      'Resolution': '5120x1440 (DQHD)',
      'Size': '49 inches',
      'Panel': 'VA, 1000R Curve',
      'Refresh Rate': '240Hz',
      'Response Time': '1ms GtG',
      'HDR': 'HDR1000',
      'Sync': 'G-Sync Compatible, FreeSync Premium Pro',
      'Ports': '2x HDMI 2.1, 1x DP 1.4, 4x USB'
    }
  },
  {
    name: 'NVIDIA GeForce RTX 4080 Super 16GB',
    description: '16GB GDDR6X, 10240 CUDA cores, Ada Lovelace architecture, DLSS 3, ray tracing. Reference design with triple-fan cooling.',
    price: 999.99,
    discountPrice: 899.99,
    category: 'gpu',
    brand: 'NVIDIA',
    images: [
      'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600'
    ],
    stock: 10,
    featured: false,
    tags: ['gpu', 'nvidia', 'rtx', 'gaming', 'ray-tracing'],
    specs: {
      'VRAM': '16GB GDDR6X',
      'CUDA Cores': '10240',
      'Boost Clock': '2550 MHz',
      'TDP': '320W',
      'Power Connector': '16-pin (600W)',
      'Outputs': '3x DP 1.4a, 1x HDMI 2.1',
      'Architecture': 'Ada Lovelace'
    }
  },
  {
    name: 'AMD Ryzen 9 7950X Processor',
    description: '16 cores / 32 threads, 4.5 GHz base / 5.7 GHz boost, 64MB L3 cache, PCIe 5.0. Workstation-class CPU for creators and power users.',
    price: 549.99,
    discountPrice: 479.99,
    category: 'cpu',
    brand: 'AMD',
    images: [
      'https://images.unsplash.com/photo-1555617117-08d4e41d3f0a?w=600'
    ],
    stock: 20,
    featured: false,
    tags: ['cpu', 'amd', 'ryzen', 'workstation', 'performance'],
    specs: {
      'Cores / Threads': '16 / 32',
      'Base Clock': '4.5 GHz',
      'Boost Clock': '5.7 GHz',
      'L3 Cache': '64MB',
      'TDP': '170W',
      'Socket': 'AM5',
      'Memory Support': 'DDR5-5200',
      'PCIe': '5.0'
    }
  },
  {
    name: 'Corsair Dominator Platinum RGB 32GB DDR5',
    description: '32GB (2x16GB) DDR5-6000MHz CL30 with 12 CAPELLIX LEDs. Top binned ICs for extreme overclocking and maximum performance.',
    price: 189.99,
    discountPrice: 159.99,
    category: 'ram',
    brand: 'Corsair',
    images: [
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600'
    ],
    stock: 30,
    featured: false,
    tags: ['ram', 'ddr5', 'corsair', 'rgb', 'memory'],
    specs: {
      'Capacity': '32GB (2x16GB)',
      'Speed': 'DDR5-6000MHz',
      'Timings': 'CL30-36-36-76',
      'Voltage': '1.40V',
      'Profile': 'XMP 3.0 / EXPO',
      'Lighting': 'Corsair iCUE RGB'
    }
  },
  {
    name: 'Samsung 990 Pro 2TB NVMe SSD',
    description: 'PCIe 5.0 NVMe M.2 2280, 7450/6900 MB/s sequential read/write. Pro-grade storage for professionals. 5-year warranty.',
    price: 249.99,
    discountPrice: 199.99,
    category: 'storage',
    brand: 'Samsung',
    images: [
      'https://images.unsplash.com/photo-1601737487795-dab272f52420?w=600'
    ],
    stock: 25,
    featured: false,
    tags: ['ssd', 'nvme', 'storage', 'samsung', 'pcie5'],
    specs: {
      'Capacity': '2TB',
      'Interface': 'PCIe 5.0 NVMe M.2',
      'Sequential Read': '7450 MB/s',
      'Sequential Write': '6900 MB/s',
      'Endurance': '1200 TBW',
      'Warranty': '5 Years'
    }
  },
  {
    name: 'Razer BlackWidow V4 Pro Mechanical Keyboard',
    description: 'Razer Yellow switches (linear), per-key RGB, media controls, wrist rest included. 8000Hz polling rate. USB Type-C passthrough.',
    price: 229.99,
    discountPrice: 189.99,
    category: 'keyboard',
    brand: 'Razer',
    images: [
      'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600'
    ],
    stock: 18,
    featured: false,
    tags: ['keyboard', 'mechanical', 'razer', 'rgb', 'gaming'],
    specs: {
      'Switch': 'Razer Yellow (Linear)',
      'Polling Rate': '8000Hz',
      'Lighting': 'Razer Chroma RGB',
      'Layout': 'Full-size US',
      'Connection': 'USB-A (detachable USB-C)',
      'Battery': 'N/A (Wired)',
      'Extra': 'Wrist rest, media dial, USB passthrough'
    }
  },
  {
    name: 'Logitech G Pro X Superlight 2 Mouse',
    description: '32,000 DPI HERO 2 sensor, 95g ultralight, LIGHTSPEED wireless, 70hr battery. Used by pro esports players worldwide.',
    price: 159.99,
    discountPrice: 139.99,
    category: 'mouse',
    brand: 'Logitech',
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600'
    ],
    stock: 22,
    featured: false,
    tags: ['mouse', 'wireless', 'logitech', 'esports', 'gaming'],
    specs: {
      'Sensor': 'HERO 2 (32,000 DPI)',
      'Weight': '60g',
      'Wireless': 'LIGHTSPEED (2.4GHz)',
      'Battery': '70 hours',
      'Buttons': '5 programmable',
      'USB Rate': '8000Hz'
    }
  },
  {
    name: 'SteelSeries Arctis Nova Pro Wireless Headset',
    description: 'Hi-Res Audio, dual-wireless (2.4GHz + Bluetooth), active noise cancellation, swappable battery system. Multi-device connectivity.',
    price: 349.99,
    discountPrice: 299.99,
    category: 'headset',
    brand: 'SteelSeries',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'
    ],
    stock: 14,
    featured: false,
    tags: ['headset', 'wireless', 'gaming', 'anc', 'steelseries'],
    specs: {
      'Driver': '40mm Neodymium (Hi-Res)',
      'Wireless': '2.4GHz + Bluetooth 5.0',
      'ANC': 'Active Noise Cancellation',
      'Battery': 'Swappable 22hr',
      'Mic': 'Retractable ClearCast Gen2',
      'Frequency': '10-40,000 Hz'
    }
  },
  {
    name: 'ASUS ProArt PA32UCX-PK 32" 4K Monitor',
    description: '4K UHD IPS, 120Hz, mini-LED backlight, 99% DCI-P3, factory calibrated, Thunderbolt 4. Professional color-accurate display.',
    price: 2499.99,
    discountPrice: 1999.99,
    category: 'monitor',
    brand: 'ASUS',
    images: [
      'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600'
    ],
    stock: 4,
    lowStockThreshold: 3,
    featured: false,
    tags: ['monitor', '4k', 'professional', 'color-accurate', 'thunderbolt'],
    specs: {
      'Resolution': '3840x2160 (4K UHD)',
      'Size': '32 inches',
      'Panel': 'IPS, mini-LED',
      'Color': '99% DCI-P3, Delta E < 1',
      'Refresh Rate': '120Hz',
      'HDR': 'HDR-1400',
      'Ports': 'Thunderbolt 4, 4x HDMI 2.0, DP 1.4',
      'Calibration': 'Factory calibrated with report'
    }
  },
  {
    name: 'TP-Link Archer AXE300 WiFi 6E Router',
    description: 'Tri-band WiFi 6E, 10Gbps WAN, 8x antennas, 512MB RAM. Covers 5000+ sq ft. IoT network separation. VPN server built-in.',
    price: 449.99,
    discountPrice: 379.99,
    category: 'networking',
    brand: 'TP-Link',
    images: [
      'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600'
    ],
    stock: 16,
    featured: false,
    tags: ['router', 'wifi6e', 'networking', 'tp-link', 'home-network'],
    specs: {
      'Standard': 'WiFi 6E (802.11ax)',
      'Bands': 'Tri-band (2.4+5+6 GHz)',
      'Max Speed': 'AXE11000',
      'WAN Port': '10 Gbps',
      'Processor': 'Quad-core 2.0 GHz',
      'RAM': '512MB',
      'Antennas': '8x high-gain'
    }
  },
  {
    name: 'Custom Mid-Tower Gaming PC - NexVolt Surge',
    description: 'AMD Ryzen 7 7800X3D, RTX 4070 Ti, 32GB DDR5, 1TB NVMe. Best price-to-performance gaming rig. RGB lighting throughout.',
    price: 1999.99,
    discountPrice: 1799.99,
    category: 'desktop',
    brand: 'NexVolt',
    images: [
      'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=600'
    ],
    stock: 8,
    featured: true,
    tags: ['gaming', 'desktop', 'amd', 'rgb', 'value'],
    specs: {
      'CPU': 'AMD Ryzen 7 7800X3D (8-core, 3D V-Cache)',
      'GPU': 'NVIDIA RTX 4070 Ti 12GB',
      'RAM': '32GB DDR5 5600MHz',
      'Storage': '1TB NVMe PCIe 4.0',
      'Motherboard': 'MSI MAG X670E TOMAHAWK',
      'PSU': '850W 80+ Gold',
      'Cooling': '240mm AIO',
      'Case': 'NZXT H7 Flow RGB'
    }
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({})
    ]);
    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Create products
    const createdProducts = await Product.create(products);
    console.log(`✅ Created ${createdProducts.length} products`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\nAdmin credentials:');
    console.log(`  Email: ${users[0].email}`);
    console.log(`  Password: ${users[0].password}`);
    console.log('\nTest user credentials:');
    console.log(`  Email: ${users[1].email}`);
    console.log(`  Password: ${users[1].password}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
